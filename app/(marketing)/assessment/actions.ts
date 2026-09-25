'use server'

import { randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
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
import { checkIntakeEmail, INTAKE_EMAIL_MESSAGES, intakeEmailProblem } from '@/lib/intake/address'
import { intakeIpHash } from '@/lib/intake/client-ip'
import { IntakeLimitError, reserveIntakeSlot, type IntakeDecision } from '@/lib/intake/limits'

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
    .trim()
    // P7 at collection: role addresses and disposable domains (MX is checked below).
    .superRefine((value, context) => {
      const problem = intakeEmailProblem(value)
      if (problem && problem !== 'syntax') context.addIssue({ code: z.ZodIssueCode.custom, message: INTAKE_EMAIL_MESSAGES[problem] })
    }),
})

export type AssessmentState =
  | { status: 'success'; email: string; website: string; resultUrl?: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

/** The keyed client-IP hash for the per-IP intake cap; null outside a request or off Vercel. */
async function requestIpHash(): Promise<string | null> {
  try {
    return intakeIpHash(await headers())
  } catch {
    return null
  }
}

/**
 * main's live legacy capture (lead, staff alert, owner confirmation, sales-CRM
 * sync) with the public-form rules of docs/email/SES-RULES.md P6, P7 and P19:
 *
 * - the address domain must publish MX; a failed lookup keeps the lead and
 *   alerts staff but sends no owner email (review, not accept);
 * - per-IP and per-recipient-domain daily caps refuse the submission;
 * - a repeat from the same address within 24 hours keeps the lead but sends
 *   no second alert, confirmation or CRM sync;
 * - if the intake counters are unavailable (for example migration 0006 not
 *   applied), the lead is still saved and staff are alerted, but no owner
 *   email is sent.
 */
async function captureLegacyLead(params: { website: string; name: string; email: string; notes: string; surface: 'assessment' | 'hero' }): Promise<AssessmentState> {
  const log = params.surface === 'hero' ? '[assessment-hero]' : '[assessment]'
  const address = await checkIntakeEmail(params.email)
  if (!address.ok) {
    // The hero form shows only the top-line error; the page form shows field errors.
    return { status: 'error', error: params.surface === 'hero' ? address.message : 'A couple of fields need attention.', fieldErrors: { email: [address.message] } }
  }
  const email = address.email
  let slot: IntakeDecision | { outcome: 'unavailable' }
  try {
    slot = await reserveIntakeSlot({ surface: 'legacy_form', ipHash: await requestIpHash(), recipient: email, dedupeRecipient: true })
  } catch (err) {
    console.error(`${log} intake limits unavailable`, err instanceof Error ? err.name : 'error')
    slot = { outcome: 'unavailable' }
  }
  if (slot.outcome === 'refused') return { status: 'error', error: new IntakeLimitError(slot.reason).message }
  const duplicate = slot.outcome === 'duplicate'
  const review = address.mx === 'unverified' || slot.outcome === 'unavailable'
  const notes = duplicate
    ? `${params.notes}; repeat request within 24 hours, no alert or owner email sent`
    : review
      ? `${params.notes}; email not verified (${address.mx === 'unverified' ? 'MX lookup failed' : 'intake limits unavailable'}), owner confirmation not sent`
      : params.notes

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: params.name,
        email,
        websiteUrl: `https://${params.website}`,
        notes,
        source: 'assessment',
      })
      .returning()

    if (lead && !duplicate) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)

      // Confirm to the person who submitted the form (SES guard, tx). The
      // template takes no submitted text (docs/email/SES-RULES.md P6). An
      // unverified address gets nothing until someone has reviewed it (P7).
      if (!review) await sendScorecardConfirmation({ leadId: lead.id, email })

      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead)
    }
  } catch (err) {
    console.error(`${log} insert failed`, err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  if (!duplicate) {
    try {
      await captureServerEvent(email, 'assessment_submitted', {
        website: params.website,
        surface: params.surface,
      })
    } catch (err) {
      console.error(`${log} posthog failed`, err)
    }
  }

  return { status: 'success', email, website: params.website }
}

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
  return captureLegacyLead({ website, name, email, notes: `${OFFER.scorecard.publicName} request`, surface: 'assessment' })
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
  return captureLegacyLead({ website, name: displayName, email, notes: `${OFFER.scorecard.publicName} request (hero)`, surface: 'hero' })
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
    }, { ipHash: await requestIpHash() })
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
      error: error instanceof IntakeLimitError || message.startsWith('Please use') ? message : 'We could not queue your scorecard. Please check the website address and try again shortly.',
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
