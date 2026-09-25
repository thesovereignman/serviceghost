import 'server-only'
import { normalizeEmailAddress } from './address'
import { sendGuardedEmail, type GuardDeps, type GuardedMessage, type GuardResult } from './guard'
import { sendStaffAlertFallback, type StaffFallbackDeps, type StaffFallbackMessage, type StaffFallbackResult } from './staff-fallback'
import { staffAllowlist } from './staff'

/**
 * Internal staff alerts (campaign sg-internal-alerts, stream 'internal', sent
 * on sg-tx from tx.serviceghostmail.com) to the LEAD_NOTIFY_EMAIL allowlist.
 * They go through the guard like every other send. When SES or the guard
 * refuses or errors, exception K3-a lets this alert, and only this alert,
 * fall back to Resend for the same staff address (lib/email/staff-fallback.ts).
 */

export interface StaffAlert {
  kind: 'new_lead'
  /** The lead id. */
  objectId: string
  subject: string
  text: string
  html?: string
  /** The lead's address, so staff can answer the lead directly. */
  replyTo?: string
}

export type StaffAlertOutcome = { to: 'staff'; via: 'ses' | 'resend' | 'none'; guard: GuardResult; fallback?: StaffFallbackResult }

export interface StaffAlertDeps {
  env?: NodeJS.ProcessEnv
  guard?: GuardDeps
  send?: (message: GuardedMessage, deps: GuardDeps) => Promise<GuardResult>
  fallback?: (message: StaffFallbackMessage, deps: StaffFallbackDeps) => Promise<StaffFallbackResult>
  fetch?: typeof fetch
}

/** Never throws; a failed alert must not fail the form submission (the lead is already saved). */
export async function sendStaffAlert(alert: StaffAlert, deps: StaffAlertDeps = {}): Promise<StaffAlertOutcome[]> {
  const env = deps.env ?? process.env
  const replyTo = alert.replyTo ? normalizeEmailAddress(alert.replyTo) ?? undefined : undefined
  const outcomes: StaffAlertOutcome[] = []
  for (const to of staffAllowlist(env)) {
    let guard: GuardResult
    try {
      guard = await (deps.send ?? sendGuardedEmail)({
        campaignId: 'sg-internal-alerts', kind: alert.kind, to, subject: alert.subject, text: alert.text, html: alert.html,
        objectId: alert.objectId, replyTo,
      }, { env, ...deps.guard })
    } catch {
      guard = { ok: false, reason: 'ses_outcome_unknown', uncertain: true, retryable: false }
    }
    if (guard.ok) { outcomes.push({ to: 'staff', via: 'ses', guard }); continue }
    // K3-a: staff allowlist only; the fallback re-checks the recipient itself.
    const fallback = await (deps.fallback ?? sendStaffAlertFallback)({ to, subject: alert.subject, text: alert.text, html: alert.html, replyTo }, { env, fetch: deps.fetch })
    console.error(`[email] staff alert not sent through SES (${guard.reason}); K3-a fallback ${fallback.ok ? 'sent' : `failed (${fallback.reason})`}`)
    outcomes.push({ to: 'staff', via: fallback.ok ? 'resend' : 'none', guard, fallback })
  }
  return outcomes
}
