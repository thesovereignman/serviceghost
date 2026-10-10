import { describe, expect, it } from 'vitest'
import {
  FIRST_TOUCH_COOKIE,
  FIRST_TOUCH_MAX_AGE_DAYS,
  extractFirstTouchFromSearch,
  keepFirstTouch,
  parseFirstTouch,
  serializeFirstTouch,
} from '../first-touch'

describe('first-touch cookie helpers', () => {
  it('extracts utm, gclid, and fbclid from a query string', () => {
    const ft = extractFirstTouchFromSearch(
      '?utm_source=ig&utm_medium=social&fbclid=xyz&gclid=&other=1',
      { landing_path: '/', referrer: 'https://instagram.com/', now: '2026-10-08T00:00:00.000Z' }
    )
    expect(ft).toMatchObject({
      utm_source: 'ig',
      utm_medium: 'social',
      fbclid: 'xyz',
      landing_path: '/',
      referrer: 'https://instagram.com/',
    })
    expect(ft).not.toHaveProperty('gclid')
  })

  it('keeps the first touch and ignores later campaigns', () => {
    const first = extractFirstTouchFromSearch('?utm_source=ig', { now: '2026-10-01T00:00:00.000Z' })
    const later = extractFirstTouchFromSearch('?utm_source=google&gclid=1', {
      now: '2026-10-08T00:00:00.000Z',
    })
    expect(keepFirstTouch(first, later)?.utm_source).toBe('ig')
    expect(keepFirstTouch(null, later)?.gclid).toBe('1')
  })

  it('uses a 90-day first-party cookie name', () => {
    expect(FIRST_TOUCH_COOKIE).toBe('sg_ft')
    expect(FIRST_TOUCH_MAX_AGE_DAYS).toBe(90)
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
})
