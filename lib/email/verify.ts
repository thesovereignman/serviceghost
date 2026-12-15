import { resolve4, resolve6, resolveMx } from 'node:dns/promises'
import { isDisposableDomain } from '@/lib/email/disposable-domains'

const ROLE_LOCAL =
  /^(test\d*|testing|noreply|no-reply|no_reply|donotreply|do-not-reply|do_not_reply|mailer-daemon|mailerdaemon)$/i

export type MailDns = {
  resolveMx(domain: string): Promise<Array<{ exchange: string; priority: number }>>
  resolve4(domain: string): Promise<string[]>
  resolve6(domain: string): Promise<string[]>
}

export type EmailVerification =
  | { ok: true; email: string }
  | {
      ok: false
      code: 'syntax' | 'role' | 'disposable' | 'nomx' | 'dns' | 'suppressed'
      message: string
    }

const MESSAGES = {
  syntax: "That email doesn't look complete. Check it and try again.",
  role: "Use a real inbox. Addresses like test@ or noreply@ can't receive your scorecard.",
  disposable: "Use a work or personal email. Temporary inboxes can't receive your scorecard.",
  nomx: "That domain doesn't accept email. Check the address and try again.",
  dns: "We couldn't verify that email just now. Please try again in a minute.",
  suppressed: "That email can't receive mail from us. Use a different address.",
} as const

export type VerifyDeps = {
  dns: MailDns
  requireSuppressionCheck?: boolean
  isSuppressed: (email: string) => Promise<boolean>
  disposableDomains?: ReadonlySet<string>
}

function codeOf(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) return String((err as { code?: unknown }).code ?? '')
  return ''
}

function withTimeout<T>(promise: Promise<T>, ms = 3000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<T>((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error('dns timeout') as Error & { code?: string }
      err.code = 'ETIMEOUT'
      reject(err)
    }, ms)
  })
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer)
  })
}

const nodeDns: MailDns = {
  resolveMx: (domain) => withTimeout(resolveMx(domain)),
  resolve4: (domain) => withTimeout(resolve4(domain)),
  resolve6: (domain) => withTimeout(resolve6(domain)),
}

export function normalizeEmailSyntax(raw: string): { ok: true; email: string; local: string; domain: string } | { ok: false } {
  const email = raw.trim().toLowerCase()
  if (email.length < 3 || email.length > 254) return { ok: false }
  const at = email.indexOf('@')
  if (at <= 0 || at !== email.lastIndexOf('@')) return { ok: false }
  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  if (local.length > 64 || domain.length > 253) return { ok: false }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return { ok: false }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local)) return { ok: false }
  if (!/^[a-z0-9.-]+$/i.test(domain) || domain.includes('..') || domain.startsWith('.') || domain.endsWith('.')) {
    return { ok: false }
  }
  const labels = domain.split('.')
  if (labels.length < 2) return { ok: false }
  if (labels.some((label) => !label || label.length > 63 || label.startsWith('-') || label.endsWith('-'))) {
    return { ok: false }
  }
  if (!/^[a-z]{2,}$/i.test(labels[labels.length - 1] ?? '')) return { ok: false }
  return { ok: true, email, local, domain }
}

export function isRoleOrTestLocalPart(local: string): boolean {
  const base = local.split('+')[0] ?? local
  return ROLE_LOCAL.test(base)
}

/** RFC 5321: use MX when present, otherwise the domain A/AAAA address. Null MX accepts nothing. */
export async function domainAcceptsMail(domain: string, dns: MailDns): Promise<'yes' | 'no' | 'unknown'> {
  let mxCode: string | null = null
  try {
    const mx = await dns.resolveMx(domain)
    if (mx.length > 0) {
      const exchanges = mx.map((row) => row.exchange.replace(/\.$/, '').trim().toLowerCase())
      if (exchanges.every((exchange) => exchange === '' || exchange === '.')) return 'no'
      if (exchanges.some((exchange) => exchange && exchange !== '.')) return 'yes'
      return 'no'
    }
  } catch (err) {
    mxCode = codeOf(err)
    if (mxCode === 'ETIMEOUT' || mxCode === 'ESERVFAIL' || mxCode === 'EAGAIN') return 'unknown'
    if (mxCode !== 'ENOTFOUND' && mxCode !== 'ENODATA' && mxCode !== 'ENOENT') return 'unknown'
  }

  const looked = await Promise.allSettled([dns.resolve4(domain), dns.resolve6(domain)])
  if (looked.some((result) => result.status === 'fulfilled' && result.value.length > 0)) return 'yes'
  const codes = looked.map((result) => (result.status === 'rejected' ? codeOf(result.reason) : 'OK'))
  if (codes.some((code) => code === 'ETIMEOUT' || code === 'ESERVFAIL' || code === 'EAGAIN')) return 'unknown'
  return 'no'
}

async function defaultIsSuppressed(email: string): Promise<boolean> {
  const { isEmailSuppressed } = await import('@/lib/email/suppression')
  return isEmailSuppressed(email)
}

export async function verifyEmailAddress(raw: string, deps?: Partial<VerifyDeps>): Promise<EmailVerification> {
  const parsed = normalizeEmailSyntax(raw)
  if (!parsed.ok) return { ok: false, code: 'syntax', message: MESSAGES.syntax }
  if (isRoleOrTestLocalPart(parsed.local)) return { ok: false, code: 'role', message: MESSAGES.role }
  if (isDisposableDomain(parsed.domain, deps?.disposableDomains)) {
    return { ok: false, code: 'disposable', message: MESSAGES.disposable }
  }

  const dns = deps?.dns ?? nodeDns
  const accepts = await domainAcceptsMail(parsed.domain, dns)
  if (accepts === 'unknown') return { ok: false, code: 'dns', message: MESSAGES.dns }
  if (accepts === 'no') return { ok: false, code: 'nomx', message: MESSAGES.nomx }

  try {
    const suppressed = await (deps?.isSuppressed ?? defaultIsSuppressed)(parsed.email)
    if (suppressed) return { ok: false, code: 'suppressed', message: MESSAGES.suppressed }
  } catch {
    if (deps?.requireSuppressionCheck) throw new Error('Email suppression check unavailable')
    console.error('[email] suppression lookup failed during verification')
  }

  return { ok: true, email: parsed.email }
}
