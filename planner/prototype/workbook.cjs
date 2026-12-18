function goalStats(g,sessions){
 const clean=name=>name.trim().replace(/\s+/g,' ').toLowerCase()
 let best=0,latest=null,phase=null
 for(const session of sessions){
  for(const r of session.rows){
   if(!r||r.assist||r.fixed||r.distance||clean(r.name)!==clean(g.name))continue
   const weights=r.sets.filter(s=>+s.n>=g.reps).map(s=>+s.w)
   if(!weights.length)continue
   const w=Math.max(...weights)
   best=Math.max(best,w)
   if(!latest||session.date>latest.date||(session.date===latest.date&&w>latest.w))latest={date:session.date,w}
   if(session.level!==g.level||session.day===3||w<g.start||phase?.date>session.date)continue
   const success=r.ready&&r.sets.every((s,j)=>+s.n>=(r.required?.[j]??r.min)&&+s.r>=r.effort)
   phase={date:session.date,w,completed:success?r.week:r.week-1}
  }
 }
 const current=Math.max(g.start,best)
 const jumps=Math.max(0,Math.ceil((g.end-current)/g.step-1e-9))
 const offset=phase?.w===current?phase.completed:0
 const alreadyAdded=g.level&&offset>=3?1:0
 const remaining=best>=g.end?0:4*(jumps+alreadyAdded)+(g.level?-1:1)-offset
 return {best,current,remaining,latest,jumps,offset,alreadyAdded}
}
const fs=require('node:fs'),z=require('node:zlib')
const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',sheetNS=ns+'spreadsheetml/2006/main'
function zip(files){
 const chunks=[],directory=[]
 let offset=0
 for(const [path,xml] of Object.entries(files)){
  const name=Buffer.from(path),raw=Buffer.from(xml),data=z.deflateRawSync(raw)
  const header=Buffer.alloc(30)
  header.writeUInt32LE(0x04034b50);header.writeUInt16LE(20,4);header.writeUInt16LE(8,8);header.writeUInt16LE(33,12)
  header.writeUInt32LE(z.crc32(raw),14);header.writeUInt32LE(data.length,18);header.writeUInt32LE(raw.length,22);header.writeUInt16LE(name.length,26)
  const entry=Buffer.alloc(46)
  entry.writeUInt32LE(0x02014b50);entry.writeUInt16LE(20,4);header.copy(entry,6,4);entry.writeUInt32LE(offset,42)
  directory.push(entry,name);chunks.push(header,name,data);offset+=header.length+name.length+data.length
 }
 const end=Buffer.alloc(22),index=Buffer.concat(directory)
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(directory.length/2,8);end.writeUInt16LE(directory.length/2,10);end.writeUInt32LE(index.length,12);end.writeUInt32LE(offset,16)
 return Buffer.concat([...chunks,index,end])
}
const safe=v=>String(v??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').slice(0,32767).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const num=x=>x==null||x===''?'':Number(x)
function sheet(rows){
 const last=String.fromCharCode(64+rows[0].length)+rows.length
 const cols=rows[0].map((title,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(/Exercise|Notes|UTC|Rounds/.test(title)?34:18)+'" customWidth="1"/>').join('')
 const body=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{
  const ref=String.fromCharCode(65+j)+(i+1)
  return Number.isFinite(v)?'<c r="'+ref+'"><v>'+v+'</v></c>':'<c r="'+ref+'" s="'+(i?0:1)+'" t="inlineStr"><is><t>'+safe(v)+'</t></is></c>'
 }).join('')+'</row>').join('')
 return `<worksheet xmlns="${sheetNS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${body}</sheetData><autoFilter ref="A1:${last}"/></worksheet>`
}
module.exports=function(db){
 const tables={
 Goals:[['Member','Exercise','Level','Starting lb','Target lb','Reps','Increment lb','Best lb','Status','Workouts left']],
 Maxes:[['Member','Exercise','Date','Weight lb','Reps','Estimated 1RM lb']],
 Members:[['Member','Joined UTC','Last login UTC','Logins','Saved workouts','Latest workout']],
 Logins:[['Member','Login UTC']],
 Workouts:[['Member','Date','Workout','Level','Lifts','Sets','Status']],
 Sets:[['Member','Date','Workout','Level','Week','Exercise','Set','Goal lb','Goal count','Goal RIR','Actual lb','Actual count','Actual RIR','Unit','Load type','Ready','Increment lb','Notes','Rounds','Status']]}
 for(const m of db.prepare('SELECT label,name,joined,data FROM members ORDER BY name').all()){
  const visits=db.prepare('SELECT at FROM visits WHERE name=? ORDER BY at').all(m.name)
  const data=JSON.parse(m.data)
  for(const g of data.goals||[]){
   const {best,remaining:left}=goalStats(g,data.sessions)
   tables.Goals.push([m.label,g.name,['Foundation','Build','Perform'][g.level],g.start,g.end,g.reps,g.step,best||'',left?'Active':'Reached',left])
  }
  for(const x of data.maxes||[])tables.Maxes.push([m.label,x.name,x.date,x.weight,x.reps,x.max])
  tables.Members.push([m.label,m.joined,visits.at(-1)?.at,visits.length,data.sessions.length,data.sessions.map(s=>s.date).sort().at(-1)])
  for(const v of visits)tables.Logins.push([m.label,v.at])
  const records=data.sessions.map(s=>({...s,status:'Saved'}))
  for(const [id,rows] of Object.entries(data.drafts)){
   const [date,level,day]=id.split('/')
   const prior=data.sessions.find(s=>s.id===id)
   const signature=rs=>JSON.stringify(rows.map((_,i)=>{const r=rs[i];return r&&r.sets?.some(s=>s.n!==''||s.r!==''||(!r.fixed&&s.w!==''))?[r.name,r.sets,r.ready,r.note,r.rounds,r.step]:null}))
   if(!prior||signature(prior.rows)!==signature(rows))records.push({date,level,day,rows,status:'Draft'})
  }
  for(const s of records){
   const base=[m.label,s.date,['Push','Pull','Legs','Easy','Rest'][s.day],['Foundation','Build','Perform'][s.level]]
   let lifts=0,count=0
   for(const r of s.rows.filter(Boolean)){
    let used=false
    r.sets.forEach((set,i)=>{
     if(set.n===''&&set.r===''&&(r.fixed||set.w===''))return
     used=true;count++
     const goal=r.goals?.[i]
     tables.Sets.push([...base,r.week,r.name,i+1,num(goal?.w),num(goal?.n??r.required?.[i]),r.distance?'':r.effort,num(set.w),num(set.n),num(set.r),r.kind==='time'?'seconds':r.distance?'yards':r.name.includes('Split')?'reps/side':'reps',r.assist?'Assistance':r.fixed?'Unloaded':'Load',r.ready?'Yes':'Unchecked',r.step,r.note,r.rounds,s.status])
    })
    if(used)lifts++
   }
   if(count)tables.Workouts.push([...base,lifts,count,s.status])
  }
 }
 const names=["Members","Logins","Workouts","Sets","Goals","Maxes"],files={}
 const types='application/vnd.openxmlformats-officedocument.spreadsheetml.'
 const relationships=items=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+items.map(([type,path],i)=>'<Relationship Id="r'+i+'" Type="'+rel+'/'+type+'" Target="'+path+'"/>').join('')+'</Relationships>'
 files['_rels/.rels']=relationships([['officeDocument','xl/workbook.xml']])
 const parts=[['styles','styles.xml'],...names.map((_,i)=>['worksheet','worksheets/s'+i+'.xml'])]
 files['xl/_rels/workbook.xml.rels']=relationships(parts)
 files['[Content_Types].xml']='<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+[...parts,['sheet.main','workbook.xml']].map(([type,path])=>'<Override PartName="/xl/'+path+'" ContentType="'+types+type+'+xml"/>').join('')+'</Types>'
 files['xl/workbook.xml']='<workbook xmlns="'+sheetNS+'" xmlns:r="'+rel+'"><sheets>'+names.map((name,i)=>'<sheet name="'+name+'" sheetId="'+(i+1)+'" r:id="r'+(i+1)+'"/>').join('')+'</sheets></workbook>'
 files['xl/styles.xml']=`<styleSheet xmlns="${sheetNS}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF252629"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFill="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
 names.forEach((name,i)=>files['xl/worksheets/s'+i+'.xml']=sheet(tables[name]))
 fs.writeFileSync('Training.tmp',zip(files))
 fs.renameSync('Training.tmp','Training.xlsx')
}
