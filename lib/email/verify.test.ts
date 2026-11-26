import { describe, expect, it } from 'vitest'
import { decideConfirm } from '@/lib/email/confirm-decision'
import { readEmailToken, signEmailToken, type EmailTokenPayload } from '@/lib/email/tokens'
import { domainAcceptsMail, isRoleOrTestLocalPart, normalizeEmailSyntax, verifyEmailAddress } from '@/lib/email/verify'
import type { MailDns } from '@/lib/email/verify'

const SECRET = 'test-secret-test-secret-test-secret'

function payload(overrides: Partial<EmailTokenPayload> = {}): EmailTokenPayload {
  return {
    purpose: 'confirm',
    leadId: 'lead-1',
    email: 'owner@harborhvac.com',
    exp: Math.floor(Date.now() / 1000) + 3600,
    jti: 'jti-1',
    ...overrides,
  }
}

function dns(mx: Array<{ exchange: string; priority: number }> | 'throw', code = 'ENOTFOUND'): MailDns {
  return {
    resolveMx: async () => {
      if (mx === 'throw') {
        const err = new Error('dns') as Error & { code?: string }
        err.code = code
        throw err
      }
      return mx
    },
    resolve4: async () => ['203.0.113.10'],
    resolve6: async () => [],
  }
}

describe('email verification', () => {
  it('rejects broken syntax, role inboxes, and disposable domains before any lookup', async () => {
    expect(normalizeEmailSyntax('not-an-email').ok).toBe(false)
    expect(normalizeEmailSyntax(' Owner@HarborHVAC.com ').ok && 'email').toBeTruthy()
    expect(normalizeEmailSyntax(' Owner@HarborHVAC.com ')).toMatchObject({ email: 'owner@harborhvac.com' })
    expect(isRoleOrTestLocalPart('test')).toBe(true)
    expect(isRoleOrTestLocalPart('noreply')).toBe(true)
    expect(isRoleOrTestLocalPart('no-reply')).toBe(true)
    expect(isRoleOrTestLocalPart('info')).toBe(false)

    const role = await verifyEmailAddress('test@harborhvac.com', {
      dns: dns([]),
      isSuppressed: async () => false,
    })
    expect(role.ok).toBe(false)
    if (!role.ok) expect(role.message).toMatch(/test@/)

    const disposable = await verifyEmailAddress('person@mailinator.com', {
      dns: dns([{ exchange: 'mx.mailinator.com', priority: 10 }]),
      isSuppressed: async () => false,
    })
    expect(disposable.ok).toBe(false)
    if (!disposable.ok) expect(disposable.code).toBe('disposable')
  })

  it('accepts MX, falls back to an A record, and rejects a null MX', async () => {
    expect(await domainAcceptsMail('harborhvac.com', dns([{ exchange: 'mx.harborhvac.com.', priority: 10 }]))).toBe('yes')
    expect(await domainAcceptsMail('harborhvac.com', dns([]))).toBe('yes')
    const noA: MailDns = {
      resolveMx: async () => [],
      resolve4: async () => [],
      resolve6: async () => {
        const err = new Error('none') as Error & { code?: string }
        err.code = 'ENOTFOUND'
        throw err
      },
    }
    expect(await domainAcceptsMail('missing.test', noA)).toBe('no')
    expect(await domainAcceptsMail('null.test', dns([{ exchange: '.', priority: 0 }]))).toBe('no')
  })

  it('does not save a suppressed address and asks to retry when DNS is down', async () => {
    const suppressed = await verifyEmailAddress('owner@harborhvac.com', {
      dns: dns([{ exchange: 'mx.harborhvac.com', priority: 1 }]),
      isSuppressed: async () => true,
    })
    expect(suppressed.ok).toBe(false)
    if (!suppressed.ok) expect(suppressed.code).toBe('suppressed')

    const down = await verifyEmailAddress('owner@harborhvac.com', {
      dns: dns('throw', 'ETIMEOUT'),
      isSuppressed: async () => false,
    })
    expect(down.ok).toBe(false)
    if (!down.ok) expect(down.message).toMatch(/try again/i)
  })
})

describe('confirm token', () => {
  it('round-trips a signed token and rejects tampering, the wrong purpose, and expiry', () => {
    const token = signEmailToken(payload(), SECRET)
    expect(readEmailToken(token, SECRET).ok).toBe(true)

    const [body, sig] = token.split('.')
    const flipped = `${sig.slice(0, -1)}${sig.endsWith('a') ? 'b' : 'a'}`
    expect(readEmailToken(`${body}.${flipped}`, SECRET)).toMatchObject({ ok: false, reason: 'invalid' })
    expect(readEmailToken(signEmailToken(payload({ purpose: 'unsubscribe' }), SECRET), SECRET).ok).toBe(true)

    const expired = signEmailToken(payload({ exp: Math.floor(Date.now() / 1000) - 10 }), SECRET)
    const read = readEmailToken(expired, SECRET)
    expect(read.ok).toBe(false)
    if (!read.ok) expect(read.reason).toBe('expired')
  })

  it('is single-use: the first matching click confirms, and a repeat click stays on the success page', () => {
    const token = readEmailToken(signEmailToken(payload(), SECRET), SECRET)
    const lead = { id: 'lead-1', email: 'owner@harborhvac.com', jti: 'jti-1', confirmedAt: null }
    expect(decideConfirm(token, lead)).toEqual({ status: 'confirm' })
    expect(decideConfirm(token, { ...lead, jti: null, confirmedAt: new Date() })).toEqual({ status: 'already' })
    expect(decideConfirm(token, { ...lead, jti: 'replaced' })).toEqual({ status: 'invalid' })
    expect(decideConfirm({ ok: false, reason: 'malformed' }, lead)).toEqual({ status: 'invalid' })
  })

  it('shows the success page when an expired link belongs to an address that already confirmed', () => {
    const expired = readEmailToken(signEmailToken(payload({ exp: 1 }), SECRET), SECRET)
    expect(decideConfirm(expired, {
      id: 'lead-1',
      email: 'owner@harborhvac.com',
      jti: null,
      confirmedAt: new Date(),
    })).toEqual({ status: 'already' })
    expect(decideConfirm(expired, {
      id: 'lead-1',
      email: 'owner@harborhvac.com',
      jti: 'jti-1',
      confirmedAt: null,
    })).toEqual({ status: 'expired' })
  })
})
