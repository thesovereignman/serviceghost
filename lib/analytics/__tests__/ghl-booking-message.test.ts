import { describe, expect, it } from 'vitest'
import {
  extractGhlCalendarId,
  isGhlBookingCompleteMessage,
  isGhlBookingOrigin,
} from '../ghl-booking-message'

describe('isGhlBookingOrigin', () => {
  it('accepts LeadConnector / GHL / msgsndr hosts', () => {
    expect(isGhlBookingOrigin('https://api.leadconnectorhq.com')).toBe(true)
    expect(isGhlBookingOrigin('https://link.msgsndr.com')).toBe(true)
    expect(isGhlBookingOrigin('https://app.gohighlevel.com')).toBe(true)
  })

  it('rejects unrelated origins', () => {
    expect(isGhlBookingOrigin('https://serviceghost.ai')).toBe(false)
    expect(isGhlBookingOrigin('https://evil.example')).toBe(false)
    expect(isGhlBookingOrigin('not-a-url')).toBe(false)
  })
})

describe('isGhlBookingCompleteMessage', () => {
  it('matches the documented msgsndr array payload', () => {
    expect(
      isGhlBookingCompleteMessage(['msgsndr-booking-complete', { calendarId: 'eoNaOAb4piFQtpRhoXsi' }])
    ).toBe(true)
  })

  it('ignores iframe resize noise', () => {
    expect(isGhlBookingCompleteMessage(['iframe-resized', { height: 640 }])).toBe(false)
    expect(isGhlBookingCompleteMessage({ type: 'height', height: 800 })).toBe(false)
    expect(isGhlBookingCompleteMessage('[iFrameSizer]')).toBe(false)
  })
})

describe('extractGhlCalendarId', () => {
  it('reads calendarId from the second array slot', () => {
    expect(
      extractGhlCalendarId(['msgsndr-booking-complete', { calendarId: 'eoNaOAb4piFQtpRhoXsi' }])
    ).toBe('eoNaOAb4piFQtpRhoXsi')
  })
})
