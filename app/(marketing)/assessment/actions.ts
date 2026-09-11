'use server'

import { z } from 'zod'
import { after } from 'next/server'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { ATTRIBUTION_FIELDS, formatAttributionNotes, pickAttributionFromRecord } from '@/lib/analytics/attribution'
import { FUNNEL_EVENTS } from '@/lib/analytics/funnel'
import { enqueueScorecardRun, processScorecardRun } from '@/lib/scorecard/run'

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
  | { status: 'success'; email: string; website: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitAssessment(
  _prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  if (formData.get('company_website')) {
    return { status: 'success', email: 'ok', website: 'ok' }
  }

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
  const attribution = pickAttributionFromRecord(
    Object.fromEntries(ATTRIBUTION_FIELDS.map((k) => [k, formData.get(k)]))
  )
  const attrNotes = formatAttributionNotes(attribution)
  const notes = ['Job Leak Scorecard request', attrNotes].filter(Boolean).join('\n')

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        websiteUrl: `https://${website}`,
        notes,
        source: 'assessment',
      })
      .returning()

    if (lead) {
      await notifyNewLead(lead)
      const runId = await enqueueScorecardRun(lead.id)
      if (runId) {
        after(async () => {
          try {
            await processScorecardRun(runId)
          } catch (err) {
            console.error('[assessment] scorecard worker failed', err)
          }
        })
      }
    }
  } catch (err) {
    console.error('[assessment] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  try {
    await captureServerEvent(email.toLowerCase(), FUNNEL_EVENTS.scorecard_submitted, {
      website,
      surface: 'assessment',
      trade: attribution.trade,
      geo: attribution.geo,
      problem: attribution.problem,
      landing_page: attribution.landing_page,
      campaign: attribution.latest_touch_campaign || attribution.first_touch_campaign,
      lead_source: attribution.latest_touch_source || attribution.first_touch_source,
      scorecard_variant: attribution.scorecard_variant,
      offer: 'job-leak-scorecard',
      price: 0,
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
  const attribution = pickAttributionFromRecord(
    Object.fromEntries(ATTRIBUTION_FIELDS.map((k) => [k, formData.get(k)]))
  )
  const attrNotes = formatAttributionNotes(attribution)
  const notes = ['Job Leak Scorecard (hero)', attrNotes].filter(Boolean).join('\n')

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: displayName,
        email,
        websiteUrl: `https://${website}`,
        notes,
        source: 'assessment',
      })
      .returning()

    if (lead) {
      await notifyNewLead(lead)
      const runId = await enqueueScorecardRun(lead.id)
      if (runId) {
        after(async () => {
          try {
            await processScorecardRun(runId)
          } catch (err) {
            console.error('[assessment] scorecard worker failed', err)
          }
        })
      }
    }
  } catch (err) {
    console.error('[assessment-hero] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  try {
    await captureServerEvent(email.toLowerCase(), FUNNEL_EVENTS.scorecard_submitted, {
      website,
      surface: 'hero',
      trade: attribution.trade,
      geo: attribution.geo,
      problem: attribution.problem,
      landing_page: attribution.landing_page,
      campaign: attribution.latest_touch_campaign || attribution.first_touch_campaign,
      lead_source: attribution.latest_touch_source || attribution.first_touch_source,
      scorecard_variant: attribution.scorecard_variant || 'hero',
      offer: 'job-leak-scorecard',
      price: 0,
    })
  } catch (err) {
    console.error('[assessment-hero] posthog failed', err)
  }

  return { status: 'success', email, website }
}
