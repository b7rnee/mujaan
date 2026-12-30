// Танилцуулга PDF-д зориулж сайтын дэлгэцийн зураг авна.
// Хэрэглээ: npm run build && npx vite preview --port 4173, дараа нь npm run pitch:shots
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE = process.env.BASE || 'http://localhost:4173'
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = new URL('./img/', import.meta.url)
mkdirSync(OUT, { recursive: true })

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const file = (name) => fileURLToPath(new URL(name, OUT))

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
})

async function open(viewport) {
  const page = await browser.newPage()
  await page.setViewport(viewport)
  await page.goto(BASE, { waitUntil: 'networkidle0' })
  await wait(3000)
  return page
}

async function clickText(page, text) {
  const ok = await page.evaluate((t) => {
    const el = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(t))
    el?.click()
    return Boolean(el)
  }, text)
  if (!ok) throw new Error(`Товч олдсонгүй: ${text}`)
  await wait(2500)
}

async function pickStep(page, index) {
  await page.evaluate((i) => {
    const steps = document.querySelectorAll('nav[aria-label="Алхмууд"] button')
    const n = i < 0 ? steps.length + i : i
    steps[n].click()
  }, index)
  await wait(2500)
}

// Том дэлгэцийн нүүрний 3D
// «Эргүүлж үзээрэй» болон хэмжээний шошгыг нууж, зөвхөн 3D хайрцгийг авна
// Нүүрэнд L хэлбэрийн жишээг сонгоно (HERO_PRESET = төсвийн товчны бичиг)
const HERO_PRESET = process.env.HERO_PRESET || '5.2–6.5 сая'
const desk = await open({ width: 1280, height: 800, deviceScaleFactor: 2 })
await clickText(desk, HERO_PRESET)
await wait(1500)
const hero = await desk.evaluateHandle(() => {
  const badge = [...document.querySelectorAll('span')].find((s) => /эргүүлж үзээрэй/i.test(s.textContent) && s.children.length < 3)
  const stage = badge.parentElement
  for (const tag of stage.querySelectorAll(':scope > span')) tag.style.display = 'none'
  return stage
})
await hero.asElement().screenshot({ path: file('hero.png') })
await desk.close()

// Утас
const phone = await open({ width: 390, height: 664, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
await phone.screenshot({ path: file('home.png') })
await clickText(phone, 'Энэ загвараас эхлэх')
await pickStep(phone, 2)
await phone.screenshot({ path: file('style.png') })
await pickStep(phone, -1)
await phone.screenshot({ path: file('price.png') })

await browser.close()
console.log('shots: hero, home, style, price')
