import { afterEach, describe, expect, it, vi } from 'vitest'
import { GROW_EMAIL_FOOTER_ADDRESS, growBuildingEmail, growRequestAlertEmail, maskEmail } from '@/lib/email/grow-emails'
import { isSandboxSender, productionSenderAllowed } from '@/lib/email/sender-guard'

describe('Grow transactional copy', () => {
  it('keeps the building notice plain: signed, addressed, no price, link or delivery time', () => {
    for (const brand of ['jason.report', 'Service Ghost'] as const) {
      const m = growBuildingEmail({ businessHost: 'acme<plumbing>.example', brand })
      expect(m.subject).toBe("Got it. I'm building your scorecard for acme<plumbing>.example")
      expect(m.text).toContain("After I've reviewed yours, I'll email you a private link to it.")
      expect(m.text).toContain('Jason Rashidnia\n' + brand)
      expect(m.text).toContain(GROW_EMAIL_FOOTER_ADDRESS)
      expect(m.html).toContain(GROW_EMAIL_FOOTER_ADDRESS)
      expect(m.html).toContain('acme&lt;plumbing&gt;.example')
      expect(m.html).not.toContain('<plumbing>')
      for (const part of [m.text, m.html]) {
        expect(part).not.toMatch(/\$|price|stripe|checkout|https?:\/\/|unsubscribe|\b\d+\s*(hours?|days?|minutes?)\b/i)
      }
    }
    expect(growBuildingEmail({ businessHost: 'a.example', brand: 'jason.report' }))
      .toEqual(growBuildingEmail({ businessHost: 'a.example', brand: 'jason.report' }))
  })

  it('masks the owner address in Jason’s alert and says when nothing was promised', () => {
    expect(maskEmail('Owner.Name@Example.COM')).toBe('O***@example.com')
    expect(maskEmail('bad')).toBe('***')
    const base = { leadId: 'job-1', source: 'assessment' as const, businessHost: 'acme.example', maskedEmail: maskEmail('owner@acme.example'),
      createdAt: new Date('2026-12-08T20:00:00Z'), todayCount: 2, dailyCap: 5 }
    const skipped = growRequestAlertEmail({ ...base, state: 'skipped', skipReason: 'host_30d' })
    expect(skipped.subject).toBe('[Scorecard request] acme.example: skipped')
    expect(skipped.text).toContain('No build was started and the prospect was not promised one.')
    expect(skipped.text).toContain('Dec 8, 2026, 12:00 PM PST')
    expect(skipped.text).not.toContain('owner@')
    const queued = growRequestAlertEmail({ ...base, state: 'queued', skipReason: null })
    expect(queued.text).toContain('QUEUED for the scorecard routine (2 of 5 today')
    expect(growRequestAlertEmail({ ...base, state: 'skipped', skipReason: 'daily_cap' }).text).toContain('daily cap of 5 reached')
  })
})

describe('production sender guard', () => {
  it('refuses the resend.dev sandbox sender only in production', () => {
    expect(isSandboxSender('Service Ghost <onboarding@resend.dev>')).toBe(true)
    expect(isSandboxSender('onboarding@resend.dev')).toBe(true)
    expect(isSandboxSender('Service Ghost <scorecards@news.serviceghostmail.com>')).toBe(false)
    expect(productionSenderAllowed('Service Ghost <onboarding@resend.dev>', 'production')).toBe(false)
    expect(productionSenderAllowed('Service Ghost <onboarding@resend.dev>', 'preview')).toBe(true)
    expect(productionSenderAllowed('Service Ghost <scorecards@news.serviceghostmail.com>', 'production')).toBe(true)
  })
})

describe('Grow transactional transport', () => {
  afterEach(() => { vi.resetModules(); vi.doUnmock('@/lib/email/ses-client'); vi.doUnmock('@/lib/email/ses'); vi.doUnmock('@/lib/env'); vi.unstubAllGlobals() })

  async function load(opts: { ses: boolean; sesResult?: { success: boolean; messageId?: string }; resendFrom?: string; vercelEnv?: string }) {
    const ses = vi.fn(async () => opts.sesResult ?? { success: true, messageId: 'ses-1' })
    vi.doMock('@/lib/email/ses-client', () => ({ getSesClient: () => (opts.ses ? {} : null) }))
    vi.doMock('@/lib/email/ses', () => ({ sendEmailViaSES: ses }))
    vi.doMock('@/lib/env', () => ({ env: { RESEND_API_KEY: 'fixture-key', RESEND_FROM: opts.resendFrom, SES_REPLY_TO_EMAIL: undefined } }))
    const fetchMock = vi.fn(async () => Response.json({ id: 'resend-1' }))
    vi.stubGlobal('fetch', fetchMock)
    const { sendGrowTransactionalEmail } = await import('@/lib/email/grow-transactional')
    return { send: sendGrowTransactionalEmail, ses, fetchMock }
  }
  const message = { subject: 's', html: '<p>h</p>', text: 't' }

  it('uses the verified SES transactional sender first and never falls back to Resend', async () => {
    const ok = await load({ ses: true })
    expect(await ok.send('o@example.test', message, 'k')).toBe('ses-1')
    expect(ok.ses).toHaveBeenCalledWith(expect.objectContaining({ to: ['o@example.test'], kind: 'transactional' }))
    expect(ok.fetchMock).not.toHaveBeenCalled()
    vi.resetModules()
    const failed = await load({ ses: true, sesResult: { success: false } })
    await expect(failed.send('o@example.test', message, 'k')).rejects.toThrow()
    expect(failed.fetchMock).not.toHaveBeenCalled()
  })

  it('refuses a resend.dev sender in production when SES is not configured', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    try {
      const sandbox = await load({ ses: false, resendFrom: 'Service Ghost <onboarding@resend.dev>' })
      await expect(sandbox.send('o@example.test', message, 'k')).rejects.toThrow()
      expect(sandbox.fetchMock).not.toHaveBeenCalled()
      vi.resetModules()
      const verified = await load({ ses: false, resendFrom: 'Service Ghost <scorecards@news.serviceghostmail.com>' })
      expect(await verified.send('o@example.test', message, 'k')).toBe('resend-1')
    } finally {
      vi.unstubAllEnvs()
    }
  })
})
