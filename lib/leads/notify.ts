import { env } from '@/lib/env'
import type { Lead } from '@/db/schema'
import { sendEmailViaSES, isSESConfigured } from '@/lib/email/ses'
import { productionSenderAllowed } from '@/lib/email/sender-guard'
import type { OutboundKind } from '@/lib/email/outbound'
import { verifyEmailAddress } from '@/lib/email/verify'
import {
  UNSUBSCRIBE_TTL_SECONDS,
  emailTokenSecret,
  newTokenId,
  signEmailToken,
} from '@/lib/email/tokens'
import { generateLeadNotificationEmail, generateScorecardConfirmationEmail, generateScorecardOptInEmail, generateScorecardReadyEmail } from '@/lib/email/templates'
import { generateScorecardTeaserEmailV3 } from '@/lib/email/templates-v3'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'
import { growRequestAlertEmail, type GrowAlertInput } from '@/lib/email/grow-emails'

/**
 * Send an email via SES (preferred) or Resend (fallback).
 * Never throws — returns success status.
 */
function appOrigin(): string {
  return (env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai').replace(/\/$/, '')
}

function unsubscribeUrl(params: { leadId: string; email: string }): string | undefined {
  try {
    const token = signEmailToken(
      {
        purpose: 'unsubscribe',
        leadId: params.leadId,
        email: params.email.trim().toLowerCase(),
        exp: Math.floor(Date.now() / 1000) + UNSUBSCRIBE_TTL_SECONDS,
        jti: newTokenId(),
      },
      emailTokenSecret()
    )
    return `${appOrigin()}/api/email/unsubscribe?token=${encodeURIComponent(token)}`
  } catch {
    console.error('[email] could not sign unsubscribe link')
    return undefined
  }
}

async function sendEmail(params: {
  to: string[]
  subject: string
  html: string
  text?: string
  replyTo?: string
  kind?: OutboundKind
  listUnsubscribeUrl?: string
}): Promise<boolean> {
  // Prefer SES when configured
  if (isSESConfigured()) {
    const result = await sendEmailViaSES(params)
    if (result.success) {
      console.log('[email] sent via SES')
      return true
    }
    console.error('[email] SES failed')
    // Sandbox rejections and suppressed addresses must not be retried on another provider.
    if (result.error?.includes('Sandbox') || result.error === 'suppressed') {
      return false
    }
  }

  // Fall back to Resend
  if (!env.RESEND_API_KEY) {
    console.log('[email] no email provider configured (neither SES nor Resend)')
    return false
  }
  if (!productionSenderAllowed(env.RESEND_FROM)) {
    console.error('[email] refusing to send from the resend.dev sandbox domain in production')
    return false
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.RESEND_FROM,
        to: params.to,
        reply_to: params.replyTo,
        subject: params.subject,
        html: params.html,
        text: params.text,
        headers: params.listUnsubscribeUrl
          ? {
              'List-Unsubscribe': `<${params.listUnsubscribeUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            }
          : undefined,
      }),
    })
    
    if (!res.ok) {
      console.error(`[email] Resend responded ${res.status}`)
      return false
    }
    
    console.log('[email] sent via Resend')
    return true
  } catch {
    console.error('[email] Resend send failed')
    return false
  }
}

/**
 * Email a new-lead notification to Jason. Never throws — a failed or
 * skipped email must not fail the form submission; the lead is already in the DB.
 */
export async function notifyNewLead(lead: Lead): Promise<void> {
  if (!isSESConfigured() && !env.RESEND_API_KEY) {
    console.log(
      `[leads] no email provider configured — skipping notification for lead ${lead.id} (${lead.source})`
    )
    return
  }

  const { subject, html } = generateLeadNotificationEmail(lead)
  
  await sendEmail({
    to: [env.LEAD_NOTIFY_EMAIL],
    subject,
    html,
    replyTo: lead.email,
  })
}

/**
 * Internal alert to Jason for each confirmed scorecard request (queued or skipped).
 * Same internal path as notifyNewLead (LEAD_NOTIFY_EMAIL). Masked address only.
 * Never throws; returns whether a provider accepted it.
 */
export async function sendGrowRequestAlert(alert: GrowAlertInput): Promise<boolean> {
  if (!isSESConfigured() && !env.RESEND_API_KEY) return false
  const { subject, html, text } = growRequestAlertEmail(alert)
  return sendEmail({ to: [env.LEAD_NOTIFY_EMAIL], subject, html, text })
}

/**
 * Send a customer confirmation email for scorecard/assessment submission.
 * Never throws — logs failures but doesn't block the form submission.
 */
export async function sendScorecardOptInEmail(params: {
  email: string
  name: string
  website: string
  confirmUrl: string
}): Promise<boolean> {
  if (!isSESConfigured() && !env.RESEND_API_KEY) {
    console.log('[leads] no email provider configured; skipping confirm email')
    return false
  }
  const { subject, html, text } = generateScorecardOptInEmail(params)
  const success = await sendEmail({
    to: [params.email],
    subject,
    html,
    text,
    replyTo: env.SES_REPLY_TO_EMAIL,
    kind: 'transactional',
  })
  if (!success) console.error('[leads] failed to send confirm email')
  return success
}

export async function sendScorecardConfirmation(params: {
  email: string
  name: string
  website: string
  leadId?: string
}): Promise<boolean> {
  if (!isSESConfigured() && !env.RESEND_API_KEY) {
    console.log('[leads] no email provider configured; skipping customer confirmation')
    return false
  }

  const { subject, html, text } = generateScorecardConfirmationEmail({
    name: params.name,
    website: params.website,
    leadId: params.leadId,
  })

  const success = await sendEmail({
    to: [params.email],
    subject,
    html,
    text,
    replyTo: env.SES_REPLY_TO_EMAIL,
    kind: 'transactional',
  })

  if (!success) {
    console.error('[leads] failed to send scorecard confirmation; lead is still saved')
  }
  return success
}

/**
 * Send the private scorecard link to a prospect (Path A: operator-triggered).
 * Never throws — returns success status so the caller can show UI feedback.
 */
export async function sendScorecardReadyEmail(params: {
  email: string
  name: string
  prospectId: string
  leadId?: string
}): Promise<{ success: boolean; error?: string }> {
  if (!isSESConfigured() && !env.RESEND_API_KEY) {
    return {
      success: false,
      error: 'No email provider configured (neither SES nor Resend)',
    }
  }

  const verified = await verifyEmailAddress(params.email)
  if (!verified.ok) {
    return { success: false, error: verified.message }
  }

  const { subject, html } = generateScorecardReadyEmail({
    name: params.name,
    prospectId: params.prospectId,
    appUrl: env.NEXT_PUBLIC_APP_URL,
    leadId: params.leadId ?? params.prospectId,
  })
  
  const success = await sendEmail({
    to: [verified.email],
    subject,
    html,
    replyTo: env.SES_REPLY_TO_EMAIL,
    kind: 'transactional',
  })

  if (!success) {
    console.error('[leads] failed to send scorecard ready email', { prospectId: params.prospectId })
    return {
      success: false,
      error: 'Email send failed — check server logs for details',
    }
  }

  console.log('[leads] sent scorecard ready email', { prospectId: params.prospectId })

  return { success: true }
}

/**
 * Transactional teaser of a generated Scorecard 3.0. Only sent to the submitter.
 * Never throws. Uses V3 branded template with leak cards.
 */
export async function sendScorecardTeaserEmail(params: {
  email: string
  name: string
  businessName: string
  website: string
  score: number
  verdict: string
  leaks: Array<{ title: string; comparison: string }>
  teaserUrl: string
  fullReportUrl: string
  leadId?: string
}): Promise<{ success: boolean }> {
  if (!isSESConfigured() && !env.RESEND_API_KEY) {
    console.log('[leads] no email provider configured — skipping teaser')
    return { success: false }
  }

  const listUnsubscribeUrl = params.leadId
    ? unsubscribeUrl({ leadId: params.leadId, email: params.email })
    : undefined
  const { subject, html, text } = generateScorecardTeaserEmailV3({
    name: params.name,
    businessName: params.businessName,
    website: params.website,
    score: params.score,
    verdict: params.verdict,
    leaks: params.leaks,
    teaserUrl: params.teaserUrl,
    fullReportUrl: params.fullReportUrl,
    bookUrl: BOOK_URL,
    leadId: params.leadId,
    unsubscribeUrl: listUnsubscribeUrl,
  })

  const success = await sendEmail({
    to: [params.email],
    subject,
    html,
    text,
    replyTo: env.SES_REPLY_TO_EMAIL,
    kind: 'marketing',
    listUnsubscribeUrl,
  })

  if (!success) {
    console.error('[leads] failed to send scorecard teaser')
    return { success: false }
  }
  return { success: true }
}
