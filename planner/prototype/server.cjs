const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const {DatabaseSync}=require('node:sqlite')
process.chdir(__dirname)
const db=new DatabaseSync('Members.sqlite')
db.exec(`CREATE TABLE IF NOT EXISTS members(name TEXT PRIMARY KEY,label TEXT,salt TEXT,hash TEXT,joined TEXT,revision INTEGER,data TEXT);
CREATE TABLE IF NOT EXISTS visits(name TEXT,at TEXT)`)
const sessions=new Map(),attempts=new Map()
const port=Number(process.env.BRITS_PORT||8787)
let pending=true
function exportBook(){
 try{
  require('./workbook.cjs')(db)
  pending=false
 }catch(error){pending=true;console.error('Excel update pending. Close the workbook.',error.message)}
}
exportBook()
setInterval(()=>{if(pending)exportBook()},10000).unref()
function token(){return crypto.randomBytes(32).toString('hex')}
const instance=crypto.createHash('sha256').update(fs.realpathSync(__dirname)).digest('hex')
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.method==='GET'&&req.url==='/planner-instance')return res.end(instance)
 res.setHeader('X-Frame-Options','DENY')
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 if(req.method==='GET'&&req.url==='/'){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
  return res.end(fs.readFileSync('Brits-Workout.html'))
 }
 if(req.method!=='POST'||req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+req.headers.host)return send(403,{error:'Open the planner from the local server.'})
 try{
  let body=''
  req.setEncoding('utf8')
  for await(const part of req){body+=part;if(body.length>16000000)return send(413,{error:'Record too large.'})}
  const input=JSON.parse(body),now=new Date().toISOString()
  const lookup=name=>db.prepare('SELECT * FROM members WHERE name=?').get(name)
  if(req.url==='/login'){
   const label=String(input.name||'').trim().replace(/\s+/g,' '),name=label.toLowerCase(),pin=String(input.pin||'')
   if(!label||label.length>80||!/^\d{6,12}$/.test(pin))return send(400,{error:'Enter your name and a 6–12 digit PIN.'})
   let member=lookup(name)
   const failures=(attempts.get(name)||[]).filter(t=>Date.now()-t<60000)
   if(failures.length>=6)return send(429,{error:'Wait one minute before trying again.'})
   const salt=member?.salt||token(),hash=crypto.scryptSync(pin,salt,32)
   if(input.create&&!member){
    db.prepare('INSERT INTO members VALUES(?,?,?,?,?,0,?)').run(name,label,salt,hash.toString('hex'),now,JSON.stringify({sessions:[],drafts:{},day:0,level:0}))
    member=lookup(name)
   }else if(input.create)return send(409,{error:'Name already registered. Sign in or add a middle initial.'})
   if(!member||!crypto.timingSafeEqual(hash,Buffer.from(member.hash,'hex'))){
    attempts.set(name,[...failures,Date.now()])
    return send(401,{error:'Check your name and PIN or create a profile.'})
   }
   attempts.delete(name)
   const id=token()
   sessions.set(id,{name,expires:Date.now()+8*3600000})
   db.prepare('INSERT INTO visits VALUES(?,?)').run(name,now)
   exportBook()
   return send(200,{id,label:member.label,revision:member.revision,data:JSON.parse(member.data),pending})
  }
  const session=sessions.get(input.id)
  if(!session||session.expires<Date.now())return send(401,{error:'Sign in again. Your latest edits have not synced.'})
  if(req.url==='/logout'){sessions.delete(input.id);return send(200,{})}
  if(req.url!=='/save'||!Array.isArray(input.data?.sessions)||!input.data.drafts)return send(400,{error:'Invalid log.'})
  const result=db.prepare('UPDATE members SET data=?,revision=revision+1 WHERE name=? AND revision=?').run(JSON.stringify(input.data),session.name,input.revision)
  if(!result.changes)return send(409,{error:'Another tab updated this profile. Copy your latest entries before reloading.'})
  exportBook()
  send(200,{revision:input.revision+1,pending})
 }catch(error){console.error(error.message);send(500,{error:'Could not process this request.'})}
})

function openPlanner(address){
 console.log('Open '+address)
 if(process.platform==='win32'&&process.argv.includes('--open')){
  const browser=require('node:child_process').spawn('rundll32.exe',['url.dll,FileProtocolHandler',address],{windowsHide:true,stdio:'ignore'})
  browser.on('error',()=>console.log('Copy the address above into your browser.'))
  browser.unref()
 }
}

let candidate=port
server.on('error',async error=>{
 if(error.code!=='EADDRINUSE'||candidate>=65535){
  console.error('Could not start the planner.',error.message)
  process.exit(1)
 }
 const address='http://127.0.0.1:'+candidate+'/'
 try{
  const response=await fetch(address+'planner-instance',{signal:AbortSignal.timeout(1000),redirect:'error'})
  if(response.ok&&await response.text()===instance){
   console.log('This planner is already running. Keep the original server window open.')
   openPlanner(address)
   db.close()
   return
  }
 }catch{
  // Another service may not speak HTTP.
 }
 console.log('Port '+candidate+' is busy. Trying the next port.')
 server.listen(++candidate,'127.0.0.1')
})
server.once('listening',()=>{
 console.log('Keep this window open while using the planner.')
 openPlanner('http://127.0.0.1:'+server.address().port+'/')
})
server.listen(candidate,'127.0.0.1')

