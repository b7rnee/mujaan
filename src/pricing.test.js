import { describe, it, expect } from 'vitest'
import { calcPrice, formatMnt, wallsCm, sheetsFor } from './pricing.js'
import { kitchenLayout, kitchenQuantities } from './layout/kitchen.js'
import { DEFAULTS, TYPES, BOARDS, KITCHEN_EXTRAS } from './options.js'
import { PRICES } from './prices.js'

// Эзэмшигчийн бодит гал тогоо: Г хэлбэр 190×150, тааз 270 см, Евро хавтан → 5.5 сая төлсөн
// (290k×2 Евро, 160k×1 ДСП, 110k×7 box, оргалит 2×75k, зүсвэр 1.2M, угсралт 1.2M, эд анги 700k)
const OWNER_KITCHEN = {
  ...DEFAULTS.kitchen,
  shape: 'L', A: 190, B: 150, H: 270, uppers: 'tall', island: false,
  facade: 'euro', facadeColor: 'white', upperFacade: 'euro', upperColor: 'white',
  countertop: 'ldsp', backsplash: 'none',
  extras: { sink: true },
}

describe('owner kitchen calibration', () => {
  const r = calcPrice('kitchen', OWNER_KITCHEN)
  const get = (id) => r.items.find((i) => i.id === id)

  it('needs 2 Euro facade sheets, 7 box sheets, 2 hardboard', () => {
    expect(get('facade').label).toContain('× 2')
    expect(get('box').label).toContain('× 7')
    expect(get('back').label).toContain('× 2')
  })
  it('cutting ≈ 1.2M and assembly ≈ 1.2M', () => {
    expect(get('cut').amount).toBe(1_200_000)
    expect(get('install').amount).toBeCloseTo(1_190_000, -4)
  })
  it('hardware 400–600k (owner: ~160–190 cm kitchen)', () => {
    expect(get('hardware').amount).toBeGreaterThanOrEqual(400_000)
    expect(get('hardware').amount).toBeLessThanOrEqual(600_000)
  })
  it('real price 5.5M falls inside the shown range', () => {
    expect(r.low).toBeLessThanOrEqual(5_500_000)
    expect(r.high).toBeGreaterThanOrEqual(5_500_000)
  })
})

describe('mixed boards (lower ДСП + upper МДФ матт)', () => {
  const mixed = { ...OWNER_KITCHEN, facade: 'ru_dsp', facadeColor: 'white', upperFacade: 'hansol', upperColor: 'whiteMatt' }
  it('prices each board separately', () => {
    const items = calcPrice('kitchen', mixed).items
    expect(items.find((i) => i.id === 'facade-lower').label).toContain('ДСП (доод)')
    expect(items.find((i) => i.id === 'facade-upper').label).toContain('МДФ матт (дээд)')
  })
  it('no upper board when there are no upper cabinets', () => {
    const items = calcPrice('kitchen', { ...mixed, uppers: 'none' }).items
    expect(items.some((i) => i.id === 'facade-upper')).toBe(false)
  })
  it('same board and colour stays one group', () => {
    const items = calcPrice('kitchen', { ...OWNER_KITCHEN, upperFacade: 'euro' }).items
    expect(items.some((i) => i.id === 'facade')).toBe(true)
  })
})

describe('kitchen layout', () => {
  it('sink and oven are 60cm, doors about 40cm', () => {
    const l = kitchenLayout({ ...DEFAULTS.kitchen, shape: 'I', A: 300 })
    const a = l.runs[0]
    expect(a.lower.find((m) => m.type === 'sink').w).toBe(0.6)
    expect(a.lower.find((m) => m.type === 'oven').w).toBe(0.6)
    for (const m of a.lower.filter((m) => m.type === 'door' || m.type === 'drawers')) {
      expect(m.w).toBeGreaterThan(0.3)
      expect(m.w).toBeLessThan(0.5)
    }
  })
  it('modules fill the wall exactly', () => {
    const l = kitchenLayout({ ...DEFAULTS.kitchen, shape: 'I', A: 250 })
    expect(l.runs[0].cabLen).toBeCloseTo(2.5)
  })
  it('oven moves to wall B when wall A is too short', () => {
    const l = kitchenLayout({ ...DEFAULTS.kitchen, shape: 'L', A: 150, B: 200 })
    expect(l.runs[0].lower.some((m) => m.type === 'oven')).toBe(false)
    expect(l.runs[1].lower.some((m) => m.type === 'oven')).toBe(true)
  })
  it('tall uppers reach the ceiling', () => {
    const l = kitchenLayout({ ...DEFAULTS.kitchen, uppers: 'tall', H: 280 })
    expect(l.upperH).toBeCloseTo(1.3)
  })
  it('two-tone kitchen needs facade sheets per colour', () => {
    const same = calcPrice('kitchen', OWNER_KITCHEN)
    const two = calcPrice('kitchen', { ...OWNER_KITCHEN, upperColor: 'walnut' })
    expect(two.total).toBeGreaterThanOrEqual(same.total)
  })
  it('more expensive board = higher price', () => {
    const totals = BOARDS.map((b) => calcPrice('kitchen', { ...OWNER_KITCHEN, facade: b.id, upperFacade: b.id }).total)
    expect(totals[0]).toBeLessThan(totals[2])
  })
  it('quantities are positive', () => {
    const q = kitchenQuantities(kitchenLayout(DEFAULTS.kitchen))
    expect(q.carcass).toBeGreaterThan(0)
    expect(q.doors).toBeGreaterThan(0)
  })
})

