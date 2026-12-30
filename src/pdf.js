// Үнийн задаргаатай PDF: хуудсыг canvas дээр зурж (сайтын фонт, кирилл бүрэн), jsPDF руу зураг болгон оруулна.
import { formatMnt } from './pricing.js'

const W = 1240 // A4, 150 dpi
const H = 1754
const M = 70
const C = {
  pine: '#e60023',
  pineSoft: '#ad081b',
  brass: '#111111',
  brassLight: '#ffffff',
  ink: '#111111',
  dust: '#767676',
  rule: '#dadada',
  mist: '#efefef',
  stone: '#ffffff',
}
const SANS = '"Golos Text", system-ui, sans-serif'
const DISPLAY = 'Unbounded, "Golos Text", sans-serif'

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

function page() {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')
  x.fillStyle = '#ffffff'
  x.fillRect(0, 0, W, H)
  return { c, x }
}

function roundRect(x, px, py, w, h, r) {
  x.beginPath()
  x.roundRect(px, py, w, h, r)
}

// Гууль хэмжээсийн зураас: 1 см тутам жижиг, 5 см тутам том
function ruler(x, py, color = C.brassLight) {
  x.fillStyle = color
  for (let t = 0; t < W; t += 12) x.fillRect(t, py, t % 60 === 0 ? 2.5 : 1.5, t % 60 === 0 ? 18 : 10)
}

function logo(x, px, py, s) {
  x.fillStyle = C.pineSoft
  roundRect(x, px, py, s, s, s * 0.19)
  x.fill()
  x.strokeStyle = C.brassLight
  x.lineWidth = s * 0.047
  x.strokeRect(px + s * 0.17, py + s * 0.19, s * 0.66, s * 0.2)
  x.strokeRect(px + s * 0.17, py + s * 0.48, s * 0.66, s * 0.33)
  x.beginPath()
  x.moveTo(px + s * 0.5, py + s * 0.19)
  x.lineTo(px + s * 0.5, py + s * 0.39)
  x.moveTo(px + s * 0.5, py + s * 0.48)
  x.lineTo(px + s * 0.5, py + s * 0.81)
  x.stroke()
}

function wrap(x, text, maxW) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const w of words) {
    const t = line ? `${line} ${w}` : w
    if (x.measureText(t).width > maxW && line) {
      lines.push(line)
      line = w
    } else line = t
  }
  if (line) lines.push(line)
  return lines
}

function footer(x, n, total) {
  x.fillStyle = C.rule
  x.fillRect(M, H - 96, W - M * 2, 2)
  x.fillStyle = C.dust
  x.font = `500 20px ${SANS}`
  x.textAlign = 'left'
  x.fillText('mujaan.vercel.app · Тавилга хэд вэ?', M, H - 56)
  x.textAlign = 'right'
  x.fillText(`${n} / ${total}`, W - M, H - 56)
  x.textAlign = 'left'
}

function header(x, { title, price, date }) {
  x.fillStyle = C.pine
  x.fillRect(0, 0, W, 330)
  ruler(x, 0)
  logo(x, M, 62, 64)
  x.fillStyle = '#ffffff'
  x.font = `700 34px ${DISPLAY}`
  x.fillText('Мужаан', M + 84, 106)
  x.fillStyle = 'rgba(255,255,255,.6)'
  x.font = `500 21px ${SANS}`
  x.textAlign = 'right'
  x.fillText(date, W - M, 92)
  x.fillText('Ойролцоо үнийн тооцоо', W - M, 122)
  x.textAlign = 'left'
  x.fillStyle = 'rgba(255,255,255,.75)'
  x.font = `500 30px ${SANS}`
  x.fillText(title, M, 206)
  x.fillStyle = C.brassLight
  x.font = `700 70px ${DISPLAY}`
  x.fillText(`${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`, M, 286)
}

async function firstPage({ shots, title, price, specs, date }) {
  const { c, x } = page()
  header(x, { title, price, date })

  // 4 талаас харагдах байдал
  x.fillStyle = C.ink
  x.font = `600 28px ${SANS}`
  x.fillText('Дөрвөн талаас', M, 392)
  const gap = 28
  const cw = (W - M * 2 - gap) / 2
  const ch = Math.round(cw * 0.7)
  const imgs = await Promise.all(shots.map((s) => loadImage(s.src)))
  imgs.forEach((img, i) => {
    const px = M + (i % 2) * (cw + gap)
    const py = 418 + Math.floor(i / 2) * (ch + gap)
    x.save()
    roundRect(x, px, py, cw, ch, 18)
    x.clip()
    x.drawImage(img, px, py, cw, ch)
    x.restore()
    x.strokeStyle = C.rule
    x.lineWidth = 2
    roundRect(x, px, py, cw, ch, 18)
    x.stroke()
    x.font = `600 20px ${SANS}`
    const tw = x.measureText(shots[i].label).width
    x.fillStyle = C.pine
    roundRect(x, px + 16, py + 16, tw + 28, 38, 19)
    x.fill()
    x.fillStyle = '#ffffff'
    x.fillText(shots[i].label, px + 30, py + 42)
  })

  // Хэмжээ, материал
  let y = 418 + ch * 2 + gap + 64
  x.fillStyle = C.ink
  x.font = `600 28px ${SANS}`
  x.fillText('Хэмжээ, материал', M, y)
  y += 24
  // Урт утга (тоноглолын жагсаалт) 2 мөрөнд багтана
  const rowH = 66
  const boxH = Math.ceil(specs.length / 2) * rowH + 28
  x.fillStyle = C.stone
  roundRect(x, M, y, W - M * 2, boxH, 18)
  x.fill()
  const colW = (W - M * 2) / 2
  specs.forEach(([k, v], i) => {
    const px = M + 28 + (i % 2) * colW
    const py = y + 50 + Math.floor(i / 2) * rowH
    x.fillStyle = C.dust
    x.font = `500 19px ${SANS}`
    x.fillText(k, px, py - 18)
    x.fillStyle = C.ink
    x.font = `600 23px ${SANS}`
    let lines = wrap(x, v, colW - 48)
    if (lines.length > 1) {
      x.font = `600 18px ${SANS}`
      lines = wrap(x, v, colW - 48)
      if (lines.length > 2) lines = [lines[0], `${lines[1]}…`]
      lines.forEach((l, j) => x.fillText(l, px, py + 4 + j * 21))
    } else x.fillText(lines[0], px, py + 8)
  })
  footer(x, 1, 2)
  return c
}

