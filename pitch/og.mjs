// Нүүр хуудасны урьдчилсан зураг: pitch/og.html → public/og.png (1200×630)
import puppeteer from 'puppeteer-core'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const here = fileURLToPath(new URL('.', import.meta.url))
const b = await puppeteer.launch({ executablePath: CHROME, args: ['--allow-file-access-from-files'] })
const p = await b.newPage()
await p.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
await p.goto(pathToFileURL(join(here, 'og.html')).href, { waitUntil: 'networkidle0' })
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: join(here, '..', 'public', 'og.png') })
await b.close()
console.log('public/og.png')
