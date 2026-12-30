// Гал тогооны модулиуд: 3D зураг болон үнийн тооцоо хоёулаа эндээс уншина.
// Стандарт: угаалтуур, плитка+духов, хөргөгч 60 см; нэг хаалгатай шүүгээ ~40 см; доод шүүгээ 80 см өндөр.

export const D = 0.6 // доод шүүгээний гүн
export const PL = 0.1 // хөл (цоколь)
export const BODY = 0.8 // доод шүүгээний өндөр
export const LOW = PL + BODY // тавцангийн доод түвшин
export const UP_Y = 1.5 // дээд шүүгээний доод ирмэг
export const UP_D = 0.32
export const SPECIAL = 0.6 // угаалтуур, плитка, хөргөгч
export const DOOR = 0.4
const STD_UPPER = 0.8

// Үлдсэн зайг ~40 см-ийн нэг хаалгатай шүүгээнүүдээр дүүргэнэ
function fillDoors(len) {
  if (len < 0.12) return len > 0.005 ? [{ type: 'filler', w: len }] : []
  const n = Math.max(1, Math.round(len / DOOR))
  return Array.from({ length: n }, () => ({ type: 'door', w: len / n }))
}

const place = (mods) => {
  let x = 0
  return mods.map((m) => {
    const out = { ...m, x0: x }
    x += m.w
    return out
  })
}

export function upperHeight(cfg) {
  if (cfg.uppers === 'none') return 0
  if (cfg.uppers === 'standard') return STD_UPPER
  return Math.max(STD_UPPER, cfg.H / 100 - UP_Y)
}

export function kitchenLayout(cfg) {
  const A = cfg.A / 100
  const B = cfg.B / 100
  const C = cfg.C / 100
  const shape = cfg.shape
  const fridgeRun = cfg.fridge ? (shape === 'U' ? 'C' : 'A') : null
  const uh = upperHeight(cfg)

  // ── А хана: булан | шүүгээ | угаалтуур | шүүгээ | плитка | шүүгээ | (хөргөгч)
  const cornersA = (shape !== 'I' ? 1 : 0) + (shape === 'U' ? 1 : 0)
  const freeA = A - cornersA * D - (fridgeRun === 'A' ? SPECIAL : 0)
  const sinkOnA = freeA >= SPECIAL
  const ovenOnA = sinkOnA && freeA - SPECIAL >= SPECIAL
  const freeB = shape !== 'I' ? B - D : 0
  const ovenOnB = !ovenOnA && freeB >= SPECIAL

  const aDoors = fillDoors(Math.max(0, freeA - (sinkOnA ? SPECIAL : 0) - (ovenOnA ? SPECIAL : 0)))
  if (aDoors[0]?.type === 'door') aDoors[0] = { ...aDoors[0], type: 'drawers' }
  const k1 = Math.floor(aDoors.length * 0.4)
  const k2 = Math.floor(aDoors.length * 0.3)
  const aMods = [
    ...(shape !== 'I' ? [{ type: 'corner', w: D }] : []),
    ...aDoors.slice(0, k1),
    ...(sinkOnA ? [{ type: 'sink', w: SPECIAL }] : []),
    ...aDoors.slice(k1, k1 + k2),
    ...(ovenOnA ? [{ type: 'oven', w: SPECIAL }] : []),
    ...aDoors.slice(k1 + k2),
    ...(shape === 'U' ? [{ type: 'corner', w: D }] : []),
  ]
  const runs = [
    {
      key: 'A', pos: [0, 0, 0], rot: 0, len: A,
      lower: place(aMods), upPos: [0, 0, 0], upLen: A, bs: [0, A],
      fridge: fridgeRun === 'A' ? A - SPECIAL : null,
    },
  ]

  // ── Б хана (зүүн): локал 0 = задгай үзүүр, төгсгөл = булан
  if (shape !== 'I') {
    const bDoors = fillDoors(Math.max(0, freeB - (ovenOnB ? SPECIAL : 0)))
    const half = Math.floor(bDoors.length / 2)
    const bMods = ovenOnB ? [...bDoors.slice(0, half), { type: 'oven', w: SPECIAL }, ...bDoors.slice(half)] : bDoors
    runs.push({
      key: 'B', pos: [0, 0, B], rot: Math.PI / 2, len: freeB,
      lower: place(bMods), upPos: [0, 0, B], upLen: B - UP_D, bs: [0, B], fridge: null,
    })
  }

  // ── В хана (баруун): локал 0 = булан, төгсгөл = задгай үзүүр (хөргөгч энд)
  if (shape === 'U') {
    const freeC = C - D - (fridgeRun === 'C' ? SPECIAL : 0)
    runs.push({
      key: 'C', pos: [A, 0, D], rot: -Math.PI / 2, len: C - D,
      lower: place(fillDoors(Math.max(0, freeC))), upPos: [A, 0, UP_D], upLen: C - UP_D, bs: [-D, C - D],
      fridge: fridgeRun === 'C' ? C - D - SPECIAL : null,
    })
  }

  // ── Дээд шүүгээ: ~40 см-ийн хаалганууд, хөргөгчийн дээр зай үлдээнэ
  for (const r of runs) {
    const len = r.upLen - (r.fridge != null ? SPECIAL : 0)
    r.upper = uh > 0 ? place(fillDoors(Math.max(0, len))) : []
    r.cabLen = r.lower.reduce((s, m) => s + m.w, 0)
  }

  const islandLen = Math.min(cfg.islandLen / 100, Math.max(1, A - 0.6))
  const island = cfg.island ? { len: islandLen, z: D + 1.05 + 0.45, mods: place(fillDoors(islandLen)) } : null
  const depth = Math.max(shape !== 'I' ? B : D, shape === 'U' ? C : 0, island ? island.z + 0.45 : 0)

  return { A, B, C, runs, island, upperH: uh, ceiling: cfg.H / 100, width: A, depth }
}

