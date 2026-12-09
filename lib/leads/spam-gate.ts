import { headers } from 'next/headers'
import {
  DEFAULT_MIN_FILL_MS,
  EMAIL_RATE,
  HONEYPOT_FIELD,
  IP_RATE,
  STARTED_FIELD,
} from '@/lib/leads/spam-gate-constants'

export {
  DEFAULT_MIN_FILL_MS,
  EMAIL_RATE,
  HONEYPOT_FIELD,
  IP_RATE,
  STARTED_FIELD,
}

const PITCH_PHRASES = [
  'free feature',
  'guest post',
  'guest article',
  'seo services',
  'interview page',
  'editorial profile',
  'sponsored post',
  'sponsored article',
  'link exchange',
  'backlink',
  'content collaboration',
  'who looks after the blog',
  'write a guest',
  'digital marketing services',
  'featured interview',
  'complimentary article',
  'publish an article about',
  'free publicity',
  'i can get you ranked',
  'offer a free listing',
  'contributor post',
  'media partnership',
]

export type BotDropReason = 'honeypot' | 'too_fast' | 'rate_limited'
export type ContentFlag = 'vendor_pitch' | 'too_many_links' | 'gibberish'

export type LeadContent = {
  message?: string | null
  name?: string | null
  company?: string | null
}

export type SpamGateDeps = {
  now?: () => number
  clientIp?: string
  minFillMs?: number
  consumeRateLimit?: (key: string, limit: number, windowMs: number) => Promise<boolean>
  verifyTurnstile?: (token: string, ip: string) => Promise<boolean>
  turnstileRequired?: boolean
}

export type EarlyGateResult =
  | { decision: 'drop'; reason: BotDropReason }
  | { decision: 'retry'; error: string }
  | { decision: 'continue' }

export type ContentScore = { status: 'new' | 'spam'; reasons: ContentFlag[] }

const GENERIC_RETRY = 'We could not submit this just now. Please try again.'

function filled(value: FormDataEntryValue | null): boolean {
  return typeof value === 'string' && value.trim() !== ''
}

export function isPreviewDeploy(env = process.env.VERCEL_ENV): boolean {
  return env === 'preview'
}

/** RFC 5321-ish IP from the first forwarded hop. Missing headers become "unknown". */
export async function readClientIp(): Promise<string> {
  try {
    const headerList = await headers()
    const forwarded = headerList.get('x-forwarded-for')?.split(',')[0]?.trim()
    const real = headerList.get('x-real-ip')?.trim()
    return forwarded || real || 'unknown'
  } catch {
    return 'unknown'
  }
}

export function turnstileIsRequired(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean(env.TURNSTILE_SECRET_KEY && env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
}

function parseStartedAt(raw: FormDataEntryValue | null): number | null {
  if (typeof raw !== 'string' || raw.trim() === '') return null
  const value = Number(raw)
  if (!Number.isFinite(value) || value <= 0) return null
  return value
}

export function scoreLeadContent(input: LeadContent): ContentScore {
  const reasons: ContentFlag[] = []
  const message = (input.message ?? '').trim()
  const name = (input.name ?? '').trim()
  const company = (input.company ?? '').trim()
  const haystack = `${message}\n${name}\n${company}`.toLowerCase()

  if (PITCH_PHRASES.some((phrase) => haystack.includes(phrase))) reasons.push('vendor_pitch')

  const links = message.match(/https?:\/\/[^\s]+/gi) ?? []
  if (links.length >= 2) reasons.push('too_many_links')

  if (isGibberishBlob(message) || isGibberishName(name) || isGibberishBlob(company)) {
    reasons.push('gibberish')
  }

  return { status: reasons.length > 0 ? 'spam' : 'new', reasons }
}

/** A single 16+ character token with almost no spaces and too-few vowels, or erratic casing. */
export function isGibberishBlob(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.length < 16) return false
  if (/\s/.test(trimmed)) return false
  const letters = trimmed.replace(/[^a-z]/gi, '')
  if (letters.length < 16) return false
  const vowels = (letters.match(/[aeiouy]/gi) ?? []).length
  const vowelRatio = vowels / letters.length
  const caseShifts = countCaseShifts(letters)
  if (vowelRatio < 0.28) return true
  if (caseShifts >= 5 && vowelRatio < 0.45) return true
  return false
}

