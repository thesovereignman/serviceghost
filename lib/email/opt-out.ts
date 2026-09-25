import { createHmac, timingSafeEqual } from 'node:crypto'
import { normalizeEmailAddress } from './address'
import { siteOrigin } from './footer'
import { recipientHash } from './hash'

/**
 * Brand-wide opt-out links for mail that has no case of its own (the legacy
 * form confirmation when it carries the Launch Call CTA). docs/email/SES-RULES.md
 * U4: a visible link that works for at least 30 days (60 for Canada), asks for
 * nothing but the click, and offers "stop all".
 *
 * The token is `<recipient hash>.<HMAC-SHA256 signature>`: it names only the
 * hash that email_suppressions and email_marketing_opt_outs are keyed by, never
 * the address, and the signature (SG_EMAIL_LINK_SECRET) stops anyone from
 * unsubscribing an address they merely know. It does not expire, so the
 * link keeps working as long as the secret is unchanged. Without the secret
 * there is no link, and a sender that needs one must drop its commercial
 * content instead (lib/leads/notify.ts).
 */

export const EMAIL_OPT_OUT_TOKEN = /^[a-f0-9]{64}\.[A-Za-z0-9_-]{43}$/

export function emailLinkSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = env.SG_EMAIL_LINK_SECRET
  return secret && secret.length >= 32 ? secret : null
}

function signature(secret: string, hash: string): string {
  return createHmac('sha256', secret).update(`sg-email-opt-out:v1:${hash}`).digest('base64url')
}

export function emailOptOutToken(address: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = emailLinkSecret(env)
  const normalized = normalizeEmailAddress(address)
  if (!secret || !normalized) return null
  const hash = recipientHash(normalized, env)
  return `${hash}.${signature(secret, hash)}`
}

/** The recipient hash a genuine token names, or null. */
export function verifyEmailOptOutToken(token: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = emailLinkSecret(env)
  if (!secret || !EMAIL_OPT_OUT_TOKEN.test(token)) return null
  const [hash, given] = token.split('.')
  const expected = Buffer.from(signature(secret, hash))
  const received = Buffer.from(given)
  return expected.length === received.length && timingSafeEqual(expected, received) ? hash : null
}

/**
 * The visible "stop all" link (the preference page, which offers both
 * scopes). null without the secret or off HTTPS: the guard requires an
 * https opt-out on commercial mail.
 */
export function emailOptOutUrl(address: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const token = emailOptOutToken(address, env)
  const origin = siteOrigin(env)
  if (!token || !origin.startsWith('https://')) return null
  return `${origin}/email/unsubscribe/${token}`
}

/** The RFC 8058 one-click URL for a List-Unsubscribe header (news mail). */
export function emailOneClickUrl(address: string, env: NodeJS.ProcessEnv = process.env): string | null {
  const token = emailOptOutToken(address, env)
  const origin = siteOrigin(env)
  if (!token || !origin.startsWith('https://')) return null
  return `${origin}/api/email/unsubscribe?token=${token}`
}
