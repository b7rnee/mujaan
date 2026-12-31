// Хуваалцсан загварын урьдчилсан зураг (1200×630): төрөл, хэмжээ, хавтан, өнгө, үнийн хэмжээсийн шугам.
// /api/og?t=kitchen&c=<base64>. Facebook, Messenger үүнийг og:image болгон харуулна.
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { ImageResponse } from '@vercel/og'
import { shareMeta, decodeCfg } from '../src/share.js'

// Node.js орчин: edge дээр WebAssembly ажиллахгүй, файл уншиж чадахгүй байсан
const asset = (name) => readFile(fileURLToPath(new URL(`./_assets/${name}`, import.meta.url)))
// Golos-д ₮ байхгүй тул ₮-г Noto Sans-ийн жижиг хэсгээс авна
const fonts = Promise.all([asset('golos-500.ttf'), asset('golos-800.ttf'), asset('tugrik-800.ttf'), asset('logo.png')])

// JSX-гүй жижиг h(): satori React элемент шиг объект хүлээж авдаг
const h = (type, style, ...children) => ({ type, props: { style: { display: 'flex', ...style }, children: children.flat().filter((c) => c != null && c !== false) } })

const INK = '#111111'
const DUST = '#767676'
const MIST = '#efefef'

function card(m, logoSrc, origin) {
  const end = h('div', { width: 4, height: 44, background: INK, borderRadius: 2 })
  const line = h('div', { flex: 1, height: 4, background: INK })
  const swatch = (c, i) =>
    h(
      'div',
      { width: 72, height: 72, borderRadius: 36, border: '5px solid #fff', marginLeft: i ? -18 : 0, background: c.hex, display: 'flex', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' },
      c.img ? { type: 'img', props: { src: `${origin}/stones/${c.img}-s.jpg`, width: 62, height: 62, style: { objectFit: 'cover' } } } : null,
    )
  return h(
    'div',
    { width: 1200, height: 630, display: 'flex', flexDirection: 'column', background: '#fff', padding: '56px 72px', fontFamily: 'Golos', color: INK },
    // толгой
    h(
      'div',
      { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
      h('div', { display: 'flex', alignItems: 'center', gap: 16 }, { type: 'img', props: { src: logoSrc, width: 56, height: 56, style: { borderRadius: 14 } } }, h('div', { fontSize: 34, fontWeight: 800 }, 'Мужаан')),
      h('div', { fontSize: 28, color: DUST }, 'mujaan.hoola.mn'),
    ),
    // төрөл + тайлбар + өнгө
    h(
      'div',
      { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 44 },
      h(
        'div',
        { display: 'flex', flexDirection: 'column', maxWidth: 820 },
        h('div', { fontSize: 88, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }, m.label),
        ...m.lines.map((l, i) => h('div', { fontSize: 32, color: i ? DUST : INK, marginTop: i ? 6 : 18 }, l)),
      ),
      h('div', { display: 'flex', padding: 14, background: MIST, borderRadius: 60 }, ...m.swatches.map(swatch)),
    ),
    // үнэ: |—— X – Y ₮ ——|
    h(
      'div',
      { display: 'flex', alignItems: 'center', gap: 20, marginTop: 'auto' },
      end,
      line,
      h('div', { fontSize: 76, fontWeight: 800, letterSpacing: -2 }, m.range),
      line,
      end,
    ),
    h('div', { display: 'flex', justifyContent: 'center', fontSize: 26, color: DUST, marginTop: 14 }, 'Барагцаа тооцоо. Өөрийн хэмжээгээр 3D-ээр угсарч үзээрэй.'),
  )
}

export async function GET(req) {
  const url = new URL(req.url)
  let raw = null
  try {
    raw = url.searchParams.get('c') ? decodeCfg(url.searchParams.get('c')) : null
  } catch {
    raw = null
  }
  const m = shareMeta(url.searchParams.get('t'), raw)
  const [regular, bold, tugrik, logo] = await fonts
  const logoSrc = `data:image/png;base64,${Buffer.from(logo).toString('base64')}`
  return new ImageResponse(card(m, logoSrc, url.origin), {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'Golos', data: regular, weight: 500, style: 'normal' },
      { name: 'Golos', data: bold, weight: 800, style: 'normal' },
      { name: 'Tugrik', data: tugrik, weight: 800, style: 'normal' },
    ],
    headers: { 'cache-control': 'public, max-age=86400, s-maxage=604800, immutable' },
  })
}
