import { PRICES } from './prices.js'

const FRIDGE_CM = 60
const roundTo = (n, step) => Math.round(n / step) * step
// Гүн шүүгээ илүү материал ордог: 60 см = 1.0, 40 см ≈ 0.87
const depthFactor = (dCm) => 0.6 + 0.4 * (dCm / 60)

export function wallsCm(cfg) {
  return cfg.A + (cfg.shape !== 'I' ? cfg.B : 0) + (cfg.shape === 'U' ? cfg.C : 0)
}

function kitchenItems(cfg, P) {
  const K = P.kitchen
  const runM = Math.max(0, wallsCm(cfg) - (cfg.fridge ? FRIDGE_CM : 0)) / 100
  const islandM = cfg.island ? cfg.islandLen / 100 : 0
  const hw = P.hardwareFactor[cfg.hardware]
  const perM = K.lowerPerM[cfg.facade]
  const corners = cfg.shape === 'L' ? 1 : cfg.shape === 'U' ? 2 : 0
  return [
    { id: 'lower', label: 'Доод шүүгээ', amount: runM * perM * hw },
    { id: 'upper', label: 'Дээд шүүгээ', amount: runM * perM * K.upperFactor[cfg.uppers] * hw },
    { id: 'corner', label: 'Булангийн модуль', amount: corners * K.cornerEach },
    { id: 'island', label: 'Арал', amount: islandM * perM * K.islandFactor * hw },
    {
      id: 'countertop',
      label: 'Тавцан',
      amount: (runM + islandM * K.islandCountertopFactor) * K.countertopPerM[cfg.countertop],
    },
    { id: 'backsplash', label: 'Хормогч', amount: runM * K.backsplashPerM[cfg.backsplash] },
    {
      id: 'extras',
      label: 'Нэмэлт',
      amount: Object.entries(cfg.extras).reduce((s, [k, on]) => s + (on ? (K.extras[k] ?? 0) : 0), 0),
    },
  ]
}

function closetItems(cfg, P, label) {
  const C = P.cabinet
  const area = (cfg.W * cfg.H) / 10_000
  const hw = P.hardwareFactor[cfg.hardware]
  const hasMirror = cfg.mirror && cfg.doors !== 'open'
  return [
    { id: 'body', label, amount: area * C.perM2[cfg.facade] * C.doorFactor[cfg.doors] * depthFactor(cfg.D) * hw },
    { id: 'mirror', label: 'Толь', amount: hasMirror ? area * 0.5 * C.mirrorPerM2 : 0 },
    { id: 'drawers', label: `Шургуулга × ${cfg.drawers}`, amount: cfg.drawers * C.drawerEach },
    { id: 'bench', label: 'Суудал', amount: cfg.bench ? C.benchEach : 0 },
    { id: 'led', label: 'LED гэрэл', amount: cfg.led ? (cfg.W / 100) * C.ledPerM : 0 },
  ]
}

// ТВ хана: доод тавиур (45 см өндөр) + бүтэн хананд хоёр цамхаг (45 см) ба дээд гүүр (40 см)
export function tvParts(cfg) {
  const W = cfg.W / 100
  const H = cfg.H / 100
  const full = cfg.layout === 'full'
  return {
    lowboard: W * 0.45,
    towers: full ? 2 * 0.45 * H : 0,
    bridge: full ? Math.max(0, W - 0.9) * 0.4 : 0,
    panel: cfg.panel ? Math.max(0, W - (full ? 0.9 : 0)) * (full ? H - 0.4 : Math.min(H, 2.4)) : 0,
  }
}

function tvItems(cfg, P) {
  const C = P.cabinet
  const hw = P.hardwareFactor[cfg.hardware]
  const p = tvParts(cfg)
  const per = C.perM2[cfg.facade] * depthFactor(40) * hw
  return [
    { id: 'lowboard', label: 'Доод тавиур', amount: p.lowboard * per },
    { id: 'towers', label: 'Хажуугийн шүүгээ', amount: (p.towers + p.bridge) * per },
    { id: 'panel', label: 'Модон рейк хавтан', amount: p.panel * C.slatPanelPerM2 },
    { id: 'drawers', label: `Шургуулга × ${cfg.drawers}`, amount: cfg.drawers * C.drawerEach },
    { id: 'led', label: 'LED гэрэл', amount: cfg.led ? (cfg.W / 100) * C.ledPerM : 0 },
  ]
}

export function calcPrice(type, cfg, P = PRICES) {
  const items =
    type === 'kitchen'
      ? kitchenItems(cfg, P)
      : type === 'tv'
        ? tvItems(cfg, P)
        : closetItems(cfg, P, type === 'hallway' ? 'Коридорын шүүгээ' : 'Шкаф')

  const subtotal = items.reduce((s, i) => s + i.amount, 0)
  items.push({ id: 'install', label: 'Угсралт', amount: cfg.install ? subtotal * P.installRate : 0 })
  items.push({ id: 'delivery', label: 'Хүргэлт', amount: cfg.delivery ? P.delivery : 0 })

  const total = items.reduce((s, i) => s + i.amount, 0)
  return {
    items: items.filter((i) => i.amount > 0).map((i) => ({ ...i, amount: roundTo(i.amount, 10_000) })),
    total: roundTo(total, 50_000),
    low: roundTo(total * (1 - P.spread), 100_000),
    high: roundTo(total * (1 + P.spread), 100_000),
  }
}

export function formatMnt(n) {
  if (n >= 1_000_000) {
    const m = n / 1_000_000
    return `${m >= 10 ? m.toFixed(0) : m.toFixed(1).replace(/\.0$/, '')} сая`
  }
  return `${Math.round(n / 1000)} мянга`
}
