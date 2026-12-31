// Хуваалцсан холбоос /s/<код> (vercel.json → ?k=) эсвэл /s?t=&c= : Facebook, Messenger зэрэг холбоос уншигч ботод загварын
// гарчиг, үнэ, урьдчилсан зураг өгнө; хүнийг тэр дор нь /#t=&c= (тооцоолуур) руу шилжүүлнэ.
import { shareMeta, readShareParams, appHash } from '../src/share.js'

const BOT = /facebookexternalhit|facebot|meta-externalagent|twitterbot|telegrambot|whatsapp|slackbot|discordbot|linkedinbot|viber|skypeuripreview|kakaotalk|googlebot|bingbot|applebot|embedly|pinterest/i
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch])

export function GET(req) {
  const url = new URL(req.url)
  const { type, raw } = readShareParams(url.searchParams)
  const m = shareMeta(type, raw)
  const app = `${url.origin}/#${raw ? appHash(m.type, m.cfg) : `t=${m.type}`}`

  // Ботод өгсөн хариуг CDN хадгалж хүнд өгөхгүйн тулд хадгалахгүй
  if (!BOT.test(req.headers.get('user-agent') || '')) return new Response(null, { status: 302, headers: { location: app, 'cache-control': 'private, no-store' } })

  const k = url.searchParams.get('k')
  const c = url.searchParams.get('c')
  const image = `${url.origin}/api/og?${new URLSearchParams(k ? { k } : { t: m.type, ...(c ? { c } : {}) })}`
  const desc = `${m.lines.join('. ')}. Барагцаа тооцоо — өөрийн хэмжээгээр 3D-ээр угсарч үзээрэй.`
  const html = `<!doctype html><html lang="mn"><head><meta charset="utf-8">
<title>${esc(m.title)} · Мужаан</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Мужаан">
<meta property="og:locale" content="mn_MN">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(k ? `${url.origin}/s/${k}` : url.href)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0;url=${esc(app)}">
</head><body><a href="${esc(app)}">${esc(m.title)}</a></body></html>`
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store' } })
}
