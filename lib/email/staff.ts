import { normalizeEmailAddress } from './address'

/**
 * The Service Ghost staff allowlist: the only recipients of internal alerts
 * (stream 'internal', campaign sg-internal-alerts) and of the K3-a Resend
 * fallback (docs/email/SES-RULES.md K3-a). One address, from LEAD_NOTIFY_EMAIL.
 */
export const DEFAULT_LEAD_NOTIFY_EMAIL = 'jason@coolestcompanyever.com'
/** K3-a fallback sender: Resend's shared domain, never *.serviceghostmail.com. */
export const DEFAULT_RESEND_FROM = 'Service Ghost <onboarding@resend.dev>'

export function staffAllowlist(env: NodeJS.ProcessEnv = process.env): string[] {
  const address = normalizeEmailAddress(env.LEAD_NOTIFY_EMAIL?.trim() || DEFAULT_LEAD_NOTIFY_EMAIL)
  return address ? [address] : []
}

export function isStaffAddress(address: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const normalized = normalizeEmailAddress(address)
  return normalized !== null && staffAllowlist(env).includes(normalized)
}
