import { afterEach, describe, expect, it } from 'vitest'
import {
  isInternalHost,
  isInternalPath,
  parseHiddenField,
  parseVisitorDistinctId,
  shouldCaptureAnalytics,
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