// Үнэд хэрэгтэй талбай, тоо ширхэг
export function kitchenQuantities(layout) {
  const uh = layout.upperH
  const q = { lowerFront: 0, upperFront: 0, carcass: 0, back: 0, doors: 0, drawers: 0, cabLen: 0, countertop: 0 }
  const lowerBox = (w) => 2 * BODY * (D - 0.04) + 2 * w * (D - 0.04) + 2 * w * 0.1
  const upperBox = (w) => {
    const shelves = Math.max(1, Math.floor(uh / 0.35) - 1)
    return 2 * uh * (UP_D - 0.02) + (2 + shelves) * w * (UP_D - 0.02)
  }
  for (const r of layout.runs) {
    q.cabLen += r.cabLen
    q.countertop += r.cabLen
    for (const m of r.lower) {
      if (m.type === 'filler') {
        q.lowerFront += m.w * BODY
        continue
      }
      q.carcass += lowerBox(m.w)
      q.back += m.w * BODY
      if (m.type === 'oven') {
        q.lowerFront += m.w * 0.16
        q.drawers += 1
      } else if (m.type === 'drawers') {
        q.lowerFront += m.w * BODY
        q.drawers += 3
      } else {
        q.lowerFront += m.w * BODY
        q.doors += m.w > 0.7 ? 2 : 1
      }
    }
    for (const m of r.upper) {
      q.upperFront += m.w * uh
      if (m.type === 'filler') continue
      q.carcass += upperBox(m.w)
      q.back += m.w * uh
      q.doors += 1
    }
  }
  if (layout.island) {
    const L = layout.island.len
    q.lowerFront += 2 * L * BODY
    q.carcass += layout.island.mods.reduce((s, m) => s + lowerBox(m.w), 0)
    q.doors += layout.island.mods.length
    q.countertop += L * 1.6 // арлын тавцан өргөн
    q.cabLen += L
  }
  return q
}
