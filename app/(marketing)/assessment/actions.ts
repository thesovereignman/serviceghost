'use server'

import { z } from 'zod'
import { eq, sql } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { db } from '@/db'
import { leads, type Lead } from '@/db/schema'
import { notifyNewLead, sendScorecardConfirmation } from '@/lib/leads/notify'
import {
  buildAssessmentSubmittedProperties,
  leadAliasId,
  normalizeEmail,
  type AssessmentSurface,
} from '@/lib/analytics/events'
import { aliasServer, identifyServer, trackServer } from '@/lib/analytics/posthog-server'
import {
  FIRST_TOUCH_COOKIE,
  parseFirstTouch,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { enqueueScorecardAutoflow } from '@/lib/scorecard/autoflow/runner'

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
  | { status: 'success'; email: string; website: string; leadId?: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

const SURFACES = new Set<AssessmentSurface>(['page', 'landing', 'hero', 'assessment'])

function readSurface(formData: FormData, fallback: AssessmentSurface): AssessmentSurface {
  const raw = String(formData.get('surface') || fallback)
  return SURFACES.has(raw as AssessmentSurface) ? (raw as AssessmentSurface) : fallback
}

function readHidden(formData: FormData, name: string): string | undefined {
  const value = String(formData.get(name) || '').trim()
  return value || undefined
}

async function readSubmittedFirstTouch(formData: FormData): Promise<FirstTouchAttribution | null> {
  const fromField = parseFirstTouch(formData.get('sg_ft'))
  if (fromField) return fromField
  try {
    const store = await cookies()
    return parseFirstTouch(store.get(FIRST_TOUCH_COOKIE)?.value)
  } catch {
    return null
  }
}

async function isRepeatEmail(email: string): Promise<boolean> {
  try {
    const [row] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(sql`lower(${leads.email}) = ${email.toLowerCase()}`)
      .limit(1)
    return Boolean(row)
  } catch (err) {
    console.error('[assessment] repeat-email lookup failed', err)
    return false
  }
}

async function persistAttribution(leadId: string, attribution: FirstTouchAttribution): Promise<void> {
  try {
    await db.update(leads).set({ attribution }).where(eq(leads.id, leadId))
  } catch (err) {
    console.error('[assessment] attribution persist skipped (migration not applied?)', {
      leadId,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }
}

async function recordAssessmentAnalytics(opts: {
  lead: Lead | undefined
  email: string
  website: string
  surface: AssessmentSurface
  formData: FormData
  isRepeatEmail: boolean
}): Promise<void> {
  if (!opts.lead) return
  const email = normalizeEmail(opts.email)
  const firstTouch = await readSubmittedFirstTouch(opts.formData)
  const anonId = readHidden(opts.formData, 'ph_distinct_id')
  const sessionId = readHidden(opts.formData, 'ph_session_id')
  const currentUrl = readHidden(opts.formData, 'ph_current_url')

  if (firstTouch) await persistAttribution(opts.lead.id, firstTouch)

  try {
    if (anonId && anonId !== email) {
      await identifyServer(email, { $anon_distinct_id: anonId, email })
    } else {
      await identifyServer(email, { email })
    }
    await aliasServer(email, leadAliasId(opts.lead.id))
    await trackServer(
      email,
      'assessment_submitted',
      buildAssessmentSubmittedProperties({
        leadId: opts.lead.id,
        domain: opts.website,
        surface: opts.surface,
        isRepeatEmail: opts.isRepeatEmail,
        sessionId,
        currentUrl,
        firstTouch,
      })
    )
  } catch (err) {
    console.error('[assessment] posthog failed', err)
  }
}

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
  const surface = readSurface(formData, 'assessment')
  const repeat = await isRepeatEmail(email)
  const firstTouch = await readSubmittedFirstTouch(formData)
  let lead: Lead | undefined

  try {
    const [inserted] = await db
      .insert(leads)
      .values({
        name,
        email,
        websiteUrl: `https://${website}`,
        notes: 'Job Leak Assessment request',
        source: 'assessment',
      })
      .returning()
    lead = inserted

    if (lead) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)
      
      // Send customer confirmation email
      await sendScorecardConfirmation({
        email,
        name,
        website,
        leadId: lead.id,
      })
      
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead, firstTouch)

      // Scorecard 3.0 autoflow (no-op unless SCORECARD_AUTOFLOW_ENABLED=true).
      // Never throws into this catch; failures are logged inside the job.
      try {
        enqueueScorecardAutoflow(lead)
      } catch (autoErr) {
        console.error('[assessment] scorecard autoflow enqueue failed (non-blocking)', autoErr)
      }
    }
  } catch (err) {
    console.error('[assessment] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  await recordAssessmentAnalytics({
    lead,
    email,
    website,
    surface,
    formData,
    isRepeatEmail: repeat,
  })

  return { status: 'success', email, website, leadId: lead?.id }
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
  const surface = readSurface(formData, 'hero')
  const repeat = await isRepeatEmail(email)
  const firstTouch = await readSubmittedFirstTouch(formData)
  let lead: Lead | undefined

  try {
    const [inserted] = await db
      .insert(leads)
      .values({
        name: displayName,
        email,
        websiteUrl: `https://${website}`,
        notes: 'Job Leak Assessment (hero)',
        source: 'assessment',
      })
      .returning()
    lead = inserted

    if (lead) {
      // Notify Jason (internal notification)
      await notifyNewLead(lead)
      
      // Send customer confirmation email
      await sendScorecardConfirmation({
        email,
        name: displayName,
        website,
        leadId: lead.id,
      })
      
      // Sync to GHL sales CRM (no-op if sync disabled; never throws)
      await syncMarketingLeadToGhl(lead, firstTouch)

      try {
        enqueueScorecardAutoflow(lead)
      } catch (autoErr) {
        console.error('[assessment-hero] scorecard autoflow enqueue failed (non-blocking)', autoErr)
      }
    }
  } catch (err) {
    console.error('[assessment-hero] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  await recordAssessmentAnalytics({
    lead,
    email,
    website,
    surface,
    formData,
    isRepeatEmail: repeat,
  })

  return { status: 'success', email, website, leadId: lead?.id }
}