function secondPage({ title, price }) {
  const { c, x } = page()
  x.fillStyle = C.pine
  x.fillRect(0, 0, W, 170)
  ruler(x, 0)
  x.fillStyle = '#ffffff'
  x.font = `700 38px ${DISPLAY}`
  x.fillText('Үнийн задаргаа', M, 118)
  x.fillStyle = 'rgba(255,255,255,.65)'
  x.font = `500 22px ${SANS}`
  x.textAlign = 'right'
  x.fillText(title, W - M, 116)
  x.textAlign = 'left'

  let y = 240
  x.font = `500 19px ${SANS}`
  x.fillStyle = C.dust
  x.fillText('Юунд', M + 24, y)
  x.textAlign = 'right'
  x.fillText('Ойролцоо дүн', W - M - 24, y)
  x.textAlign = 'left'
  y += 22
  price.items.forEach((it, i) => {
    const rowH = 66
    if (i % 2 === 0) {
      x.fillStyle = C.stone
      x.fillRect(M, y, W - M * 2, rowH)
    }
    x.fillStyle = C.ink
    x.font = `500 25px ${SANS}`
    x.fillText(wrap(x, it.label, W - M * 2 - 300)[0], M + 24, y + 42)
    x.font = `600 25px ${SANS}`
    x.textAlign = 'right'
    x.fillText(`${formatMnt(it.amount)} ₮`, W - M - 24, y + 42)
    x.textAlign = 'left'
    y += rowH
  })

  y += 36
  x.fillStyle = C.pine
  roundRect(x, M, y, W - M * 2, 150, 22)
  x.fill()
  x.fillStyle = 'rgba(255,255,255,.7)'
  x.font = `500 24px ${SANS}`
  x.fillText('Нийт ойролцоо үнэ', M + 36, y + 56)
  x.fillStyle = C.brassLight
  x.font = `700 52px ${DISPLAY}`
  x.fillText(`${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`, M + 36, y + 120)
  x.fillStyle = 'rgba(255,255,255,.7)'
  x.font = `500 22px ${SANS}`
  x.textAlign = 'right'
  x.fillText(`Дунджаар ${formatMnt(price.total)} ₮`, W - M - 36, y + 118)
  x.textAlign = 'left'

  y += 210
  x.fillStyle = C.mist
  const note =
    'Энэ бол ойролцоо үнэ. Жинхэнэ үнэ цех, хавтангийн брэнд, хэмжилтээс хамаарна. Захиалахаасаа өмнө 2–3 цехээс үнэ асууж, энэ хуудсыг үзүүлээрэй.'
  x.font = `500 23px ${SANS}`
  const lines = wrap(x, note, W - M * 2 - 72)
  roundRect(x, M, y, W - M * 2, lines.length * 36 + 48, 18)
  x.fill()
  x.fillStyle = C.pine
  x.fillRect(M, y, 8, lines.length * 36 + 48)
  x.fillStyle = C.ink
  lines.forEach((l, i) => x.fillText(l, M + 36, y + 56 + i * 36))
  footer(x, 2, 2)
  return c
}

// PDF-ийг Blob болгож буцаана (хадгалах/хуваалцахыг savePdf хийнэ)
export async function makePdf({ shots, title, price, specs }) {
  await Promise.all([
    document.fonts.load(`700 40px Unbounded`),
    document.fonts.load(`500 20px "Golos Text"`),
    document.fonts.load(`600 20px "Golos Text"`),
  ]).catch(() => {})
  // Хөтчүүд mn-MN огноог бүрэн дэмждэггүй тул гараар
  const d = new Date()
  const date = `${d.getFullYear()} оны ${d.getMonth() + 1}-р сарын ${d.getDate()}`
  const pages = [await firstPage({ shots, title, price, specs, date }), secondPage({ title, price })]
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  pages.forEach((p, i) => {
    if (i > 0) doc.addPage()
    doc.addImage(p.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297)
  })
  return doc.output('blob')
}

// iPhone/Android: хуваалцах цонх («Save to Files», Telegram, Messenger…).
// Компьютер: шууд татна. Хуваалцах цонхыг товч дарсны дараа шууд дуудах ёстой тул blob урьдчилан бэлэн байх нь чухал.
export async function savePdf(blob, fileName) {
  const file = new File([blob], fileName, { type: 'application/pdf' })
  const touch = matchMedia('(pointer: coarse)').matches
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: fileName })
      return 'shared'
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return 'downloaded'
}
