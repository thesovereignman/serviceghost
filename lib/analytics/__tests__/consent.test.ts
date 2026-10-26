import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  browserOptionalTrackingConsent,
  readOptionalTrackingConsent,
  setOptionalTrackingConsent,
} from '../consent'

afterEach(() => vi.unstubAllGlobals())

describe('optional tracking preference', () => {
  it('reads a cookie after a semicolon and space', () => {
    expect(readOptionalTrackingConsent('session=abc; sg_optional_tracking=granted')).toBe('granted')
    expect(readOptionalTrackingConsent('session=abc; sg_optional_tracking=denied')).toBe('denied')
    expect(readOptionalTrackingConsent('session=abc; sg_optional_tracking=anything')).toBeNull()
    expect(readOptionalTrackingConsent('session=abc')).toBeNull()
  })

  it('keeps browser collection off for no choice and Global Privacy Control', () => {
    vi.stubGlobal('document', { cookie: 'session=abc' })
    vi.stubGlobal('navigator', { globalPrivacyControl: false })
    expect(browserOptionalTrackingConsent()).toBeNull()
    vi.stubGlobal('document', { cookie: 'session=abc; sg_optional_tracking=granted' })
    expect(browserOptionalTrackingConsent()).toBe('granted')
    vi.stubGlobal('navigator', { globalPrivacyControl: true })
    expect(browserOptionalTrackingConsent()).toBe('denied')
  })

  it('does not override Global Privacy Control with an allow click', () => {
    const doc = { cookie: 'sg_optional_tracking=denied' }
    vi.stubGlobal('document', doc)
    vi.stubGlobal('navigator', { globalPrivacyControl: true })
    setOptionalTrackingConsent('granted')
    expect(doc.cookie).toBe('sg_optional_tracking=denied')
  })
})
