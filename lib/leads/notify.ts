import 'server-only'
import { env } from '@/lib/env'
import type { Lead } from '@/db/schema'
import { isBlockedRoleAddress, normalizeEmailAddress } from '@/lib/email/address'
import { CAMPAIGNS } from '@/lib/email/campaigns'
import { senderPostalAddress, sesReplyTo, siteOrigin } from '@/lib/email/footer'
import { sendGuardedEmail, type GuardDeps, type GuardStore } from '@/lib/email/guard'
import { recipientDomainHash, recipientHash } from '@/lib/email/hash'
import { sendEmail, sesSendingDisabled, type SesSender } from '@/lib/email/ses'
import { sendStaffAlert, type StaffAlertDeps } from '@/lib/email/staff-alert'
import { emailOptOutUrl } from '@/lib/email/opt-out'
import { emailGuardStore } from '@/lib/email/store'
import { generateLeadNotificationEmail, generateScorecardConfirmationEmail, generateScorecardReadyEmail, type ConfirmationCta } from '@/lib/email/templates'

/**
 * main's three senders, each on its SES path (docs/email/SES-RULES.md):
 *
 * - notifyNewLead: internal staff alert through the guard (stream 'internal'),
 *   with the K3-a Resend fallback for the staff allowlist only.
 * - sendScorecardConfirmation: the legacy form confirmation through the guard
 *   (campaign sg-lead-confirmation, tx). No fallback (K3, violation #4).
 * - sendScorecardReadyEmail: Path A, the founder exception (see below).
 *
 * None of them logs an address, a subject or a body.
 */

/** Email a new-lead notification to staff. Never throws; the lead is already saved. */
export async function notifyNewLead(lead: Lead, deps: StaffAlertDeps = {}): Promise<void> {
  try {
    const { subject, text, html } = generateLeadNotificationEmail(lead, { appUrl: env.NEXT_PUBLIC_APP_URL, origin: siteOrigin() })
    await sendStaffAlert({ kind: 'new_lead', objectId: lead.id, subject, text, html, replyTo: lead.email }, deps)
  } catch {
    console.error(`[leads] new-lead alert failed for lead ${lead.id}`)
  }
}

/**
 * The Launch Call CTA may ride on the legacy confirmation only for a
 * recipient recorded as being in the US (C10), with the founder's postal
 * address (C1), a working stop-all link (U4, needs SG_EMAIL_LINK_SECRET) and
 * an https booking link. Missing any of them, the confirmation goes out
 * purely transactional (docs/email/SES-RULES.md S7). The legacy forms do not
 * ask for the country, so today their confirmation is always transactional.
 */
export function confirmationCta(email: string, env: NodeJS.ProcessEnv = process.env, country: string | null = null): ConfirmationCta | null {
  if (country !== 'US') return null
  const postalAddress = senderPostalAddress(env)
  const optOutUrl = emailOptOutUrl(email, env)
  let launchCallUrl: string | null = null
  try {
    const url = new URL(env.NEXT_PUBLIC_LAUNCH_CALL_URL || `${siteOrigin(env)}/book`)
    if (url.protocol === 'https:' && !url.username && !url.password) launchCallUrl = url.toString()
  } catch {
    launchCallUrl = null
  }
  return postalAddress && optOutUrl && launchCallUrl ? { postalAddress, optOutUrl, launchCallUrl } : null
}

/**
 * Confirm a legacy /assessment or hero form submission to the person who
 * submitted it. Consent is the leads row they just created (the guard checks
 * the id, the address and the time). Never throws; the lead is already saved.
 */
export async function sendScorecardConfirmation(params: { leadId: string; email: string; country?: string | null }, deps: GuardDeps = {}): Promise<void> {
  const runtimeEnv = deps.env ?? process.env
  const content = generateScorecardConfirmationEmail({ origin: siteOrigin(runtimeEnv), cta: confirmationCta(params.email, runtimeEnv, params.country ?? null) })
  const result = await sendGuardedEmail({
    campaignId: 'sg-lead-confirmation', kind: content.kind, to: params.email, subject: content.subject, text: content.text, html: content.html,
    objectId: params.leadId, ...(content.optOutUrl ? { optOutUrl: content.optOutUrl } : {}),
  }, deps)
  if (!result.ok) console.error(`[leads] scorecard confirmation not sent for lead ${params.leadId}: ${result.reason}`)
}

export interface PathADeps {
  store?: GuardStore
  client?: SesSender
  env?: NodeJS.ProcessEnv
}

