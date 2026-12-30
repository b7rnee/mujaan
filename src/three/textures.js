// Бодит гадаргуу: canvas дээр нэг удаа зурж кэшлэнэ (татах файл шаардахгүй, утсанд хөнгөн)
import * as THREE from 'three'

const cache = new Map()

function seeded(seed) {
  let s = seed % 2147483647 || 1
  return () => ((s = (s * 16807) % 2147483647) / 2147483647)
}

function make(key, w, h, draw, { repeat = false } = {}) {
  if (cache.has(key)) return cache.get(key)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  cache.set(key, tex)
  return tex
}

// Бетон: жижиг толбо, зөөлөн өнгөний хэлбэлзэл
export function concreteTexture(hex) {
  return make(`concrete${hex}`, 512, 512, (g, w, h) => {
    const base = new THREE.Color(hex)
    g.fillStyle = `#${base.getHexString()}`
    g.fillRect(0, 0, w, h)
    const rnd = seeded(97)
    for (let i = 0; i < 2600; i++) {
      const c = base.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.14)
      g.fillStyle = `#${c.getHexString()}`
      g.globalAlpha = 0.25 + rnd() * 0.4
      const r = rnd() * 2.2 + 0.4
      g.beginPath()
      g.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2)
      g.fill()
    }
    for (let i = 0; i < 14; i++) {
      const c = base.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.06)
      g.fillStyle = `#${c.getHexString()}`
      g.globalAlpha = 0.18
      g.beginPath()
      g.ellipse(rnd() * w, rnd() * h, 40 + rnd() * 90, 25 + rnd() * 60, rnd() * 3, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
  }, { repeat: true })
}

// Гантиг: суурь өнгө + тод судал (бүдэг өргөн судал, дээр нь нарийн хурц судал, салаа)
export function marbleTexture(hex, vein = '#8f8a80') {
  return make(`marble${hex}${vein}`, 1024, 512, (g, w, h) => {
    const base = new THREE.Color(hex)
    g.fillStyle = hex
    g.fillRect(0, 0, w, h)
    const rnd = seeded(31)
    // суурийн зөөлөн толбо
    for (let i = 0; i < 18; i++) {
      g.fillStyle = `#${base.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.05).getHexString()}`
      g.globalAlpha = 0.35
      g.beginPath()
      g.ellipse(rnd() * w, rnd() * h, 60 + rnd() * 160, 30 + rnd() * 90, rnd() * 3, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
    const veinPath = (x0, y0, steps, spread) => {
      const pts = [[x0, y0]]
      let x = x0
      let y = y0
      for (let i = 0; i < steps; i++) {
        x += 18 + rnd() * 40
        y += (rnd() - 0.5) * spread
        pts.push([x, y])
      }
      return pts
    }
    const stroke = (pts, width, alpha, blur) => {
      g.save()
      g.strokeStyle = vein
      g.globalAlpha = alpha
      g.lineWidth = width
      g.shadowColor = vein
      g.shadowBlur = blur
      g.lineJoin = 'round'
      g.beginPath()
      g.moveTo(pts[0][0], pts[0][1])
      for (let i = 1; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i]
        const [x2, y2] = pts[i + 1]
        g.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2)
      }
      g.stroke()
      g.restore()
    }
    // гол судлууд диагоналиар, мөн салаанууд
    for (let v = 0; v < 6; v++) {
      const pts = veinPath(-40, rnd() * h, 34, 46)
      stroke(pts, 6 + rnd() * 8, 0.12, 14) // бүдэг өргөн
      stroke(pts, 0.8 + rnd() * 1.6, 0.55 + rnd() * 0.3, 1) // нарийн хурц
      for (let b = 0; b < 3; b++) {
        const start = pts[4 + Math.floor(rnd() * (pts.length - 8))]
        const branch = veinPath(start[0], start[1], 6 + Math.floor(rnd() * 6), 60)
        stroke(branch, 0.6 + rnd(), 0.35 + rnd() * 0.3, 1)
      }
    }
  }, { repeat: true })
}

