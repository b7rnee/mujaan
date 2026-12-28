import { describe, it, expect } from 'vitest'
import { calcPrice, formatMnt, wallsCm, tvParts } from './pricing.js'
import { DEFAULTS, TYPES } from './options.js'

const P = {
  kitchen: {
    lowerPerM: { ldsp: 1_000_000 },
    upperFactor: { none: 0, standard: 0.5 },
    countertopPerM: { ldsp: 100_000 },
    backsplashPerM: { none: 0 },
    cornerEach: 200_000,
    islandFactor: 1.5,
    islandCountertopFactor: 2,
    extras: { sink: 300_000 },
  },
  cabinet: {
    perM2: { ldsp: 400_000 },
    doorFactor: { hinged: 1, sliding: 1.5, open: 0.5 },
    mirrorPerM2: 200_000,
    drawerEach: 100_000,
    ledPerM: 100_000,
    benchEach: 300_000,
    slatPanelPerM2: 200_000,
  },
  hardwareFactor: { basic: 1 },
  installRate: 0.1,
  delivery: 100_000,
  spread: 0.1,
}
const round50k = (n) => Math.round(n / 50_000) * 50_000
const off = { install: false, delivery: false, hardware: 'basic', facade: 'ldsp' }

describe('kitchen', () => {
  const k = {
    ...off, shape: 'I', A: 300, B: 200, C: 200, island: false, islandLen: 100,
    uppers: 'none', countertop: 'ldsp', backsplash: 'none', fridge: false, extras: { sink: false },
  }
  it('straight 3m = 3m cabinets + 3m countertop', () => {
    expect(calcPrice('kitchen', k, P).total).toBe(3_300_000)
  })
  it('L shape adds wall B and one corner', () => {
    expect(calcPrice('kitchen', { ...k, shape: 'L' }, P).total).toBe(5 * 1_100_000 + 200_000)
  })
  it('fridge removes 60cm of cabinets', () => {
    expect(calcPrice('kitchen', { ...k, fridge: true }, P).total).toBe(round50k(2.4 * 1_100_000))
  })
  it('uppers, island, extras, install and delivery add up', () => {
    const r = calcPrice(
      'kitchen',
      { ...k, uppers: 'standard', island: true, extras: { sink: true }, install: true, delivery: true },
      P,
    )
    // lower 3.0 + upper 1.5 + island 1.5 + counter (3 + 1*2)*0.1 + sink 0.3 = 6.8M; +10%; +0.1M
    expect(r.total).toBe(round50k(6_800_000 * 1.1 + 100_000))
    expect(r.low).toBeLessThan(r.total)
    expect(r.high).toBeGreaterThan(r.total)
  })
})

describe('wardrobe / hallway', () => {
  const w = { ...off, W: 200, H: 250, D: 60, doors: 'hinged', mirror: false, drawers: 0, led: false }
  it('price = front area × m² price', () => {
    expect(calcPrice('wardrobe', w, P).total).toBe(5 * 400_000)
  })
  it('sliding doors multiply, mirror covers half the front', () => {
    expect(calcPrice('wardrobe', { ...w, doors: 'sliding', mirror: true }, P).total).toBe(
      5 * 400_000 * 1.5 + 2.5 * 200_000,
    )
  })
  it('open shelving ignores mirror', () => {
    expect(calcPrice('wardrobe', { ...w, doors: 'open', mirror: true }, P).total).toBe(5 * 400_000 * 0.5)
  })
  it('shallower closet is cheaper', () => {
    expect(calcPrice('hallway', { ...w, D: 40 }, P).total).toBeLessThan(calcPrice('hallway', w, P).total)
  })
  it('drawers, bench and LED add', () => {
    const r = calcPrice('hallway', { ...w, drawers: 2, bench: true, led: true }, P)
    expect(r.total).toBe(2_000_000 + 200_000 + 300_000 + 200_000)
  })
})

describe('tv wall', () => {
  it('low layout has only the lowboard', () => {
    expect(tvParts({ W: 200, H: 260, layout: 'low', panel: false })).toEqual({
      lowboard: 0.9, towers: 0, bridge: 0, panel: 0,
    })
  })
  it('full layout adds towers and bridge', () => {
    const p = tvParts({ W: 300, H: 250, layout: 'full', panel: true })
    expect(p.towers).toBeCloseTo(2.25)
    expect(p.bridge).toBeCloseTo(0.84)
    expect(p.panel).toBeCloseTo(2.1 * 2.1)
  })
})

describe('defaults', () => {
  it.each(TYPES.map((t) => t.id))('%s default prices to a finite amount', (type) => {
    const r = calcPrice(type, DEFAULTS[type])
    expect(Number.isFinite(r.total)).toBe(true)
    expect(r.total).toBeGreaterThan(500_000)
  })
})

describe('helpers', () => {
  it('wallsCm counts only walls the shape uses', () => {
    expect(wallsCm({ shape: 'U', A: 300, B: 200, C: 200 })).toBe(700)
    expect(wallsCm({ shape: 'I', A: 300, B: 200, C: 200 })).toBe(300)
  })
  it('formats millions and thousands', () => {
    expect(formatMnt(7_200_000)).toBe('7.2 сая')
    expect(formatMnt(12_400_000)).toBe('12 сая')
    expect(formatMnt(3_000_000)).toBe('3 сая')
    expect(formatMnt(450_000)).toBe('450 мянга')
  })
})
