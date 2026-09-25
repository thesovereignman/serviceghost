'use server'

import { randomUUID } from 'node:crypto'
import { z, ZodError } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead, sendScorecardConfirmation } from '@/lib/leads/notify'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { ATTRIBUTION_FIELDS, pickAttributionFromRecord } from '@/lib/analytics/attribution'
import { OFFER } from '@/lib/commerce/offer'
import {
  isAssessmentIntakeReady,
  isLocalAssessmentChallengeBypass,
  verifyAssessmentChallenge,
} from '@/lib/assessment/abuse'
import { createAssessment } from '@/lib/assessment/repository'

// Two intake paths share this module:
//
// - Legacy (submitAssessment / submitHeroAssessment): main's live flow. It runs
//   whenever the durable intake is not ready (every SG_ASSESSMENT_* switch is
//   off by default), so leads, the internal alert, the owner confirmation and
//   the sales-CRM sync keep working exactly as before. Once the intake is
//   ready, both hand every call to submitScorecardIntake.
// - Durable (submitScorecardIntake): the automatic scorecard funnel. Pages
//   render its form only when isAssessmentIntakeReady() is true (B5).

const assessmentSchema = z.object({
  website: z
    .string()
    .min(3, "That doesn't look like a web address.")
    .max(300)
    .trim()
    .transform((v) => v.replace(/^https?:\/\//i, '').replace(/\/.*$/, ''))
    .refine(
      (v) => /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(v) && !v.includes('..'),
      "That doesn't look like a full business address — include the domain, e.g. marinosplumbing.com"
    ),
  name: z.string().min(1, 'So we know who to write to.').max(120).trim(),
  email: z
    .string()
    .email("That email doesn't look complete — the ghost needs somewhere to send the scan.")
    .max(200)
    .trim(),
})

export type AssessmentState =
  | { status: 'success'; email: string; website: string; resultUrl?: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitAssessment(
  _prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  if (formData.get('company_website')) {
    return { status: 'success', email: 'ok', website: 'ok' }
  }
  // Pages stop rendering this form once the durable intake is ready, but the
  // action ID stays public. A stale page or crafted post must then go through
  // the durable path (Turnstile, intake caps, no legacy confirmation or
  // tag-writing CRM sync). No loop: submitScorecardIntake calls back here
  // only when the intake is not ready.
  if (isAssessmentIntakeReady()) return submitScorecardIntake(_prev, formData)

  const parsed = assessmentSchema.safeParse({
    website: formData.get('website'),
    name: formData.get('name'),
    email: formData.get('email'),
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'A couple of fields need attention.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { website, name, email } = parsed.data

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        websiteUrl: `https://${website}`,
        notes: `${OFFER.scorecard.publicName} request`,
        source: 'assessment',
      })
      .returning()

    if (lead) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)
      
      // Confirm to the person who submitted the form (SES guard, tx). The
      // template takes no submitted text (docs/email/SES-RULES.md P6).
      await sendScorecardConfirmation({ leadId: lead.id, email })
      
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead)
    }
  } catch (err) {
    console.error('[assessment] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  try {
    await captureServerEvent(email.toLowerCase(), 'assessment_submitted', {
      website,
      surface: 'assessment',
    })
  } catch (err) {
    console.error('[assessment] posthog failed', err)
  }

  return { status: 'success', email, website }
}

/** Hero two-step: URL then email (name optional / derived from email local). */
const heroSchema = z.object({
  website: assessmentSchema.shape.website,
  email: assessmentSchema.shape.email,
  name: z.string().max(120).trim().optional(),
})