// Боржин: хар суурь, цайвар жижиг ширхэг
export function graniteTexture(hex) {
  return make(`granite${hex}`, 512, 512, (g, w, h) => {
    g.fillStyle = hex
    g.fillRect(0, 0, w, h)
    const rnd = seeded(53)
    for (let i = 0; i < 4200; i++) {
      const l = rnd()
      g.fillStyle = l > 0.85 ? 'rgba(230,228,222,.55)' : l > 0.6 ? 'rgba(120,118,115,.45)' : 'rgba(10,10,12,.5)'
      g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2)
    }
  }, { repeat: true })
}

// Плита: 7.5×15 см «метро» хавтан, саарал завсартай (нэг texture = 60×30 см)
export function tileTexture(hex = '#f1ede6') {
  return make(`tile${hex}`, 512, 256, (g, w, h) => {
    g.fillStyle = '#cfcac2'
    g.fillRect(0, 0, w, h)
    const cols = 4
    const rows = 4
    const tw = w / cols
    const th = h / rows
    const rnd = seeded(7)
    const base = new THREE.Color(hex)
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? tw / 2 : 0
      for (let c = -1; c <= cols; c++) {
        const x = c * tw + off
        const tint = base.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.03)
        const grad = g.createLinearGradient(0, r * th, 0, r * th + th)
        grad.addColorStop(0, `#${tint.clone().offsetHSL(0, 0, 0.025).getHexString()}`)
        grad.addColorStop(1, `#${tint.getHexString()}`)
        g.fillStyle = grad
        g.fillRect(x + 2.5, r * th + 2.5, tw - 5, th - 5)
      }
    }
  }, { repeat: true })
}

// Паркет: янз бүрийн өнгөтэй модон банз (нэг texture = 1.2×1.2 м)
export function floorTexture() {
  return make('floor', 1024, 1024, (g, w, h) => {
    const rnd = seeded(211)
    const planks = 8
    const pw = w / planks
    const tones = ['#cdb894', '#c4ad86', '#d3bf9d', '#bfa67e', '#cab38e']
    for (let i = 0; i < planks; i++) {
      let y = -rnd() * h
      while (y < h) {
        const len = h * (0.45 + rnd() * 0.5)
        g.fillStyle = tones[Math.floor(rnd() * tones.length)]
        g.fillRect(i * pw, y, pw, len)
        for (let k = 0; k < 14; k++) {
          g.strokeStyle = `rgba(90,62,35,${0.05 + rnd() * 0.08})`
          g.lineWidth = 0.5 + rnd() * 1.4
          const x = i * pw + rnd() * pw
          g.beginPath()
          g.moveTo(x, y)
          g.bezierCurveTo(x + (rnd() - 0.5) * 6, y + len / 3, x + (rnd() - 0.5) * 6, y + (len * 2) / 3, x, y + len)
          g.stroke()
        }
        g.fillStyle = 'rgba(60,40,22,.35)'
        g.fillRect(i * pw, y, pw, 2)
        y += len
      }
      g.fillStyle = 'rgba(60,40,22,.3)'
      g.fillRect(i * pw, 0, 2, h)
    }
  }, { repeat: true })
}

// Шавардлагатай хана: маш бүдэг толбо
export function plasterTexture(hex) {
  return make(`plaster${hex}`, 512, 512, (g, w, h) => {
    g.fillStyle = hex
    g.fillRect(0, 0, w, h)
    const rnd = seeded(13)
    const base = new THREE.Color(hex)
    for (let i = 0; i < 900; i++) {
      const c = base.clone().offsetHSL(0, 0, (rnd() - 0.5) * 0.035)
      g.fillStyle = `#${c.getHexString()}`
      g.globalAlpha = 0.5
      g.beginPath()
      g.arc(rnd() * w, rnd() * h, 2 + rnd() * 10, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
  }, { repeat: true })
}

// Texture-ийг тухайн гадаргуугийн хэмжээнд давтана (зураг нь хуваалцагдана, зөвхөн repeat өөр)
export function repeated(tex, rx, ry) {
  const key = `${tex.uuid}|${rx.toFixed(2)}|${ry.toFixed(2)}`
  if (cache.has(key)) return cache.get(key)
  const t = tex.clone()
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(rx, ry)
  t.needsUpdate = true
  cache.set(key, t)
  return t
}
