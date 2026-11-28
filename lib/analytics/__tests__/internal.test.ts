import { afterEach, describe, expect, it } from 'vitest'
import {
  isInternalHost,
  isInternalPath,
  parseHiddenField,
  parseVisitorDistinctId,
  parseVisitorSessionId,
  shouldCaptureAnalytics,
  isSafePublicTrackingUrl,
  isSafeThirdPartyUrl,
  shouldCaptureServerEvents,
} from '../internal'

describe('isInternalPath', () => {
  it('matches ops, dashboard, login, and team (including nested)', () => {
    expect(isInternalPath('/team')).toBe(true)
    expect(isInternalPath('/team/setter')).toBe(true)
    expect(isInternalPath('/dashboard')).toBe(true)
    expect(isInternalPath('/dashboard/prospects')).toBe(true)
    expect(isInternalPath('/login')).toBe(true)
    expect(isInternalPath('/ops')).toBe(true)
    expect(isInternalPath('/ops/triage')).toBe(true)
    expect(isInternalPath('/scorecard/123/v3')).toBe(true)
  })

  it('leaves public marketing routes alone', () => {
    expect(isInternalPath('/')).toBe(false)
    expect(isInternalPath('/book')).toBe(false)
    expect(isInternalPath('/book/confirmed')).toBe(false)
    expect(isInternalPath('/assessment')).toBe(false)
    expect(isInternalPath('/teamwork')).toBe(false)
  })
})

describe('isInternalHost', () => {
  it('treats localhost and Vercel preview hosts as internal', () => {
    expect(isInternalHost('localhost')).toBe(true)
    expect(isInternalHost('localhost:3000')).toBe(true)
    expect(isInternalHost('127.0.0.1')).toBe(true)
    expect(isInternalHost('bowen.localhost')).toBe(true)
    expect(isInternalHost('serviceghost-git-foo-coolcompany.vercel.app')).toBe(true)
  })

  it('keeps production hosts', () => {
    expect(isInternalHost('serviceghost.ai')).toBe(false)
    expect(isInternalHost('www.serviceghost.ai')).toBe(false)
  })
})

describe('shouldCaptureAnalytics', () => {
  it('is off for internal paths or preview hosts', () => {
    expect(shouldCaptureAnalytics('/team/setter', 'serviceghost.ai')).toBe(false)
    expect(shouldCaptureAnalytics('/', 'localhost')).toBe(false)
    expect(shouldCaptureAnalytics('/', 'foo.vercel.app')).toBe(false)
  })

  it('is on for production marketing', () => {
    expect(shouldCaptureAnalytics('/', 'serviceghost.ai')).toBe(true)
    expect(shouldCaptureAnalytics('/book/confirmed', 'serviceghost.ai')).toBe(true)
  })
})