/**
 * Path A: the operator's "Email scorecard link" button sends the private
 * scorecard link to a prospect.
 *
 * FOUNDER DECISION 2026-09-25 (docs/email/SES-RULES.md §6 row 1): this button
 * stays enabled. The founder accepts the risk and will not click it for
 * prospects who have not requested their scorecard. It is the only external
 * send that skips the guard's consent step: it calls the SES transport
 * directly (campaign sg-path-a-ready, stream tx, tenant service-ghost, sg-tx,
 * tagged prospect_id). Do not disable it, gate it behind consent, or change
 * what it sends or to whom without asking the founder, and never copy this
 * pattern anywhere else.
 *
 * Within the founder's allowance: the transport fields, no Resend fallback
 * (K3), the session check in the action (K5), and a resend cooldown of one
 * send per prospect per 24 hours. It also records the send in email_sends
 * (F7) and honors the SES kill switch.
 *
 * AWAITING THE FOUNDER'S RULING (SES-RULES §6 row 1): three refusals go
 * beyond that allowance and are kept because the law or AWS requires them,
 * until the founder rules: addresses that bounced, complained or opted out
 * of Service Ghost mail in any way, including a reminders-only or one-click
 * opt-out (this email is commercial, and CAN-SPAM 15 USC 7704(a)(4) forbids
 * commercial mail after any opt-out; U5-U7); the AWS-forbidden role
 * addresses postmaster@, abuse@ and noc@ plus SG's hostmaster@, webmaster@
 * and security@ (P7); and the 50/day brand cap (V1). If the founder says no,
 * remove the isBlockedRoleAddress and isSuppressed checks below and exempt
 * sg-path-a-ready from the brand cap (brandCapped: false in campaigns.ts).
 */
export async function sendScorecardReadyEmail(params: {
  email: string
  name: string
  prospectId: string
}, deps: PathADeps = {}): Promise<{ success: boolean; error?: string }> {
  const runtimeEnv = deps.env ?? process.env
  if (sesSendingDisabled(runtimeEnv)) return { success: false, error: 'Email sending is switched off (SES_SENDING_DISABLED).' }
  const to = normalizeEmailAddress(params.email)
  if (!to) return { success: false, error: 'The prospect email is not a single valid address.' }
  if (isBlockedRoleAddress(to)) return { success: false, error: 'Role addresses such as postmaster@ or abuse@ are never emailed.' }
  const campaign = CAMPAIGNS['sg-path-a-ready']
  const store = deps.store ?? emailGuardStore()
  let hash: string
  let domainHash: string
  try {
    hash = recipientHash(to, runtimeEnv)
    domainHash = recipientDomainHash(to, runtimeEnv)
  } catch {
    return { success: false, error: 'Email is not configured (SG_EMAIL_HASH_SECRET), so nothing was sent.' }
  }
  let sendId: string
  try {
    // marketing: true — a reminders-only or one-click opt-out blocks this
    // commercial email too; only mail the person asked for ignores those (R1).
    if (await store.isSuppressed(hash, { ignoreUnsubscribe: campaign.ignoresUnsubscribe, marketing: true })) {
      return { success: false, error: 'This address bounced, complained or opted out, so it cannot be emailed.' }
    }
    const reservation = await store.reserve({
      campaign, kind: 'scorecard_ready', objectId: params.prospectId,
      recipientHash: hash, domainHash, domainCapped: false,
    })
    if (!reservation.ok) {
      return { success: false, error: reservation.reason === 'object_cooldown'
        ? 'This scorecard link was already emailed in the last 24 hours.'
        : 'The daily email limit is reached. Try again tomorrow.' }
    }
    sendId = reservation.sendId
  } catch {
    return { success: false, error: 'The email log is unavailable, so nothing was sent.' }
  }

  const { subject, text, html } = generateScorecardReadyEmail({
    name: params.name,
    prospectId: params.prospectId,
    appUrl: env.NEXT_PUBLIC_APP_URL,
    launchCallUrl: env.NEXT_PUBLIC_LAUNCH_CALL_URL || `${env.NEXT_PUBLIC_APP_URL}/book`,
  })
  const replyTo = sesReplyTo(runtimeEnv)
  const result = await sendEmail({
    stream: 'tx', campaignId: campaign.id, to, subject, text, html,
    ...(replyTo && replyTo !== 'invalid' ? { replyTo } : {}),
    tags: { prospect_id: params.prospectId, message_kind: 'scorecard_ready', send_id: sendId },
  }, { client: deps.client, env: runtimeEnv })
  try {
    await store.complete(sendId, result.ok
      ? { status: 'accepted', messageId: result.messageId }
      : { status: result.uncertain ? 'uncertain' : 'failed', error: result.reason })
  } catch {
    console.error('[email] send log not completed', { sendId, campaignId: campaign.id })
  }

  if (!result.ok) {
    console.error(`[leads] Path A email not sent for prospect ${params.prospectId}: ${result.reason}`)
    return { success: false, error: result.uncertain
      ? 'SES did not confirm the send. Do not resend; check the email log first.'
      : `Email send failed (${result.reason}).` }
  }
  return { success: true }
}
