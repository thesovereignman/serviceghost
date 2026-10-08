'use server'

import { z } from 'zod'
import { db } from '@/db'
import { leads } from '@/db/schema'
import { notifyNewLead, sendScorecardConfirmation } from '@/lib/leads/notify'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { isAutoScorecardEnabled } from '@/lib/scorecard/runner'
import { env } from '@/lib/env'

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

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name,
        email,
        websiteUrl: `https://${website}`,
        notes: 'Job Leak Assessment request',
        source: 'assessment',
        scorecardJobStatus: 'queued', // Mark for auto-scorecard (if enabled)
      })
      .returning()

    if (lead) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)
      
      // Send customer confirmation email
      await sendScorecardConfirmation({
        email,
        name,
        website,
      })
      
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead)

      // Enqueue scorecard job (fire-and-forget; never blocks form response)
      enqueueScorecardJob(lead.id, website).catch((err) => {
        console.error('[assessment] scorecard enqueue failed (non-blocking)', err)
      })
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

/**
 * Enqueue a scorecard job for a lead (fire-and-forget)
 * Never blocks the form response; failures are logged but don't throw.
 */
async function enqueueScorecardJob(leadId: string, website: string): Promise<void> {
  if (!isAutoScorecardEnabled()) {
    return // Auto-scorecard is off
  }

  try {
    const response = await fetch(`${env.NEXT_PUBLIC_APP_URL}/api/scorecard/job`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.CRON_SECRET}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        leadId,
        website,
        // city and trade are optional; pipeline will infer if needed
      }),
    })

    if (!response.ok) {
      const text = await response.text().catch(() => '')
      console.error(
        `[assessment] scorecard job API returned ${response.status}: ${text.slice(0, 200)}`
      )
    } else {
      console.log(`[assessment] scorecard job enqueued for lead ${leadId}`)
    }
  } catch (err) {
    console.error('[assessment] scorecard job enqueue failed', err)
  }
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

  try {
    const [lead] = await db
      .insert(leads)
      .values({
        name: displayName,
        email,
        websiteUrl: `https://${website}`,
        notes: 'Job Leak Assessment (hero)',
        source: 'assessment',
        scorecardJobStatus: 'queued', // Mark for auto-scorecard (if enabled)
      })
      .returning()

    if (lead) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)
      
      // Send customer confirmation email
      await sendScorecardConfirmation({
        email,
        name: displayName,
        website,
      })
      
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead)

      // Enqueue scorecard job (fire-and-forget; never blocks form response)
      enqueueScorecardJob(lead.id, website).catch((err) => {
        console.error('[assessment-hero] scorecard enqueue failed (non-blocking)', err)
      })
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
