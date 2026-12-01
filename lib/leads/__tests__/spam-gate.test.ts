import { describe, expect, it, vi } from 'vitest'
import {
  DEFAULT_MIN_FILL_MS,
  EMAIL_RATE,
  IP_RATE,
  STARTED_FIELD,
  evaluateEarlyGate,
  evaluateEmailRateLimit,
  isGibberishBlob,
  isPreviewDeploy,
  scoreLeadContent,
  turnstileIsRequired,
} from '@/lib/leads/spam-gate'

function form(overrides: Record<string, string> = {}, startedAt = Date.now() - DEFAULT_MIN_FILL_MS - 50) {
  const data = new FormData()
  data.set(STARTED_FIELD, String(startedAt))
  for (const [key, value] of Object.entries(overrides)) data.set(key, value)
  return data
}

describe('scoreLeadContent', () => {
  it('flags vendor pitches, stacked links, and gibberish, and leaves real contractor copy alone', () => {
    expect(scoreLeadContent({ message: 'We need help with missed calls on our roofing line in Tampa.' })).toEqual({
      status: 'new',
      reasons: [],
    })
    expect(scoreLeadContent({
      name: 'Luca Moretti',
      company: 'GrowGanic',
      message: 'Hi, quick question: who looks after the blog on serviceghost.ai? I have an idea for it.',
    }).reasons).toContain('vendor_pitch')
    expect(scoreLeadContent({ message: 'Want a free feature and an interview page on our site?' }).reasons).toContain(
      'vendor_pitch',
    )
    expect(scoreLeadContent({ message: 'We offer SEO services and guest posts.' }).reasons).toEqual(
      expect.arrayContaining(['vendor_pitch']),
    )
    expect(scoreLeadContent({
      message: 'See https://example.com/one and https://example.net/two for details',
    }).reasons).toContain('too_many_links')
    expect(scoreLeadContent({ message: 'DpSLUGThJKhHdzLSdWZgjxGV' }).reasons).toContain('gibberish')
    expect(scoreLeadContent({ name: 'uOkfYhwDbvtmzChoqY', company: 'Enlogxx LLC' }).reasons).toContain('gibberish')
    expect(scoreLeadContent({ name: 'Henriett', company: 'Notary', message: '' })).toEqual({ status: 'new', reasons: [] })
    expect(isGibberishBlob('there')).toBe(false)
  })
})

describe('evaluateEarlyGate', () => {
  const allow = vi.fn(async () => true)

  it('silently drops honeypot fills and too-fast or missing start times', async () => {
    const honeypot = await evaluateEarlyGate(form({ company_website: 'https://spam.test' }), { consumeRateLimit: allow })
    expect(honeypot).toEqual({ decision: 'drop', reason: 'honeypot' })

    const tooFast = await evaluateEarlyGate(form({}, Date.now() - 200), { consumeRateLimit: allow })
    expect(tooFast).toEqual({ decision: 'drop', reason: 'too_fast' })

    const missing = new FormData()
    missing.set('email', 'owner@example.com')
    expect(await evaluateEarlyGate(missing, { consumeRateLimit: allow })).toEqual({
      decision: 'drop',
      reason: 'too_fast',
    })

    const stale = await evaluateEarlyGate(form({}, Date.now() - 25 * 60 * 60 * 1000), { consumeRateLimit: allow })
    expect(stale).toEqual({ decision: 'drop', reason: 'too_fast' })
  })

  it('lets a slow, empty-honeypot submit through and counts the IP', async () => {
    const consumeRateLimit = vi.fn(async () => true)
    const result = await evaluateEarlyGate(form(), { consumeRateLimit, clientIp: '203.0.113.9' })
    expect(result).toEqual({ decision: 'continue' })
    expect(consumeRateLimit).toHaveBeenCalledWith('ip:203.0.113.9', IP_RATE.limit, IP_RATE.windowMs)
  })

  it('drops when the IP cap is exceeded and asks for a retry when Turnstile fails', async () => {
    const blocked = await evaluateEarlyGate(form(), {
      consumeRateLimit: async () => false,
      clientIp: '203.0.113.9',
    })
    expect(blocked).toEqual({ decision: 'drop', reason: 'rate_limited' })

    const missingToken = await evaluateEarlyGate(form(), {
      consumeRateLimit: allow,
      turnstileRequired: true,
      verifyTurnstile: async () => true,
      clientIp: '203.0.113.9',
    })
    expect(missingToken).toMatchObject({ decision: 'retry' })

    const badToken = await evaluateEarlyGate(form({ 'cf-turnstile-response': 'fake' }), {
      consumeRateLimit: allow,
      turnstileRequired: true,
      verifyTurnstile: async () => false,
      clientIp: '203.0.113.9',
    })
    expect(badToken).toMatchObject({ decision: 'retry' })

    const goodToken = await evaluateEarlyGate(form({ 'cf-turnstile-response': 'ok' }), {
      consumeRateLimit: allow,
      turnstileRequired: true,
      verifyTurnstile: async () => true,
      clientIp: '203.0.113.9',
    })
    expect(goodToken).toEqual({ decision: 'continue' })
  })
})

describe('evaluateEmailRateLimit', () => {
  it('uses the shared per-email cap', async () => {
    const consumeRateLimit = vi.fn(async () => true)
    await evaluateEmailRateLimit('Owner@Example.com', { consumeRateLimit })
    expect(consumeRateLimit).toHaveBeenCalledWith('email:owner@example.com', EMAIL_RATE.limit, EMAIL_RATE.windowMs)

    const blocked = await evaluateEmailRateLimit('owner@example.com', { consumeRateLimit: async () => false })
    expect(blocked).toEqual({ decision: 'drop', reason: 'rate_limited' })
  })
})

describe('flags', () => {
  it('keeps Turnstile off unless both keys are present, and treats preview deploys as preview', () => {
    expect(turnstileIsRequired({})).toBe(false)
    expect(turnstileIsRequired({ TURNSTILE_SECRET_KEY: 'secret' })).toBe(false)
    expect(turnstileIsRequired({
      TURNSTILE_SECRET_KEY: 'secret',
      NEXT_PUBLIC_TURNSTILE_SITE_KEY: 'site',
    })).toBe(true)
    expect(isPreviewDeploy('preview')).toBe(true)
    expect(isPreviewDeploy('production')).toBe(false)
  })
})
