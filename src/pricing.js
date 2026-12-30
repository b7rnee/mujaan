import { PRICES } from './prices.js'
import { boardOf } from './options.js'
import { kitchenLayout, kitchenQuantities, SPECIAL } from './layout/kitchen.js'
import { closetQuantities, tvQuantities } from './layout/cabinet.js'

const roundTo = (n, step) => Math.round(n / step) * step
const sheetArea = ([w, h]) => (w * h) / 1_000_000

// Хэрэгтэй талбайг хавтангийн тоо руу: зүсэхэд үлдэх хаягдлыг тооцоод дээш бүхэлчилнэ
export function sheetsFor(m2, sheet, waste = 1) {
  if (m2 <= 0) return 0
  return Math.ceil((m2 * waste) / sheetArea(sheet))
}

export function wallsCm(cfg) {
  return cfg.A + (cfg.shape !== 'I' ? cfg.B : 0) + (cfg.shape === 'U' ? cfg.C : 0)
}

// pick(): [хямд, үнэтэй] хүрээнээс аль нэгийг сонгоно
// Нүүрний хавтанг (хавтан, өнгө) хос бүрээр тоолно: доод ДСП + дээд Hansol бол тус тусдаа хавтан
// fronts: [{ part: 'lower' | 'upper', board, color, area }]
function facadeItems(fronts, P, pick) {
  const groups = new Map()
  for (const f of fronts.filter((f) => f.area > 0)) {
    const key = `${f.board}|${f.color}`
    const g = groups.get(key) ?? { board: f.board, area: 0, parts: [] }
    g.area += f.area
    g.parts.push(f.part)
    groups.set(key, g)
  }
  const single = groups.size <= 1
  const part = { lower: 'доод', upper: 'дээд' }
  return [...groups.values()].map((g) => {
    const n = sheetsFor(g.area, P.boards[g.board].sheet, P.facadeWaste)
    const name = boardOf(g.board).label
    return {
      id: single ? 'facade' : `facade-${g.parts[0]}`,
      label: single ? `${name} (хаалга) × ${n}` : `${name} (${g.parts.map((p) => part[p]).join(', ')}) × ${n}`,
      amount: n * pick(P.boards[g.board].price),
      sheets: n,
    }
  })
}

function boardItems(q, cfg, P, pick, fronts) {
  const facades = facadeItems(fronts ?? [{ part: 'lower', board: cfg.facade, color: cfg.facadeColor, area: q.front }], P, pick)
  const facadeSheets = facades.reduce((s, f) => s + f.sheets, 0)
  const boxSheets = sheetsFor(q.carcass, P.box.sheet, P.carcassWaste)
  const backSheets = sheetsFor(q.back, P.back.sheet)
  const decor = q.decor ?? 0
  const cutSheets = facadeSheets + boxSheets + decor
  return {
    cutSheets,
    items: [
      ...facades.map(({ sheets, ...item }) => item), // eslint-disable-line no-unused-vars
      ...(decor ? [{ id: 'decor', label: `Хажуу хавтан, цоколь × ${decor}`, amount: decor * pick(P.boards.ru_dsp.price) }] : []),
      { id: 'box', label: `Корпусын хавтан × ${boxSheets}`, amount: boxSheets * pick(P.box.price) },
      { id: 'back', label: `Оргалит (ар тал) × ${backSheets}`, amount: backSheets * pick(P.back.price) },
    ],
  }
}

function hardwareItem(q, cfg, P) {
  const i = cfg.hardware === 'premium' ? 1 : 0
  const H = P.hardware
  return {
    id: 'hardware',
    label: 'Эд анги (нугас, бариул, хөл, зам)',
    amount: q.hingedDoors * H.perDoor[i] + q.drawers * H.perDrawer[i] + q.slidingDoors * H.perSlidingDoor[i],
  }
}

