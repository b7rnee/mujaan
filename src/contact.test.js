import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CONTACT } from './contact.js'

describe('CONTACT', () => {
  it('утас олон улсын tel: холбоостой', () => {
    expect(CONTACT.phone).toBe('9504 1705')
    expect(CONTACT.tel).toBe('tel:+97695041705')
  })

  it('танилцуулга PDF public/ дотор байна', () => {
    expect(CONTACT.pitchPdf).toBe('/mujaan-hamtyn-ajillagaa.pdf')
    expect(existsSync('public' + CONTACT.pitchPdf)).toBe(true)
  })
})
