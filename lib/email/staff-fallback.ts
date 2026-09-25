import { normalizeEmailAddress } from './address'
import { DEFAULT_RESEND_FROM, isStaffAddress } from './staff'

/**
 * Exception K3-a (docs/email/SES-RULES.md, design decision 2026-09-25): the
 * ONLY module in the app allowed to call Resend. lib/email/source-scan.test.ts
 * fails on any other Resend call.
 *
 * Internal staff alerts alone may fall back here when SES or the guard refuses
 * or errors, so a new lead is never lost. It sends only to the LEAD_NOTIFY_EMAIL
 * staff allowlist, never to a lead, prospect or owner, and never from a
 * *.serviceghostmail.com address (those identities belong to SES; K3). Every
 * other send has no fallback of any kind.
 */

export const RESEND_ENDPOINT = 'https://api.resend.com/emails'

export interface StaffFallbackMessage {
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
}

export type StaffFallbackResult =
  | { ok: true }
  | { ok: false; reason: 'not_staff_recipient' | 'resend_not_configured' | 'from_on_ses_domain' | 'invalid_reply_to' | 'resend_failed' }

export interface StaffFallbackDeps {
  env?: NodeJS.ProcessEnv
  fetch?: typeof fetch
}

/** The domain of a From value such as `Name <local@domain>` or `local@domain`. */
function fromDomain(from: string): string {
  const address = from.match(/<([^>]+)>\s*$/)?.[1] ?? from
  return address.slice(address.lastIndexOf('@') + 1).trim().toLowerCase()
}

export async function sendStaffAlertFallback(message: StaffFallbackMessage, deps: StaffFallbackDeps = {}): Promise<StaffFallbackResult> {
  const env = deps.env ?? process.env
  const to = normalizeEmailAddress(message.to)
  if (!to || !isStaffAddress(to, env)) return { ok: false, reason: 'not_staff_recipient' }
  if (!env.RESEND_API_KEY) return { ok: false, reason: 'resend_not_configured' }
  const from = env.RESEND_FROM?.trim() || DEFAULT_RESEND_FROM
  const domain = fromDomain(from)
  if (domain === 'serviceghostmail.com' || domain.endsWith('.serviceghostmail.com')) return { ok: false, reason: 'from_on_ses_domain' }
  let replyTo: string | undefined
  if (message.replyTo !== undefined) {
    const normalized = normalizeEmailAddress(message.replyTo)
    if (!normalized) return { ok: false, reason: 'invalid_reply_to' }
    replyTo = normalized
  }
  try {
    const response = await (deps.fetch ?? fetch)(RESEND_ENDPOINT, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject: message.subject, text: message.text, html: message.html, ...(replyTo ? { reply_to: replyTo } : {}) }),
      signal: AbortSignal.timeout(15_000),
    })
    // Status only: never log the recipient, the provider body or the lead.
    if (!response.ok) {
      console.error(`[email] staff alert fallback: Resend responded ${response.status}`)
      return { ok: false, reason: 'resend_failed' }
    }
    return { ok: true }
  } catch {
    console.error('[email] staff alert fallback: Resend request failed')
    return { ok: false, reason: 'resend_failed' }
  }
}