export async function submitHeroAssessment(
  _prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  if (formData.get('company_website')) {
    return { status: 'success', email: 'ok', website: 'ok' }
  }
  // Same rule as submitAssessment: once the durable intake is ready, the
  // legacy hero action never runs its own senders.
  if (isAssessmentIntakeReady()) return submitScorecardIntake(_prev, formData)

  const parsed = heroSchema.safeParse({
    website: formData.get('website'),
    email: formData.get('email'),
    name: formData.get('name') || undefined,
  })

  if (!parsed.success) {
    return {
      status: 'error',
      error: parsed.error.issues[0]?.message ?? 'Check the fields.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { website, email, name } = parsed.data
  const displayName = name?.trim() || email.split('@')[0] || 'Owner'

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: displayName,
        email,
        websiteUrl: `https://${website}`,
        notes: `${OFFER.scorecard.publicName} request (hero)`,
        source: 'assessment',
      })
      .returning()

    if (lead) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)
      
      // Confirm to the person who submitted the form (SES guard, tx). The
      // template takes no submitted text (docs/email/SES-RULES.md P6).
      await sendScorecardConfirmation({ leadId: lead.id, email })
      
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead)
    }
  } catch (err) {
    console.error('[assessment-hero] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  try {
    await captureServerEvent(email.toLowerCase(), 'assessment_submitted', {
      website,
      surface: 'hero',
    })
  } catch (err) {
    console.error('[assessment-hero] posthog failed', err)
  }

  return { status: 'success', email, website }
}

/**
 * Durable scorecard intake (1ae2369). Saves the lead, the case and its jobs in
 * one transaction, then (after commit) alerts Jason and records the same
 * PostHog event as the legacy form (B6). It never sends the legacy owner
 * confirmation or the tag-writing CRM sync (B7): the owner email comes from
 * the outbox, and the CRM job does a strict email-only upsert.
 */
export async function submitScorecardIntake(prev: AssessmentState, formData: FormData): Promise<AssessmentState> {
  // A page rendered before the switches changed must still never drop a lead.
  if (!isAssessmentIntakeReady()) return submitAssessment(prev, formData)
  if (formData.get('company_website')) return { status: 'success', email: 'ok', website: 'ok', resultUrl: '/assessment' }
  let result: Awaited<ReturnType<typeof createAssessment>>
  try {
    if (!isLocalAssessmentChallengeBypass()) {
      const challenge = await verifyAssessmentChallenge(formData.get('cf-turnstile-response'))
      if (!challenge.ok) return { status: 'error', error: 'Please complete the verification and try again. If it has expired, refresh the verification first.' }
    }
    const attribution = pickAttributionFromRecord(Object.fromEntries(ATTRIBUTION_FIELDS.map((key) => [key, formData.get(key)])))
    // Phase 1 (D7): reminders are off, so a reminder request is ignored even
    // if a crafted form sends one; no consent email can be queued.
    const remindersEnabled = process.env.SG_ASSESSMENT_REMINDERS_ENABLED === 'true'
    result = await createAssessment({
      requestKey: formData.get('requestKey') || randomUUID(),
      website: formData.get('website'),
      name: formData.get('name'),
      email: formData.get('email'),
      businessName: formData.get('businessName') || undefined,
      reminderConsent: remindersEnabled && ['on', 'true'].includes(String(formData.get('reminderConsent'))),
      attribution,
    })
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        status: 'error',
        error: 'Check the fields below.',
        fieldErrors: Object.fromEntries(
          Object.entries(error.flatten().fieldErrors).filter((entry): entry is [string, string[]] => Boolean(entry[1]))
        ),
      }
    }
    const message = error instanceof Error ? error.message : ''
    return {
      status: 'error',
      error: message.startsWith('Please use') ? message : 'We could not queue your scorecard. Please check the website address and try again shortly.',
    }
  }

  if (result.lead) {
    try {
      await notifyNewLead(result.lead)
    } catch (err) {
      console.error('[assessment-intake] lead alert failed', err)
    }
    try {
      // Keep main's server-side surface values ('assessment' for /assessment
      // and the homepage #scan form, 'hero' for the hero) so existing PostHog
      // insights filtered on them keep counting (D1: machine keys stay). The
      // finer form placement goes in its own property.
      const formSurface = String(formData.get('surface') || 'page')
      await captureServerEvent(result.email, 'assessment_submitted', {
        website: new URL(result.website).hostname,
        surface: formSurface === 'hero' ? 'hero' : 'assessment',
        form_surface: formSurface,
        intake: 'durable',
        offer: OFFER.scorecard.analyticsOffer,
      })
    } catch (err) {
      console.error('[assessment-intake] posthog failed', err)
    }
  }

  return { status: 'success', email: result.email, website: new URL(result.website).hostname, resultUrl: result.resultUrl }
}
