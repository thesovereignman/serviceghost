import { describe, it, expect } from 'vitest'
import { compareNap, formatPhone, normalizeAddress, normalizeName, normalizePhone } from '../nap'

describe('compareNap', () => {
  it('finds only the phone mismatch between the APT website and its Google listing', () => {
    const result = compareNap([
      { source: 'website', name: 'Advanced Prop Tech, LLC', address: '8215 Roswell Road, Suite 935, Atlanta, GA 30350', phone: '(470) 470-6964' },
      { source: 'Google listing', name: 'Advanced Prop Tech', address: '8215 Roswell Rd, Atlanta, GA 30350', phone: '+1770-674-0700' },
    ])
    expect(result.compared).toEqual(['name', 'address', 'phone'])
    expect(result.mismatches).toBe(1)
    expect(result.differences).toEqual([{
      field: 'phone',
      values: [
        { source: 'website', value: '(470) 470-6964' },
        { source: 'Google listing', value: '+1770-674-0700' },
      ],
    }])
  })

  it('only compares fields that at least two sources list', () => {
    const result = compareNap([
      { source: 'website', name: 'Acme', address: null, phone: '404-555-0100' },
      { source: 'Google listing', name: 'Acme Inc.', address: '1 Main St, Atlanta, GA 30301', phone: null },
    ])
    expect(result.compared).toEqual(['name'])
    expect(result.mismatches).toBe(0)
  })
})

describe('normalizers', () => {
  it('normalizes phones to 10 digits', () => {
    expect(normalizePhone('+1770-674-0700')).toBe('7706740700')
    expect(formatPhone('+1770-674-0700')).toBe('(770) 674-0700')
  })

  it('drops company suffixes from names', () => {
    expect(normalizeName('Advanced Prop Tech, LLC')).toBe(normalizeName('Advanced Prop Tech'))
  })

  it('abbreviates street words and ignores the suite', () => {
    expect(normalizeAddress('8215 Roswell Road, Suite 935, Atlanta, GA 30350')).toBe('8215 roswell rd 30350')
    expect(normalizeAddress('8215 Roswell Rd, Atlanta, GA 30350')).toBe('8215 roswell rd 30350')
  })
})
