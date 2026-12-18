/**
 * Builds public/downloads/brits-brothers-training-plan.pdf from content/training-plan/plan.html.
 *
 * Colors, fonts, phone and address come from brand/brand.json when the page renders.
 * The build fails if brand.json does not load, if the brand fonts do not load, or if any
 * page's content runs past its page. Fix the copy or split the page; do not shrink type.
 *
 * Run: npm run build:plan-pdf   (needs network for the Adobe Fonts and Google Fonts CSS)
 * Browser: PUPPETEER_EXECUTABLE_PATH, else a local Chrome, else @sparticuz/chromium.
 */
import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer-core'
import chromium from '@sparticuz/chromium'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outFile = path.join(root, 'public', 'downloads', 'brits-brothers-training-plan.pdf')
const pagePath = '/content/training-plan/plan.html'
const REQUIRED_FONTS = ['poster-gothic-atf 700', 'Work Sans 400', 'Work Sans 700']

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
}

function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const file = path.resolve(root, '.' + rel)
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' })
    fs.createReadStream(file).pipe(res)
  })
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)))
}

async function launch() {
  const local = [
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean).find((p) => fs.existsSync(p))
  if (local) {
    return puppeteer.launch({ headless: true, executablePath: local, args: ['--no-sandbox', '--disable-setuid-sandbox'] })
  }
  chromium.setGraphicsMode = false
  return puppeteer.launch({
    args: chromium.args,
    executablePath: await chromium.executablePath(),
    headless: chromium.headless,
  })
}

const server = await serve()
const browser = await launch()
let failed = false
try {
  const page = await browser.newPage()
  await page.setViewport({ width: 816, height: 1056 })
  await page.goto(`http://127.0.0.1:${server.address().port}${pagePath}`, { waitUntil: 'networkidle0', timeout: 90000 })
  await page.waitForFunction("document.body.dataset.ready === '1'", { timeout: 90000 })

  const report = await page.evaluate(() => ({
    brandError: document.body.dataset.brandError || null,
    overflow: window.__overflow,
    fonts: [...new Set(window.__fonts)],
    pages: document.querySelectorAll('.page').length,
  }))

  if (report.brandError) {
    console.error('brand/brand.json did not load:', report.brandError)
    failed = true
  }
  const missing = REQUIRED_FONTS.filter((f) => !report.fonts.includes(f))
  if (missing.length) {
    console.error('Brand fonts did not load:', missing.join(', '), '(loaded:', report.fonts.join(', ') + ')')
    failed = true
  }
  for (const o of report.overflow) {
    console.error(`Page ${o.page} (#${o.id}) runs ${o.over}px past its page. Trim the copy or split the page.`)
    failed = true
  }

  if (!failed) {
    await page.emulateMediaType('print')
    fs.mkdirSync(path.dirname(outFile), { recursive: true })
    const tmp = outFile + '.tmp'
    await page.pdf({ path: tmp, width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true })
    fs.renameSync(tmp, outFile)
    const kb = Math.round(fs.statSync(outFile).size / 1024)
    console.log(`Wrote ${path.relative(root, outFile)}: ${report.pages} pages, ${kb} KB`)
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(failed ? 1 : 0)
