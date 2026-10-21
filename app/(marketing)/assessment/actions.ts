'use server'

import { after } from 'next/server'
import { redirect } from 'next/navigation'
import { eq, sql } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { db } from '@/db'
import { leads, type Lead } from '@/db/schema'
import { notifyNewLead, sendScorecardConfirmation } from '@/lib/leads/notify'
import { assessmentSchema } from '@/lib/leads/assessment-schema'
import { buildBookingRedirectUrl } from '@/lib/marketing/booking'
import {
  captureIdentifiedServerEvent,
  parseHiddenField,
  parseVisitorDistinctId,
} from '@/lib/analytics/posthog-server'
import {
  buildAssessmentSubmittedProperties,
  type AssessmentSurface,
} from '@/lib/analytics/events'
import {
  FIRST_TOUCH_COOKIE,
  parseFirstTouch,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { enqueueScorecardAutoflow } from '@/lib/scorecard/autoflow/runner'
import { sendScorecardFormAlert } from '@/lib/leads/scorecard-form-alert'

export type AssessmentState =
  | { status: 'success'; email: string; website: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

const SURFACES = new Set<AssessmentSurface>(['page', 'landing', 'hero', 'assessment', 'start'])

/** Omit `attribution` — staged migration 0004 may not be on prod Postgres. */
const LEAD_RETURNING = {
  id: leads.id,
  createdAt: leads.createdAt,
  name: leads.name,
  email: leads.email,
  phone: leads.phone,
  websiteUrl: leads.websiteUrl,
  businessName: leads.businessName,
  businessType: leads.businessType,
  notes: leads.notes,
  source: leads.source,
  status: leads.status,
}

function isPreviewDeploy(): boolean {
  return process.env.VERCEL_ENV === 'preview'
}

function readSurface(formData: FormData, fallback: AssessmentSurface): AssessmentSurface {
  const raw = String(formData.get('surface') || fallback)
  return SURFACES.has(raw as AssessmentSurface) ? (raw as AssessmentSurface) : fallback
}

function readSmsConsent(formData: FormData): boolean {
  const raw = String(formData.get('smsConsent') || '').toLowerCase()
  return raw === 'on' || raw === 'true' || raw === '1' || raw === 'yes'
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

async function isRecentDuplicate(email: string, website: string): Promise<boolean> {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
    const [row] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(
        sql`lower(${leads.email}) = ${email.toLowerCase()} 
        AND lower(${leads.websiteUrl}) = ${`https://${website}`.toLowerCase()}
        AND ${leads.createdAt} >= ${tenMinutesAgo.toISOString()}`
      )
      .limit(1)
    return Boolean(row)
  } catch (err) {
    console.error('[assessment] duplicate lookup failed', err)
    return false
  }
}

async function persistAttribution(leadId: string, attribution: FirstTouchAttribution): Promise<void> {
  try {
    await db.update(leads).set({ attribution }).where(eq(leads.id, leadId))
  } catch (err) {
    console.error('[assessment] attribution persist skipped (0004 not applied?)', {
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
  const firstTouch = await readSubmittedFirstTouch(opts.formData)
  if (opts.lead && firstTouch) await persistAttribution(opts.lead.id, firstTouch)

  try {
    await captureIdentifiedServerEvent({
      visitorDistinctId: parseVisitorDistinctId(opts.formData.get('ph_distinct_id')),
      email: opts.email,
      leadId: opts.lead?.id,
      event: 'assessment_submitted',
      properties: buildAssessmentSubmittedProperties({
        leadId: opts.lead?.id,
        domain: opts.website,
        surface: opts.surface,
        isRepeatEmail: opts.isRepeatEmail,
        sessionId: parseHiddenField(opts.formData.get('ph_session_id')),
        currentUrl: parseHiddenField(opts.formData.get('ph_current_url'), 2000),
        firstTouch,
      }),
    })
  } catch (err) {
    console.error('[assessment] posthog failed', err)
  }
}

function scheduleLeadSideEffects(opts: {
  lead: Lead
  website: string
  surface: AssessmentSurface
  formData: FormData
  isRepeatEmail: boolean
}): void {
  const { lead, website, surface, formData, isRepeatEmail: repeat } = opts
  const preview = isPreviewDeploy()
  after(async () => {
    if (preview) {
      console.log('[assessment] preview mode - skipping email and GHL sync', {
        leadId: lead.id,
        email: lead.email,
      })
    } else {
      try {
        await notifyNewLead(lead)
      } catch (err) {
        console.error('[assessment] notify failed', err)
      }
      try {
        await sendScorecardConfirmation({
          email: lead.email,
          name: lead.name,
          website,
          leadId: lead.id,
        })
      } catch (err) {
        console.error('[assessment] confirmation email failed', err)
      }
      try {
        const ghl = await syncMarketingLeadToGhl(lead)
        if (ghl.synced) {
          console.log('[ghl-lead-sync] ok', { leadId: lead.id, contactId: ghl.contactId })
        } else {
          console.log('[ghl-lead-sync] skipped', { leadId: lead.id, reason: ghl.reason })
        }
      } catch (err) {
        console.error('[assessment] ghl sync failed', err)
      }
    }
    try {
      await recordAssessmentAnalytics({
        lead,
        email: lead.email,
        website,
        surface,
        formData,
        isRepeatEmail: repeat,
      })
    } catch (err) {
      console.error('[assessment] analytics failed', err)
    }
  })
}

function parseAssessmentForm(formData: FormData) {
  return assessmentSchema.safeParse({
    website: formData.get('website'),
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    businessName: formData.get('businessName'),
    businessType: formData.get('businessType'),
    smsConsent: readSmsConsent(formData),
  })
}

export async function submitAssessment(
  _prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  if (formData.get('company_website')) {
    redirect('/book')
  }

  const parsed = parseAssessmentForm(formData)

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'A couple of fields need attention.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { website, name, email, phone, businessName, businessType, smsConsent } = parsed.data
  const surface = readSurface(formData, 'assessment')
  const notes = [
    'Job Leak Assessment request',
    surface === 'hero' || surface === 'start' ? `(${surface})` : '',
    smsConsent
      ? 'SMS consent: yes — may text once with score.'
      : 'SMS consent: not given.',
  ]
    .filter(Boolean)
    .join(' ')

  const bookUrl = buildBookingRedirectUrl({
    name,
    email,
    phone,
    trade: businessType,
    website,
  })

  if (isPreviewDeploy()) {
    console.log('[assessment] preview skip persist', { website, email, surface })
    redirect(bookUrl)
  }

  const duplicate = await isRecentDuplicate(email, website)
  if (duplicate) {
    console.log('[assessment] duplicate submission within 10 minutes', { website, email })
    redirect(bookUrl)
  }

  const repeat = await isRepeatEmail(email)
  let lead: Lead | undefined

  try {
    const [inserted] = await db
      .insert(leads)
      .values({
        name,
        email,
        phone,
        websiteUrl: `https://${website}`,
        businessName,
        businessType,
        notes,
        source: 'assessment',
      })
      .returning(LEAD_RETURNING)
    lead = inserted as Lead
  } catch (err) {
    console.error('[assessment] insert failed', err)
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  if (lead) {
    scheduleLeadSideEffects({
      lead,
      website,
      surface,
      formData,
      isRepeatEmail: repeat,
    })
    try {
      enqueueScorecardAutoflow(lead)
    } catch (autoErr) {
      console.error('[assessment] scorecard autoflow enqueue failed (non-blocking)', autoErr)
    }
    after(() => {
      void sendScorecardFormAlert({
        name: lead.name,
        email: lead.email,
        company: lead.businessName,
        filledAt: lead.createdAt,
        rowId: lead.id,
      }).catch((err) => {
        console.error('[assessment] scorecard form alert failed', err)
      })
    })
  }

  redirect(bookUrl)
}

/** Same six-field capture as `submitAssessment` (hero now redirects client-side; kept for compatibility). */
export async function submitHeroAssessment(
  prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  if (!formData.get('surface')) formData.set('surface', 'hero')
  return submitAssessment(prev, formData)
}
