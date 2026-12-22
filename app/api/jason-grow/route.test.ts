import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'

const configured = vi.hoisted(() => vi.fn())
const send = vi.hoisted(() => vi.fn())
const verify = vi.hoisted(() => vi.fn())
const counter = vi.hoisted(() => vi.fn())
vi.mock('@/lib/scorecard/confirmed-grow', () => ({ isConfirmedGrowDeliveryConfigured: configured }))
vi.mock('@/lib/leads/jason-grow-intake', () => ({ requestGrowConfirmation: send }))
vi.mock('@/lib/email/verify', () => ({ verifyEmailAddress: verify }))
vi.mock('@/lib/email/suppression', () => ({ isEmailSuppressed: vi.fn() }))
vi.mock('@/lib/leads/spam-gate', async original => ({
  ...await original<typeof import('@/lib/leads/spam-gate')>(), consumeFormRateLimit: counter,
}))
import { OPTIONS, POST } from './route'

function request(fields: Record<string, string> = {}) {
  const body = new URLSearchParams({ website: 'HTTPS://Local.Example.com/page', email: ' Owner@Example.com ',
    company_website: '', sg_form_started: String(Date.now() - 6000), ...fields })
  return new Request('https://serviceghost.ai/api/jason-grow', { method: 'POST', headers: { Origin: 'https://jason.report' }, body })
}

describe('jason.report Grow form', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.stubEnv('TURNSTILE_SECRET_KEY', '')
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '')
    vi.stubEnv('VERCEL_ENV', 'test')
    configured.mockReturnValue(true)
    counter.mockResolvedValue(true)
    verify.mockResolvedValue({ ok: true, email: 'owner@example.com' })
    send.mockResolvedValue(undefined)
  })
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

  it('returns pending only after the transactional send and counts the IP and normalized inbox', async () => {
    const res = await POST(request())
    expect(res.status).toBe(202)
    expect(res.headers.get('access-control-allow-origin')).toBe('https://jason.report')
    expect(res.headers.get('vary')).toBe('Origin')
    expect(await res.json()).toEqual({ status: 'awaiting_confirmation' })
    expect(counter.mock.calls.map(args => args[0])).toEqual(['ip:unknown', 'email:owner@example.com'])
    expect(send).toHaveBeenCalledWith('local.example.com', 'owner@example.com')
  })
  it('blocks previews, unavailable fulfillment, suppressed inboxes and counter/provider outages', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect((await POST(request())).status).toBe(503)
    vi.stubEnv('VERCEL_ENV', 'production')
    expect((await POST(request())).status).toBe(503)
    vi.stubEnv('VERCEL_ENV', 'test')
    vi.stubEnv('NODE_ENV', 'production')
    expect((await POST(request())).status).toBe(503)
    vi.stubEnv('NODE_ENV', 'test')
    configured.mockReturnValueOnce(false)
    expect((await POST(request())).status).toBe(503)
    verify.mockResolvedValueOnce({ ok: false, code: 'suppressed', message: 'Use a different inbox.' })
    expect((await POST(request())).status).toBe(422)
    counter.mockRejectedValueOnce(new Error('fixture outage'))
    expect((await POST(request())).status).toBe(503)
    expect(send).not.toHaveBeenCalled()
    send.mockRejectedValueOnce(new Error('fixture outage'))
    expect((await POST(request())).status).toBe(503)
  })
  it('only permits the canonical browser origin, including errors and optional preflight', async () => {
    for (const origin of [null, 'https://www.jason.report', 'https://jason.report.example.test', 'null']) {
      const req = request()
      if (origin) req.headers.set('Origin', origin)
      else req.headers.delete('Origin')
      for (const res of [await POST(req), OPTIONS(req)]) {
        expect(res.status).toBe(403)
        expect(res.headers.get('access-control-allow-origin')).toBeNull()
        expect(res.headers.get('vary')).toBe('Origin')
      }
    }
    expect(OPTIONS(request()).headers.get('access-control-allow-methods')).toBe('POST')
    expect(OPTIONS(request()).headers.get('access-control-allow-credentials')).toBeNull()
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('VERCEL', '1')
    const req = request()
    req.headers.set('x-forwarded-for', '192.0.2.18')
    let res = await POST(req)
    expect(res.status).toBe(503)
    expect(res.headers.get('access-control-allow-origin')).toBe('https://jason.report')
    req.headers.set('x-vercel-forwarded-for', '192.0.2.19')
    expect((await POST(req)).status).toBe(503)
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'fixture')
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'fixture-public')
    res = await POST(req)
    expect(res.status).toBe(422)
    expect(res.headers.get('access-control-allow-origin')).toBe('https://jason.report')
    expect(send).not.toHaveBeenCalled()
  })

  it('accepts a challenge only from jason.report and uses the Vercel IP for both checks', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('VERCEL', '1')
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'fixture')
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'fixture-public')
    const challenge = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', challenge)
    const mobile = () => {
      const req = request({ 'cf-turnstile-response': 'fixture-token' })
      req.headers.set('x-forwarded-for', '192.0.2.11')
      req.headers.set('x-vercel-forwarded-for', '192.0.2.22')
      return req
    }
    challenge.mockResolvedValueOnce(Response.json({ success: true, hostname: 'other.example.test' }))
    expect((await POST(mobile())).status).toBe(422)
    expect(send).not.toHaveBeenCalled()
    challenge.mockResolvedValueOnce(Response.json({ success: true, hostname: 'jason.report' }))
    expect((await POST(mobile())).status).toBe(202)
    expect(counter.mock.calls[0][0]).toBe('ip:192.0.2.22')
    expect(String(challenge.mock.calls[1][1]?.body)).toContain('remoteip=192.0.2.22')
  })

  it('holds spam traps, invalid form timing, large bodies, rate limits and required Turnstile', async () => {
    expect((await POST(request({ company_website: 'bot' }))).status).toBe(202)
    expect((await POST(request({ sg_form_started: String(Date.now()) }))).status).toBe(422)
    expect((await POST(request({ website: 'x'.repeat(9000) }))).status).toBe(400)
    counter.mockResolvedValueOnce(false)
    expect((await POST(request())).status).toBe(429)
    counter.mockResolvedValueOnce(true).mockResolvedValueOnce(false)
    expect((await POST(request())).status).toBe(429)
    vi.stubEnv('TURNSTILE_SECRET_KEY', 'fixture')
    expect((await POST(request())).status).toBe(503)
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', 'fixture-public')
    const res = await POST(request())
    expect(res.status).toBe(422)
    expect(await res.json()).toMatchObject({ turnstileSiteKey: 'fixture-public' })
    expect(send).not.toHaveBeenCalled()
  })
})