function isGibberishName(value: string): boolean {
  const tokens = value.split(/\s+/).filter(Boolean)
  return tokens.some((token) => token.length >= 16 && isGibberishBlob(token))
}

function countCaseShifts(value: string): number {
  let shifts = 0
  for (let i = 1; i < value.length; i++) {
    const prevUpper = value[i - 1] === value[i - 1].toUpperCase()
    const nextUpper = value[i] === value[i].toUpperCase()
    if (prevUpper !== nextUpper) shifts++
  }
  return shifts
}

/**
 * Honeypot, minimum fill time, optional Turnstile, and per-IP rate limit.
 * Call this before validation so bots always see a normal success (or a generic retry).
 */
export async function evaluateEarlyGate(
  formData: FormData,
  deps: SpamGateDeps = {},
): Promise<EarlyGateResult> {
  if (filled(formData.get(HONEYPOT_FIELD))) return { decision: 'drop', reason: 'honeypot' }

  const now = deps.now?.() ?? Date.now()
  const minFillMs = deps.minFillMs ?? DEFAULT_MIN_FILL_MS
  const startedAt = parseStartedAt(formData.get(STARTED_FIELD))
  if (startedAt == null || now - startedAt < minFillMs || now - startedAt > 24 * 60 * 60 * 1000) {
    return { decision: 'drop', reason: 'too_fast' }
  }

  const turnstileRequired = deps.turnstileRequired ?? turnstileIsRequired()
  if (turnstileRequired) {
    const token = String(formData.get('cf-turnstile-response') ?? '').trim()
    const ip = deps.clientIp ?? (await readClientIp())
    const verify = deps.verifyTurnstile ?? verifyTurnstileToken
    const ok = token.length > 0 && (await verify(token, ip))
    if (!ok) return { decision: 'retry', error: GENERIC_RETRY }
  }

  const consume = deps.consumeRateLimit ?? consumeFormRateLimit
  const ip = deps.clientIp ?? (await readClientIp())
  const ipAllowed = await consume(`ip:${ip}`, IP_RATE.limit, IP_RATE.windowMs)
  if (!ipAllowed) return { decision: 'drop', reason: 'rate_limited' }

  return { decision: 'continue' }
}

/** Per-email cap after the address has been normalized. Failures to count do not block a real lead. */
export async function evaluateEmailRateLimit(
  email: string,
  deps: Pick<SpamGateDeps, 'consumeRateLimit'> = {},
): Promise<EarlyGateResult> {
  const consume = deps.consumeRateLimit ?? consumeFormRateLimit
  const allowed = await consume(`email:${email.toLowerCase()}`, EMAIL_RATE.limit, EMAIL_RATE.windowMs)
  if (!allowed) return { decision: 'drop', reason: 'rate_limited' }
  return { decision: 'continue' }
}

export async function verifyTurnstileToken(token: string, ip: string, expectedHostname?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return false
  try {
    const body = new URLSearchParams({ secret, response: token })
    if (ip && ip !== 'unknown') body.set('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    })
    if (!res.ok) return false
    const data = (await res.json()) as { success?: boolean; hostname?: string }
    return data.success === true && (!expectedHostname || data.hostname === expectedHostname)
  } catch {
    console.error('[spam-gate] turnstile verify failed')
    return false
  }
}

/** Returns true when the request is within the cap. Missing table or query errors fail open. */
export async function consumeFormRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  requireCounter = false,
): Promise<boolean> {
  try {
    const { db } = await import('@/db')
    const { sql } = await import('drizzle-orm')
    const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000))
    const [row] = await db.execute<{ attempts: number }>(sql`
      INSERT INTO sg_form_rate_limits(key, window_start, attempts)
      VALUES (${key}, now(), 1)
      ON CONFLICT (key) DO UPDATE SET
        attempts = CASE
          WHEN sg_form_rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) THEN 1
          ELSE sg_form_rate_limits.attempts + 1
        END,
        window_start = CASE
          WHEN sg_form_rate_limits.window_start < now() - make_interval(secs => ${windowSeconds}) THEN now()
          ELSE sg_form_rate_limits.window_start
        END
      RETURNING attempts
    `)
    if (!row && requireCounter) throw new Error('Rate limit counter unavailable')
    if (!row) return true
    return Number(row.attempts) <= limit
  } catch {
    if (requireCounter) throw new Error('Rate limit counter unavailable')
    console.warn('[spam-gate] rate limit check skipped')
    return true
  }
}
