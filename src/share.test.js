import { describe, it, expect } from 'vitest'
import { encodeCfg, decodeCfg, shareUrl, appHash, shareMeta } from './share.js'
import { DEFAULTS } from './options.js'

describe('share links', () => {
  it('round-trips a config, even when base64 «+» became a space in a URL', () => {
    const cfg = { ...DEFAULTS.kitchen, A: 255, note: 'ДСП ~~~>>>???' }
    const enc = encodeCfg(cfg)
    expect(decodeCfg(enc)).toEqual(cfg)
    expect(decodeCfg(enc.replace(/\+/g, ' '))).toEqual(cfg)
  })
  it('share URL is the short /s/<code>; app hash keeps the old #t=&c= form', () => {
    const cfg = DEFAULTS.kitchen
    const url = new URL(shareUrl('https://mujaan.hoola.mn', 'kitchen', cfg))
    expect(url.pathname).toMatch(/^\/s\/1k[A-Za-z0-9_-]+$/)
    expect(url.href.length).toBeLessThan(60)
    expect(appHash('kitchen', cfg)).toBe(`t=kitchen&c=${encodeCfg(cfg)}`)
  })
  it('falls back to the long /s?t=&c= link when the config cannot be shortened', () => {
    const cfg = { ...DEFAULTS.kitchen, facadeColor: 'unicorn' }
    const url = new URL(shareUrl('https://mujaan.hoola.mn', 'kitchen', cfg))
    expect(url.pathname).toBe('/s')
    expect(decodeCfg(url.searchParams.get('c'))).toEqual(cfg)
  })
  it('meta: title has type and price range, unknown type falls back to kitchen', () => {
    const m = shareMeta('kitchen', DEFAULTS.kitchen)
    expect(m.title).toMatch(/^Гал тогоо: .+ – .+ ₮$/)
    expect(m.lines.length).toBeGreaterThan(0)
    expect(shareMeta('nope', null).type).toBe('kitchen')
  })
})
