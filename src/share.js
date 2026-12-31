// Хуваалцах холбоос: богино /s/<код> (shortlink.js), болохгүй бол урт /s?t=<төрөл>&c=<base64 тохиргоо>. Сервер (api/s.js) Facebook, Messenger-т
// тухайн загварын урьдчилсан зураг (api/og.js) өгч, хүнийг /#t=&c= руу шилжүүлнэ.
import { TYPES, DEFAULTS, SHAPES, COUNTER_COLORS, byId, colorOf } from './options.js'
import { calcPrice, formatMnt } from './pricing.js'
import { describe } from './specs.js'
import { shortCode, fromShortCode } from './shortlink.js'

export const encodeCfg = (cfg) => btoa(unescape(encodeURIComponent(JSON.stringify(cfg))))
// URL-д «+» хоосон зай болж хувирдаг тул буцааж сэргээнэ
export const decodeCfg = (s) => JSON.parse(decodeURIComponent(escape(atob(String(s).replace(/ /g, '+')))))

export const appHash = (type, cfg) => `t=${type}&c=${encodeCfg(cfg)}`
export function shareUrl(origin, type, cfg) {
  const code = shortCode(type, cfg)
  return code ? `${origin}/s/${code}` : `${origin}/s?${new URLSearchParams({ t: type, c: encodeCfg(cfg) })}`
}

// Серверт: /s/<код> эсвэл ?t=&c= аль нь ч байсан {type, raw} болгоно
export function readShareParams(params) {
  const k = params.get('k')
  if (k) {
    const r = fromShortCode(k)
    return r ? { type: r.type, raw: r.cfg } : { type: 'kitchen', raw: null }
  }
  let raw = null
  try {
    raw = params.get('c') ? decodeCfg(params.get('c')) : null
  } catch {
    raw = null
  }
  return { type: params.get('t') || 'kitchen', raw }
}

// Урьдчилсан зургийн агуулга: гарчиг (төрөл + үнэ), 2–3 мөр тайлбар, өнгөний дээж
export function shareMeta(typeId, raw) {
  const type = TYPES.some((t) => t.id === typeId) ? typeId : 'kitchen'
  const base = DEFAULTS[type]
  const cfg = raw && typeof raw === 'object' ? { ...base, ...raw, ...(base.extras ? { extras: { ...base.extras, ...raw.extras } } : {}) } : base
  const price = calcPrice(type, cfg)
  const label = byId(TYPES, type).label
  const range = `${formatMnt(price.low)} – ${formatMnt(price.high)} ₮`
  const rows = Object.fromEntries(describe(type, cfg))
  const lines =
    type === 'kitchen'
      ? [`${byId(SHAPES, cfg.shape).label}, ${rows['Хананы урт']}`, rows['Доод шүүгээ'], rows['Тавцан']]
      : describe(type, cfg).slice(0, 3).map(([k, v]) => `${k}: ${v}`)
  const swatches =
    type === 'kitchen'
      ? [colorOf(cfg.upperColor), byId(COUNTER_COLORS, cfg.counterColor), colorOf(cfg.facadeColor)]
      : [colorOf(cfg.facadeColor)]
  return { type, cfg, label, range, title: `${label}: ${range}`, lines: lines.filter(Boolean), swatches }
}