describe('isSafePublicTrackingUrl', () => {
  it('allows ordinary marketing pages and campaign tags', () => {
    expect(isSafePublicTrackingUrl('/', '?utm_source=meta&fbclid=IwARabc123456789.opaque_token', 'serviceghost.ai')).toBe(true)
  })

  it('allows only opaque UUIDs in cross-site referral IDs', () => {
    expect(isSafePublicTrackingUrl('/assessment',
      '?utm_source=jasonrashidnia.com&client_reference_id=00000000-0000-4000-8000-000000000002',
      'serviceghost.ai')).toBe(true)
    expect(isSafePublicTrackingUrl('/assessment',
      '?utm_source=jasonrashidnia.com&client_reference_id=owner%40example.com',
      'serviceghost.ai')).toBe(false)
  })

  it('accepts platform IDs only on explicitly tagged Meta paid links', () => {
    const ids = 'utm_campaign=120235678901234567&adset_id=120235678901234568&ad_id=12023567890123'
    expect(isSafeThirdPartyUrl('/', `?utm_source=meta&utm_medium=paid_social&${ids}`)).toBe(true)
    expect(isSafeThirdPartyUrl('/', `?utm_source=ig&utm_medium=paid_social&${ids}`)).toBe(true)
    expect(isSafeThirdPartyUrl('/', `?${ids}`)).toBe(false)
    expect(isSafeThirdPartyUrl('/', '?utm_source=meta&utm_medium=paid_social&utm_campaign=5551234567')).toBe(false)
    expect(isSafeThirdPartyUrl('/', '?utm_source=meta&utm_medium=paid_social&ad_id=owner%40example.com')).toBe(false)
  })

  it('accepts auto-tagged Google Ads fields only for tagged paid Google visits', () => {
    const google = '?utm_source=google&utm_medium=cpc&gad_source=1&gad_campaignid=12345678901&gbraid=Abc1234567890defgh&wbraid=Abc1234567890defgh'
    expect(isSafeThirdPartyUrl('/', google)).toBe(true)
    expect(isSafeThirdPartyUrl('/', google.replace('utm_medium=cpc', 'utm_medium=email'))).toBe(false)
    expect(isSafeThirdPartyUrl('/', google.replace('gad_source=1', 'gad_source=person'))).toBe(false)
  })

  it('blocks prefill, report, confirmation, preview and internal routes', () => {
    expect(isSafePublicTrackingUrl('/assessment/start', '?website=example.com', 'serviceghost.ai')).toBe(false)
    expect(isSafePublicTrackingUrl('/book', '?email=owner%40example.com', 'serviceghost.ai')).toBe(false)
    expect(isSafePublicTrackingUrl('/book/confirmed', '?cal=123', 'serviceghost.ai')).toBe(false)
    expect(isSafePublicTrackingUrl('/scorecard/123/v3', '', 'serviceghost.ai')).toBe(false)
    expect(isSafePublicTrackingUrl('/', '', 'preview.vercel.app')).toBe(false)
  })

  it('rejects customer data hidden inside approved campaign keys', () => {
    for (const search of [
      '?utm_content=owner%40example.com',
      '?utm_campaign=5551234567',
      '?utm_term=roofing%2Fowner',
      `?gclid=${'x'.repeat(251)}`,
    ]) {
      expect(isSafePublicTrackingUrl('/', search, 'serviceghost.ai')).toBe(false)
    }
    expect(isSafeThirdPartyUrl('/', '?utm_source=meta&utm_campaign=fall_2026')).toBe(true)
    expect(isSafeThirdPartyUrl('/book', '?email=owner%40example.com')).toBe(false)
    expect(isSafePublicTrackingUrl('/', '?fbclid=5551234567', 'serviceghost.ai')).toBe(false)
  })
})

describe('shouldCaptureServerEvents', () => {
  const prev = process.env.VERCEL_ENV

  afterEach(() => {
    if (prev === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = prev
  })

  it('skips Vercel preview even when NODE_ENV is production', () => {
    process.env.VERCEL_ENV = 'preview'
    expect(shouldCaptureServerEvents()).toBe(false)
  })

  it('allows Vercel production', () => {
    process.env.VERCEL_ENV = 'production'
    expect(shouldCaptureServerEvents()).toBe(true)
  })
})

describe('parseVisitorDistinctId', () => {
  it('accepts a real anonymous id and drops junk', () => {
    expect(parseVisitorDistinctId('018f1a2b-3c4d-5e6f-7a8b-9c0d1e2f3a4b')).toBe(
      '018f1a2b-3c4d-5e6f-7a8b-9c0d1e2f3a4b'
    )
    expect(parseVisitorDistinctId('ok')).toBeUndefined()
    expect(parseVisitorDistinctId('undefined')).toBeUndefined()
    expect(parseVisitorDistinctId('owner@example.com')).toBeUndefined()
    expect(parseVisitorDistinctId('5551234567890123')).toBeUndefined()
    expect(parseVisitorSessionId('123e4567-e89b-12d3-a456-426614174000')).toBe('123e4567-e89b-12d3-a456-426614174000')
    expect(parseVisitorSessionId('owner@example.com')).toBeUndefined()
    expect(parseVisitorDistinctId('')).toBeUndefined()
    expect(parseVisitorDistinctId(null)).toBeUndefined()
  })
})

describe('parseHiddenField', () => {
  it('allows a long current URL under the URL cap', () => {
    const url = `https://serviceghost.ai/assessment?utm_source=ig&fbclid=${'x'.repeat(200)}`
    expect(parseHiddenField(url, 2000)).toBe(url)
    expect(parseHiddenField(url, 50)).toBeUndefined()
  })
})
