import { createHash } from 'node:crypto'
import { emailDomain, normalizeEmailAddress } from './address'

/**
 * Recipient hashes for email_sends and email_suppressions (docs/email/SES-RULES.md
 * F7, U6-U8). The app stores these, never an address. The prefixes keep the
 * values from matching plain SHA-256 email hashes used by other systems.
 *
 * Deterministic on purpose: the SES event consumer, the unsubscribe routes and
 * the guard must all derive the same key from the same address without a
 * shared secret. Normalize first (trim + lowercase), or the lookup misses.
 */
export function recipientHash(address: string): string {
  const normalized = normalizeEmailAddress(address) ?? address.trim().toLowerCase()
  return createHash('sha256').update(`sg-email-recipient:v1:${normalized}`).digest('hex')
}

export function recipientDomainHash(address: string): string {
  const normalized = normalizeEmailAddress(address) ?? address.trim().toLowerCase()
  return createHash('sha256').update(`sg-email-domain:v1:${emailDomain(normalized)}`).digest('hex')
}
