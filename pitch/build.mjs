// pitch/mujaan-sponsor.html → pitch/out/mujaan-hamtyn-ajillagaa.pdf (+ Downloads хуулбар, хуудас бүрийн PNG). Сайтад тавихгүй, цех рүү гараар илгээнэ.
import puppeteer from 'puppeteer-core'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { homedir } from 'node:os'
import { join } from 'node:path'

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const here = fileURLToPath(new URL('.', import.meta.url))
const html = join(here, 'mujaan-sponsor.html')
const pdf = join(here, 'out', 'mujaan-hamtyn-ajillagaa.pdf')
const outDir = join(here, 'out')
const copyDir = join(homedir(), 'Downloads', 'mujaan-sponsor')
mkdirSync(outDir, { recursive: true })
mkdirSync(copyDir, { recursive: true })

const browser = await puppeteer.launch({ executablePath: CHROME })
const page = await browser.newPage()
await page.goto(pathToFileURL(html).href, { waitUntil: 'networkidle0' })
await page.evaluate(() => document.fonts.ready)
await page.pdf({ path: pdf, format: 'A4', printBackground: true, preferCSSPageSize: true })

// Нүдээр шалгах PNG: A4 = 794×1123 px (96dpi)
await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1.5 })
const count = await page.$$eval('.page', (els) => els.length)
for (let i = 0; i < count; i++) {
  const el = (await page.$$('.page'))[i]
  await el.screenshot({ path: join(outDir, `p${i + 1}.png`) })
}
await browser.close()

copyFileSync(pdf, join(copyDir, 'mujaan-hamtyn-ajillagaa.pdf'))
const raw = readFileSync(pdf, 'latin1')
const pages = (raw.match(/\/Type\s*\/Page[^s]/g) || []).length
const tel = (raw.match(/tel:\+97695041705/g) || []).length
console.log(`pages: ${pages}, tel links: ${tel}`)
if (pages !== 3 || tel < 2) process.exit(1)
