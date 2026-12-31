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
  it('share URL is /s with url-encoded query; app hash keeps the old #t=&c= form', () => {
    const cfg = DEFAULTS.kitchen
    const url = new URL(shareUrl('https://mujaan.hoola.mn', 'kitchen', cfg))
    expect(url.pathname).toBe('/s')
    expect(url.searchParams.get('t')).toBe('kitchen')
    expect(decodeCfg(url.searchParams.get('c'))).toEqual(cfg)
    expect(appHash('kitchen', cfg)).toBe(`t=kitchen&c=${encodeCfg(cfg)}`)
  })
  it('meta: title has type and price range, unknown type falls back to kitchen', () => {
    const m = shareMeta('kitchen', DEFAULTS.kitchen)
    expect(m.title).toMatch(/^Гал тогоо: .+ – .+ ₮$/)
    expect(m.lines.length).toBeGreaterThan(0)
    expect(shareMeta('nope', null).type).toBe('kitchen')
  })
})
