import { describe, expect, it } from 'vitest'
import { isUsE164, normalizeUsPhone } from '../phone'

describe('normalizeUsPhone', () => {
  it('normalizes 10-digit and formatted US numbers to E.164', () => {
    expect(normalizeUsPhone('5125550148')).toBe('+15125550148')
    expect(normalizeUsPhone('(512) 555-0148')).toBe('+15125550148')
    expect(normalizeUsPhone('512-555-0148')).toBe('+15125550148')
    expect(normalizeUsPhone('+1 512 555 0148')).toBe('+15125550148')
    expect(normalizeUsPhone('1 (512) 555-0148')).toBe('+15125550148')
  })

  it('rejects incomplete or non-US numbers', () => {
    expect(normalizeUsPhone('555-0148')).toBeNull()
    expect(normalizeUsPhone('0125550148')).toBeNull()
    expect(normalizeUsPhone('+44 20 7946 0958')).toBeNull()
    expect(normalizeUsPhone('')).toBeNull()
  })

  it('isUsE164 matches the normalized form', () => {
    expect(isUsE164('+15125550148')).toBe(true)
    expect(isUsE164('5125550148')).toBe(false)
  })
})
