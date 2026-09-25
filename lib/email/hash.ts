import { createHmac } from 'node:crypto'
import { emailDomain, normalizeEmailAddress } from './address'

/**
 * Recipient hashes for email_sends, email_suppressions,
 * email_marketing_opt_outs and intake_attempts (docs/email/SES-RULES.md F7,
 * U6-U8). The app stores these, never an address.
 *
 * They are HMAC-SHA256 under SG_EMAIL_HASH_SECRET (32+ characters). A plain
 * hash with a prefix from the source code could be confirmed by anyone who
 * holds a candidate address, and the domain space is tiny; the rows outlive
 * a deletion request, so they must not be reversible without the secret.
 * Every derivation happens inside this app (the guard, the SES event
 * consumer, the unsubscribe routes, the intake limits), so one secret serves
 * them all.
 *
 * NEVER ROTATE the secret: every stored suppression would stop matching, and
 * people who bounced, complained or unsubscribed would be mailed again.
 *
 * Production (NODE_ENV=production, which includes Preview builds) refuses to
 * hash without it: callers fail closed (the guard refuses the send as
 * email_hash_unavailable). Development and tests use a fixed, non-secret key.
 */

export const EMAIL_HASH_SECRET_MIN_LENGTH = 32
const DEVELOPMENT_KEY = 'sg-email-hash-development-key-not-for-production'

export class EmailHashUnavailableError extends Error {
  constructor() {
    super('SG_EMAIL_HASH_SECRET (32+ characters) is required in production')
    this.name = 'EmailHashUnavailableError'
  }
}

/** The configured secret, or null when it is missing or shorter than 32 characters. */
export function emailHashSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  const secret = env.SG_EMAIL_HASH_SECRET
  return secret && secret.length >= EMAIL_HASH_SECRET_MIN_LENGTH ? secret : null
}

function hashKey(env: NodeJS.ProcessEnv): string {
  const secret = emailHashSecret(env)
  if (secret) return secret
  if (env.NODE_ENV === 'production') throw new EmailHashUnavailableError()
  return DEVELOPMENT_KEY
}

/** HMAC-SHA256 of a labelled value under the email hash key. Throws EmailHashUnavailableError in production without it. */
export function keyedHash(label: string, value: string, env: NodeJS.ProcessEnv = process.env): string {
  return createHmac('sha256', hashKey(env)).update(`${label}:${value}`).digest('hex')
}

/** Normalize first (trim + lowercase), or the lookup misses. */
export function recipientHash(address: string, env: NodeJS.ProcessEnv = process.env): string {
  const normalized = normalizeEmailAddress(address) ?? address.trim().toLowerCase()
  return keyedHash('sg-email-recipient:v1', normalized, env)
}

export function recipientDomainHash(address: string, env: NodeJS.ProcessEnv = process.env): string {
  const normalized = normalizeEmailAddress(address) ?? address.trim().toLowerCase()
  return keyedHash('sg-email-domain:v1', emailDomain(normalized), env)
}
