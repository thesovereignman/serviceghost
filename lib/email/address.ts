/**
 * Recipient address checks shared by the SES transport and the guard
 * (docs/email/SES-RULES.md F6, P7). Dependency-free so it can be unit tested.
 */

/** RFC 5321 path limit. */
const MAX_ADDRESS_LENGTH = 254
const LOCAL_PART = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*$/
const DOMAIN = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

/**
 * Exactly one plain address (no display name, list, comment or header
 * characters), trimmed and lowercased; null when it is anything else.
 */
export function normalizeEmailAddress(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const address = value.trim().toLowerCase()
  if (!address || address.length > MAX_ADDRESS_LENGTH) return null
  const at = address.lastIndexOf('@')
  if (at <= 0 || address.indexOf('@') !== at) return null
  const local = address.slice(0, at)
  const domain = address.slice(at + 1)
  if (local.length > 64 || !LOCAL_PART.test(local) || !DOMAIN.test(domain)) return null
  return address
}

export function emailDomain(address: string): string {
  return address.slice(address.lastIndexOf('@') + 1)
}

/**
 * P7: AWS says never mail postmaster@, abuse@ or noc@; SG policy adds
 * hostmaster@, webmaster@ and security@. Plus-addressed forms count too.
 */
export const BLOCKED_ROLE_LOCAL_PARTS = ['postmaster', 'abuse', 'noc', 'hostmaster', 'webmaster', 'security'] as const

export function isBlockedRoleAddress(address: string): boolean {
  const local = address.slice(0, address.lastIndexOf('@')).split('+')[0]
  return (BLOCKED_ROLE_LOCAL_PARTS as readonly string[]).includes(local)
}

/** Common disposable-mailbox domains (P7). Not exhaustive; SES validation is optional extra. */
export const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'sharklasers.com', 'grr.la', '10minutemail.com',
  '10minutemail.net', 'temp-mail.org', 'tempmail.com', 'tempmail.net', 'tempail.com', 'tempr.email', 'yopmail.com',
  'yopmail.net', 'trashmail.com', 'trashmail.de', 'getnada.com', 'nada.email', 'dispostable.com', 'maildrop.cc',
  'throwawaymail.com', 'fakeinbox.com', 'mintemail.com', 'mailnesia.com', 'burnermail.io', 'emailondeck.com',
  'spamgourmet.com', 'mohmal.com', 'mailcatch.com', 'moakt.com', 'discard.email', 'inboxkitten.com',
])

export function isDisposableDomain(domain: string): boolean {
  return DISPOSABLE_DOMAINS.has(domain) || [...DISPOSABLE_DOMAINS].some((blocked) => domain.endsWith(`.${blocked}`))
}

/**
 * Large mailbox providers are shared by unrelated people, so the per-domain
 * daily cap (P6) does not apply to them; per-recipient limits still do.
 */
export const SHARED_MAILBOX_DOMAINS = new Set([
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'yahoo.com', 'ymail.com',
  'aol.com', 'icloud.com', 'me.com', 'mac.com', 'proton.me', 'protonmail.com', 'comcast.net', 'att.net',
  'verizon.net', 'sbcglobal.net', 'gmx.com', 'zoho.com',
])