function kitchenItems(cfg, P, pick) {
  const layout = kitchenLayout(cfg)
  const k = kitchenQuantities(layout)
  const q = { front: k.lowerFront, carcass: k.carcass, back: k.back, decor: P.decorSheets + (cfg.island ? 1 : 0) }
  const boards = boardItems(q, cfg, P, pick, [
    { part: 'lower', board: cfg.facade, color: cfg.facadeColor, area: k.lowerFront },
    { part: 'upper', board: cfg.upperFacade ?? cfg.facade, color: cfg.upperColor, area: k.upperFront },
  ])
  const assemblyM = (wallsCm(cfg) / 100 - (cfg.fridge ? SPECIAL : 0)) + (layout.island ? layout.island.len : 0)
  return {
    labour: [
      { id: 'cut', label: `Зүсвэр, ирмэг наалт (${boards.cutSheets} хавтан)`, amount: boards.cutSheets * P.cutPerSheet },
      { id: 'install', label: 'Угсралт', amount: cfg.install ? assemblyM * P.kitchenAssemblyPerM : 0 },
    ],
    items: [
      ...boards.items,
      hardwareItem({ hingedDoors: k.doors, drawers: k.drawers, slidingDoors: 0 }, cfg, P),
      { id: 'countertop', label: 'Тавцан', amount: k.countertop * pick(P.countertopPerM[cfg.countertop]) },
      { id: 'backsplash', label: 'Хормогч', amount: k.cabLen * pick(P.backsplashPerM[cfg.backsplash]) },
      {
        id: 'extras',
        label: 'Угаалтуур, нэмэлт',
        amount: Object.entries(cfg.extras).reduce((s, [id, on]) => s + (on ? pick(P.kitchenExtras[id] ?? [0, 0]) : 0), 0),
      },
    ],
  }
}

function cabinetItems(type, cfg, P, pick) {
  const q = type === 'tv' ? tvQuantities(cfg) : closetQuantities(cfg, type)
  const boards = boardItems(q, cfg, P, pick)
  return {
    labour: [
      { id: 'cut', label: `Зүсвэр, ирмэг наалт (${boards.cutSheets} хавтан)`, amount: boards.cutSheets * P.cutPerSheet },
      { id: 'install', label: 'Угсралт', amount: cfg.install ? q.assemblyArea * P.cabinetAssemblyPerM2 : 0 },
    ],
    items: [
      ...boards.items,
      hardwareItem(q, cfg, P),
      { id: 'mirror', label: 'Толь', amount: q.mirror * pick(P.mirrorPerM2) },
      { id: 'panel', label: 'Модон рейк хавтан', amount: (q.panel ?? 0) * pick(P.slatPanelPerM2) },
      { id: 'bench', label: 'Суудлын дэр', amount: type === 'hallway' && cfg.bench ? pick(P.bench) : 0 },
      { id: 'led', label: 'LED гэрэл', amount: q.ledLen * pick(P.ledPerM) },
    ],
  }
}

function scenario(type, cfg, P, idx) {
  const pick = (range) => range[idx]
  const r = type === 'kitchen' ? kitchenItems(cfg, P, pick) : cabinetItems(type, cfg, P, pick)
  const delivery = { id: 'delivery', label: 'Хүргэлт', amount: cfg.delivery ? P.delivery : 0 }
  const items = [...r.items, ...r.labour, delivery]
  const labour = r.labour.reduce((s, i) => s + i.amount, 0)
  return { items, total: items.reduce((s, i) => s + i.amount, 0), labour }
}

export function calcPrice(type, cfg, P = PRICES) {
  const lo = scenario(type, cfg, P, 0)
  const hi = scenario(type, cfg, P, 1)
  const items = lo.items
    .map((it, i) => ({ ...it, amount: roundTo((it.amount + hi.items[i].amount) / 2, 10_000) }))
    .filter((i) => i.amount > 0)
  const low = lo.total - lo.labour * P.labourSpread
  const high = hi.total + hi.labour * P.labourSpread
  return {
    items,
    total: roundTo((lo.total + hi.total) / 2, 50_000),
    low: roundTo(low, 100_000),
    high: roundTo(high, 100_000),
  }
}

export function formatMnt(n) {
  if (n >= 1_000_000) {
    const m = n / 1_000_000
    return `${m >= 10 ? m.toFixed(0) : m.toFixed(1).replace(/\.0$/, '')} сая`
  }
  return `${Math.round(n / 1000)} мянга`
}
