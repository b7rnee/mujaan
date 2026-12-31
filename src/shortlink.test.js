import { describe, it, expect } from 'vitest'
import { shortCode, fromShortCode, TABLES } from './shortlink.js'
import { DEFAULTS, COLORS, COUNTER_COLORS, BACKSPLASHES, backsplashColors, SHAPES, UPPERS, BOARDS, COUNTERTOPS, DOORS, TV_LAYOUTS, KITCHEN_EXTRAS } from './options.js'
import { SHOWCASE, showcaseCfg } from './showcase.js'

describe('short share codes', () => {
  it.each(Object.keys(DEFAULTS))('%s defaults round-trip in under 30 characters', (type) => {
    const code = shortCode(type, DEFAULTS[type])
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(code.length).toBeLessThan(30)
    expect(fromShortCode(code)).toEqual({ type, cfg: DEFAULTS[type] })
  })
  it('home examples round-trip', () => {
    for (const p of SHOWCASE) {
      const cfg = showcaseCfg(p)
      expect(fromShortCode(shortCode('kitchen', cfg))).toEqual({ type: 'kitchen', cfg })
    }
  })
  it('a value outside the tables gives no short code (falls back to the long link)', () => {
    expect(shortCode('kitchen', { ...DEFAULTS.kitchen, facadeColor: 'unicorn' })).toBeNull()
    expect(shortCode('kitchen', { ...DEFAULTS.kitchen, A: 99999 })).toBeNull()
  })
  it('garbage codes decode to null', () => {
    expect(fromShortCode('')).toBeNull()
    expect(fromShortCode('9kAAA')).toBeNull()
    expect(fromShortCode('1k!!')).toBeNull()
  })
  it('every option the site offers is in the frozen tables (append new ones at the end)', () => {
    const colorIds = [...Object.keys(COLORS), ...COUNTER_COLORS.map((c) => c.id), ...BACKSPLASHES.flatMap((b) => backsplashColors(b.id).map((c) => c.id))]
    for (const id of colorIds) expect(TABLES.colors, id).toContain(id)
    for (const [name, list] of Object.entries({ SHAPES, UPPERS, BOARDS, COUNTERTOPS, DOORS, TV_LAYOUTS, BACKSPLASHES }))
      for (const o of list) expect(TABLES[name], `${name}:${o.id}`).toContain(o.id)
    for (const e of KITCHEN_EXTRAS) expect(TABLES.kitchenFlags, e.id).toContain(`extras.${e.id}`)
  })
})
