import { describe, expect, it } from 'vitest'
import {
  FIRST_TOUCH_COOKIE,
  FIRST_TOUCH_MAX_AGE_DAYS,
  extractFirstTouchFromSearch,
  firstTouchEventProps,
  keepFirstTouch,
  parseClientReferenceId,
  parseFirstTouch,
  serializeFirstTouch,
} from '../first-touch'

describe('first-touch cookie helpers', () => {
  it('extracts utm, gclid, and fbclid from a query string', () => {
    const ft = extractFirstTouchFromSearch(
      '?utm_source=ig&utm_medium=social&fbclid=IwARabc123456789.opaque_token&gclid=&other=1',
      { landing_path: '/', referrer: 'https://instagram.com/', now: '2026-10-08T00:00:00.000Z' }
    )
    expect(ft).toMatchObject({
      utm_source: 'ig',
      utm_medium: 'social',
      fbclid: 'IwARabc123456789.opaque_token',
      landing_path: '/',
      referrer: 'https://instagram.com',
    })
    expect(ft).not.toHaveProperty('gclid')
  })

  it('keeps the first touch and ignores later campaigns', () => {
    const first = extractFirstTouchFromSearch('?utm_source=ig', { now: '2026-10-01T00:00:00.000Z' })
    const later = extractFirstTouchFromSearch('?utm_source=google&gclid=EAIaIQobChMI12345678901234567AB', {
      now: '2026-10-08T00:00:00.000Z',
    })
    expect(keepFirstTouch(first, later)?.utm_source).toBe('ig')
    expect(keepFirstTouch(null, later)?.gclid).toBe('EAIaIQobChMI12345678901234567AB')
  })

  it('preserves numeric Meta tags through form serialization with explicit first-touch names', () => {
    const ft = extractFirstTouchFromSearch(
      '?utm_source=meta&utm_medium=paid_social&utm_campaign=120235678901234567&adset_id=120235678901234568&ad_id=120235678901234569',
      { landing_path: '/assessment/start', referrer: 'https://m.facebook.com/path' },
    )
    expect(firstTouchEventProps(parseFirstTouch(serializeFirstTouch(ft!)))).toMatchObject({
      first_touch_utm_source: 'meta',
      first_touch_utm_medium: 'paid_social',
      first_touch_utm_campaign: '120235678901234567',
      first_touch_adset_id: '120235678901234568',
      first_touch_ad_id: '120235678901234569',
      first_touch_landing_path: '/assessment',
      first_touch_referring_domain: 'm.facebook.com',
    })
  })

  it('attributes an untagged search visit to the referrer domain without sharing the query', () => {
    const props = firstTouchEventProps(extractFirstTouchFromSearch('', {
      landing_path: '/resources', referrer: 'https://www.google.com/search?q=private',
    }))
    expect(props).toEqual({ first_touch_referring_domain: 'www.google.com', first_touch_landing_path: '/resources' })
  })

  it('uses a 90-day first-party cookie name', () => {
    expect(FIRST_TOUCH_COOKIE).toBe('sg_ft')
    expect(FIRST_TOUCH_MAX_AGE_DAYS).toBe(90)
  })

  it('drops booking prefill and report identifiers from attribution URLs', () => {
    const ft = extractFirstTouchFromSearch('?utm_source=meta&email=owner%40example.com', {
      landing_path: '/book?email=owner%40example.com',
      referrer: 'https://example.com/scorecard/private-id?phone=5551231234',
    })
    expect(ft?.landing_path).toBe('/book')
    expect(ft?.referrer).toBe('https://example.com')
    expect(JSON.stringify(ft)).not.toContain('owner%40example.com')
    expect(JSON.stringify(ft)).not.toContain('5551231234')
  })

  it('does not store personal data masquerading as a campaign value', () => {
    const ft = extractFirstTouchFromSearch(
      '?utm_source=meta&utm_content=owner%40example.com&utm_term=5551234567',
      { landing_path: '/assessment' }
    )
    expect(ft?.utm_source).toBe('meta')
    expect(ft).not.toHaveProperty('utm_content')
    expect(ft).not.toHaveProperty('utm_term')
  })

  it('round-trips through serialize / parse', () => {
    const original = {
      utm_source: 'setter',
      utm_medium: 'sms',
      utm_campaign: 'bay-area',
      landing_path: '/assessment',
    }
    expect(parseFirstTouch(serializeFirstTouch(original))).toMatchObject(original)
  })

  it('keeps a UUID referral reference without accepting personal data', () => {
    const id = '00000000-0000-4000-8000-000000000002'
    const touch = extractFirstTouchFromSearch(`?utm_source=jasonrashidnia.com&client_reference_id=${id}`)
    expect(parseFirstTouch(serializeFirstTouch(touch!))).toMatchObject({
      utm_source: 'jasonrashidnia.com',
      client_reference_id: id,
    })
    expect(firstTouchEventProps(touch).first_touch_client_reference_id).toBe(id)
    expect(parseClientReferenceId('owner@example.com')).toBeUndefined()
    expect(extractFirstTouchFromSearch('?client_reference_id=owner%40example.com')).toBeNull()
  })
})
