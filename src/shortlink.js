// Богино хуваалцах код: /s/<код>. Тохиргоог мэдээллийн сангүйгээр, нягт тэмдэгтээр кодлоно.
//   «1» (хувилбар) + төрөл (k/w/h/t) + талбарууд:
//   сонголт, өнгө = 1 тэмдэгт (хүснэгтийн дугаар), хэмжээ = 2 тэмдэгт, тийм/үгүй = битээр 2 тэмдэгт.
// ХҮСНЭГТҮҮДИЙГ ЗӨВХӨН ТӨГСГӨЛД НЬ НЭМНЭ: дарааллыг солих, устгах нь хуучин холбоосыг эвдэнэ.
// Шинэ өнгө, сонголт нэмбэл энд нэмэхгүй бол shortlink.test.js унана.

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

export const TABLES = {
  colors: [
    'white', 'grey', 'concrete', 'oak', 'seaside', 'darkwood', 'whiteMatt', 'cream', 'greyMatt', 'sage', 'navy', 'graphite',
    'cashmere', 'whiteGloss', 'beigeGloss', 'greyGloss', 'sageGloss', 'graphiteGloss', 'wineGloss', 'anthracite', 'naturalOak',
    'walnut', 'anthraciteDsp', 'beige', 'sonoma', 'milkOak', 'ash', 'wenge', 'terracotta', 'olive', 'sand', 'powderBlue', 'mocha',
    'blackMatt', 'creamGloss', 'blueGloss', 'blackGloss', 'halifax', 'elm', 'stoneGrey', 'pearl',
    'blackMarble', 'beigeMarble', 'travertine', 'whiteGranite', 'greyGranite', 'terrazzo', 'black', 'walnutTop',
    'tileWhite', 'tileBeige', 'tileGrey', 'tileSage', 'tileBlue', 'tileBlack',
  ],
  SHAPES: ['I', 'L', 'U'],
  UPPERS: ['none', 'standard', 'tall'],
  BOARDS: ['ru_dsp', 'hansol', 'mdf_gloss', 'euro'],
  COUNTERTOPS: ['ldsp', 'acrylStone', 'quartz'],
  BACKSPLASHES: ['ldsp', 'tile', 'stone'],
  DOORS: ['hinged', 'sliding', 'open'],
  TV_LAYOUTS: ['low', 'full'],
  kitchenFlags: ['install', 'delivery', 'island', 'extras.sink', 'extras.trash', 'extras.dryer', 'extras.cutlery', 'extras.corner', 'extras.pans', 'extras.spice', 'extras.led'],
  wardrobeFlags: ['install', 'delivery', 'mirror', 'led'],
  hallwayFlags: ['install', 'delivery', 'mirror', 'led', 'bench'],
  tvFlags: ['install', 'delivery', 'panel', 'led'],
}

// [түлхүүр, төрөл, хүснэгт]: e = сонголт, c = өнгө, n = хэмжээ (2 тэмдэгт), s = жижиг тоо (1 тэмдэгт), f = тийм/үгүй
const cabinet = (flags) => [['W', 'n'], ['H', 'n'], ['D', 'n'], ['doors', 'e', 'DOORS'], ['drawers', 's'], ['facade', 'e', 'BOARDS'], ['facadeColor', 'c'], ['flags', 'f', flags]]
const SCHEMA = {
  k: ['kitchen', [
    ['shape', 'e', 'SHAPES'], ['A', 'n'], ['B', 'n'], ['C', 'n'], ['H', 'n'], ['islandLen', 'n'], ['uppers', 'e', 'UPPERS'],
    ['facade', 'e', 'BOARDS'], ['facadeColor', 'c'], ['upperFacade', 'e', 'BOARDS'], ['upperColor', 'c'],
    ['countertop', 'e', 'COUNTERTOPS'], ['counterColor', 'c'], ['backsplash', 'e', 'BACKSPLASHES'], ['backsplashColor', 'c'],
    ['flags', 'f', 'kitchenFlags'],
  ]],
  w: ['wardrobe', cabinet('wardrobeFlags')],
  h: ['hallway', cabinet('hallwayFlags')],
  t: ['tv', [['W', 'n'], ['H', 'n'], ['layout', 'e', 'TV_LAYOUTS'], ['drawers', 's'], ['facade', 'e', 'BOARDS'], ['facadeColor', 'c'], ['flags', 'f', 'tvFlags']]],
}
const LETTER = Object.fromEntries(Object.entries(SCHEMA).map(([k, [type]]) => [type, k]))

const getPath = (o, path) => path.split('.').reduce((v, k) => v?.[k], o)
const setPath = (o, path, value) => {
  const keys = path.split('.')
  const last = keys.pop()
  const target = keys.reduce((v, k) => (v[k] ??= {}), o)
  target[last] = value
}
const num = (n, width) => {
  if (!Number.isInteger(n) || n < 0 || n >= 64 ** width) throw new Error('range')
  return width === 2 ? ABC[n >> 6] + ABC[n & 63] : ABC[n]
}

export function shortCode(type, cfg) {
  const letter = LETTER[type]
  if (!letter || !cfg) return null
  try {
    let out = `1${letter}`
    for (const [key, kind, table] of SCHEMA[letter][1]) {
      if (kind === 'f') {
        const bits = TABLES[table].reduce((acc, path, i) => acc | ((getPath(cfg, path) ? 1 : 0) << i), 0)
        out += num(bits, 2)
      } else if (kind === 'n' || kind === 's') {
        out += num(cfg[key], kind === 'n' ? 2 : 1)
      } else {
        const i = (kind === 'c' ? TABLES.colors : TABLES[table]).indexOf(cfg[key])
        if (i < 0) return null
        out += ABC[i]
      }
    }
    return out
  } catch {
    return null
  }
}

export function fromShortCode(code) {
  const s = String(code ?? '')
  if (s[0] !== '1' || !SCHEMA[s[1]]) return null
  const [type, fields] = SCHEMA[s[1]]
  const cfg = {}
  let i = 2
  const take = (w) => {
    let n = 0
    for (let k = 0; k < w; k++) {
      const d = ABC.indexOf(s[i++])
      if (d < 0) throw new Error('char')
      n = n * 64 + d
    }
    return n
  }
  try {
    for (const [key, kind, table] of fields) {
      if (kind === 'f') {
        const bits = take(2)
        TABLES[table].forEach((path, b) => setPath(cfg, path, Boolean(bits & (1 << b))))
      } else if (kind === 'n' || kind === 's') {
        cfg[key] = take(kind === 'n' ? 2 : 1)
      } else {
        const list = kind === 'c' ? TABLES.colors : TABLES[table]
        const v = list[take(1)]
        if (v === undefined) throw new Error('index')
        cfg[key] = v
      }
    }
    if (i !== s.length) return null
    return { type, cfg }
  } catch {
    return null
  }
}
