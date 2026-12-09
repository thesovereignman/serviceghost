import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { decideConfirm } from '@/lib/email/confirm-decision'
import { claimEmailConfirmation, storeOptInJti } from '@/lib/email/lead-consent'
import { sendScorecardOptInEmail } from '@/lib/leads/notify'
import { releaseConfirmedScorecard } from '@/lib/scorecard/autoflow/runner'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import {
  confirmAssessmentGrowRequest,
  confirmGrowRequest,
  isConfirmedGrowDeliveryConfigured,
} from '@/lib/scorecard/confirmed-grow'
import {
  CONFIRM_TTL_SECONDS,
  emailTokenSecret,
  newTokenId,
  readEmailToken,
  signEmailToken,
} from '@/lib/email/tokens'
import { env } from '@/lib/env'

export type OptInStatus = 'confirmed' | 'already' | 'expired' | 'invalid' | 'error'

function confirmUrl(token: string): string {
  const origin = (env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai').replace(/\/$/, '')
  return `${origin}/email/confirm?token=${encodeURIComponent(token)}`
}

function websiteLabel(websiteUrl: string | null): string {
  return (websiteUrl ?? '').replace(/^https?:\/\//i, '').replace(/\/$/, '') || 'your site'
}

/** Issue a 48-hour single-use confirm link and send only that email. */
export async function sendOptInForLead(lead: {
  id: string
  email: string
  name: string
  websiteUrl: string | null
}): Promise<void> {
  const email = lead.email.trim().toLowerCase()
  const jti = newTokenId()
  const stored = await storeOptInJti(lead.id, jti)
  if (!stored) return
  let token: string
  try {
    token = signEmailToken(
      {
        purpose: 'confirm',
        leadId: lead.id,
        email,
        exp: Math.floor(Date.now() / 1000) + CONFIRM_TTL_SECONDS,
        jti,
      },
      emailTokenSecret()
    )
  } catch {
    console.error('[email] could not sign confirm link', { leadId: lead.id })
    return
  }
  await sendScorecardOptInEmail({
    email,
    name: lead.name,
    website: websiteLabel(lead.websiteUrl),
    confirmUrl: confirmUrl(token),
  })
}

export type OptInResult = { status: OptInStatus; grow?: true; held?: true }

/** Map a confirmed-lane outcome onto the public confirm page status. `held` = stored, over a limit, no build promised. */
function growResult(outcome: 'confirmed' | 'held' | 'already' | 'invalid', grow: boolean): OptInResult {
  const base: OptInResult = outcome === 'held' ? { status: 'confirmed', held: true } : { status: outcome }
  return grow ? { ...base, grow: true } : base
}

/**
 * Assessment confirm while the confirmed-scorecard lane is on: the confirmation and the
 * durable job commit together. The legacy "on its way" receipt is not sent on this path;
 * the cron sends one "we're building it" email instead (or nothing for a held request).
 */
async function completeAssessmentWithJob(lead: { id: string; email: string; websiteUrl: string | null }, jti: string): Promise<OptInResult> {
  const outcome = await confirmAssessmentGrowRequest({ ...lead, jti })
  if (outcome === null) {
    const [again] = await db
      .select({ emailConfirmedAt: leads.emailConfirmedAt })
      .from(leads)
      .where(eq(leads.id, lead.id))
      .limit(1)
    return { status: again?.emailConfirmedAt ? 'already' : 'invalid' }
  }
  // Same marketing-list sync the legacy confirm path runs (production only, as before).
  if (process.env.VERCEL_ENV === 'production') try {
    const [row] = await db.select().from(leads).where(eq(leads.id, lead.id)).limit(1)
    if (row) {
      const ghl = await syncMarketingLeadToGhl(row)
      if (!ghl.synced) console.log('[ghl-lead-sync] confirmed skipped', { leadId: lead.id, reason: ghl.reason })
    }
  } catch {
    console.error('[email] marketing sync after confirm failed', { leadId: lead.id })
  }
  return outcome === 'unscheduled' ? { status: 'confirmed', held: true } : growResult(outcome, false)
}

export async function completeScorecardOptIn(token: string): Promise<OptInResult> {
  let secret: string
  try {
    secret = emailTokenSecret()
  } catch {
    return { status: 'error' }
  }
  const parsed = readEmailToken(token, secret)
  const leadId = parsed.ok || parsed.reason === 'expired' ? parsed.payload.leadId : null
  let lead: {
    id: string
    email: string
    source: string
    websiteUrl: string | null
    emailOptInJti: string | null
    emailConfirmedAt: Date | null
  } | null = null
  if (leadId) {
    try {
      const [row] = await db
        .select({
          id: leads.id,
          email: leads.email,
          source: leads.source,
          websiteUrl: leads.websiteUrl,
          emailOptInJti: leads.emailOptInJti,
          emailConfirmedAt: leads.emailConfirmedAt,
        })
        .from(leads)
        .where(eq(leads.id, leadId))
        .limit(1)
      lead = row ?? null
    } catch {
      console.error('[email] confirm lookup failed')
      return { status: 'error' }
    }
  }

  const decision = decideConfirm(
    parsed,
    lead
      ? { id: lead.id, email: lead.email, jti: lead.emailOptInJti, confirmedAt: lead.emailConfirmedAt }
      : null
  )
  if (decision.status !== 'confirm') {
    return lead?.source === 'jason-report-grow' ? { status: decision.status, grow: true } : { status: decision.status }
  }
  if (!parsed.ok) return { status: 'invalid' }

  try {
    // This request authorizes the Grow content only. Its confirmation and job must commit together.
    if (lead?.source === 'jason-report-grow' || parsed.payload.websiteOrigin !== undefined) {
      return growResult(await confirmGrowRequest(parsed.payload), true)
    }
    if (lead?.source === 'assessment' && isConfirmedGrowDeliveryConfigured()) {
      return await completeAssessmentWithJob(lead, parsed.payload.jti)
    }
    const claimed = await claimEmailConfirmation(parsed.payload.leadId, parsed.payload.jti)
    if (!claimed) {
      const [again] = await db
        .select({ emailConfirmedAt: leads.emailConfirmedAt })
        .from(leads)
        .where(eq(leads.id, parsed.payload.leadId))
        .limit(1)
      return { status: again?.emailConfirmedAt ? 'already' : 'invalid' }
    }
  } catch {
    console.error('[email] confirm update failed', { leadId: parsed.payload.leadId })
    return { status: 'error' }
  }

  try {
    await releaseConfirmedScorecard(parsed.payload.leadId)
  } catch {
    console.error('[email] confirmed lead fulfillment failed', { leadId: parsed.payload.leadId })
  }
  return { status: 'confirmed' }
}
