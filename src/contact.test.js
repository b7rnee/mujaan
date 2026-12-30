import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CONTACT } from './contact.js'

describe('CONTACT', () => {
  it('утас олон улсын tel: холбоостой', () => {
    expect(CONTACT.phone).toBe('9504 1705')
    expect(CONTACT.tel).toBe('tel:+97695041705')
  })

  it('материал борлуулагч, цехүүд office@nachin.mn руу имэйл бичнэ', () => {
    expect(CONTACT.email).toBe('office@nachin.mn')
    expect(CONTACT.partnerMail.startsWith('mailto:office@nachin.mn?subject=')).toBe(true)
  })

  it('цехийн танилцуулга PDF сайтаас татагдахгүй', () => {
    expect(CONTACT.pitchPdf).toBeUndefined()
    expect(existsSync(new URL('../public/mujaan-hamtyn-ajillagaa.pdf', import.meta.url))).toBe(false)
  })
})