describe('owner target range', () => {
  it('190×160 ДСП kitchen lands in 4.5–6M', () => {
    const r = calcPrice('kitchen', { ...DEFAULTS.kitchen, A: 190, B: 160 })
    expect(r.low).toBeGreaterThanOrEqual(4_500_000)
    expect(r.high).toBeLessThanOrEqual(6_000_000)
  })
})

describe('closets', () => {
  it('sliding doors cost more than hinged', () => {
    const w = DEFAULTS.wardrobe
    expect(calcPrice('wardrobe', { ...w, doors: 'sliding' }).total).toBeGreaterThan(
      calcPrice('wardrobe', { ...w, doors: 'hinged', mirror: false }).total,
    )
  })
  it('wider wardrobe costs more', () => {
    const w = DEFAULTS.wardrobe
    expect(calcPrice('wardrobe', { ...w, W: 300 }).total).toBeGreaterThan(calcPrice('wardrobe', w).total)
  })
  it('tv panel adds cost', () => {
    const t = DEFAULTS.tv
    expect(calcPrice('tv', { ...t, panel: true }).total).toBeGreaterThan(calcPrice('tv', { ...t, panel: false }).total)
  })
})

describe('defaults', () => {
  it.each(TYPES.map((t) => t.id))('%s gives a sane range', (type) => {
    const r = calcPrice(type, DEFAULTS[type])
    expect(Number.isFinite(r.total)).toBe(true)
    expect(r.total).toBeGreaterThan(500_000)
    expect(r.low).toBeLessThan(r.high)
    expect(r.items.every((i) => Number.isFinite(i.amount))).toBe(true)
  })
})

describe('helpers', () => {
  it('sheetsFor rounds up with waste', () => {
    expect(sheetsFor(0, [2800, 1200])).toBe(0)
    expect(sheetsFor(3.36, [2800, 1200])).toBe(1)
    expect(sheetsFor(3.36, [2800, 1200], 1.1)).toBe(2)
  })
  it('wallsCm counts only walls the shape uses', () => {
    expect(wallsCm({ shape: 'U', A: 300, B: 200, C: 200 })).toBe(700)
  })
  it('formats money', () => {
    expect(formatMnt(7_200_000)).toBe('7.2 сая')
    expect(formatMnt(12_400_000)).toBe('12 сая')
    expect(formatMnt(450_000)).toBe('450 мянга')
  })
})

describe('kitchen fittings (тоноглол)', () => {
  const extrasAmount = (extras) => calcPrice('kitchen', { ...DEFAULTS.kitchen, extras }).items.find((i) => i.id === 'extras').amount
  it('pan rack and spice pull-out are offered and priced', () => {
    const ids = KITCHEN_EXTRAS.map((e) => e.id)
    expect(ids).toEqual(expect.arrayContaining(['pans', 'spice']))
    const base = extrasAmount({ ...DEFAULTS.kitchen.extras })
    expect(extrasAmount({ ...DEFAULTS.kitchen.extras, pans: true })).toBeGreaterThan(base)
    expect(extrasAmount({ ...DEFAULTS.kitchen.extras, spice: true })).toBeGreaterThan(base)
  })
  it('lift-up door is not offered (owner removed it)', () => {
    expect(KITCHEN_EXTRAS.map((e) => e.id)).not.toContain('lift')
  })
  it('every offered fitting has a price', () => {
    for (const e of KITCHEN_EXTRAS) expect(PRICES.kitchenExtras[e.id], e.id).toBeDefined()
  })
})
