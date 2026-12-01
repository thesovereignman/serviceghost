'use server'

import { after } from 'next/server'
import { eq, sql } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { websiteFormWrite } from '@/lib/ghl/website-write'
import { db } from '@/db'
import { leads, type Lead } from '@/db/schema'
import { notifyNewLead } from '@/lib/leads/notify'
import { verifiedLeadEmail } from '@/lib/email/guard'
import { sendOptInForLead } from '@/lib/email/opt-in'
import { assessmentPageSchema, assessmentSchema } from '@/lib/leads/assessment-schema'
import { buildBookingRedirectUrl } from '@/lib/marketing/booking'
import { buildEpicAttribution, epicAttributionNote, EPIC_THANKS_PATH } from '@/lib/marketing/epic'
import {
  captureIdentifiedServerEvent,
  parseHiddenField,
  parseVisitorDistinctId,
  parseVisitorSessionId,
} from '@/lib/analytics/posthog-server'
import {
  ASSESSMENT_PAGE_VARIANT,
  buildAssessmentSubmittedProperties,
  EVENT,
  type AssessmentSurface,
} from '@/lib/analytics/events'
import {
  FIRST_TOUCH_COOKIE,
  parseFirstTouch,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'
import { enqueueScorecardAutoflow } from '@/lib/scorecard/autoflow/runner'
import { sendScorecardFormAlert } from '@/lib/leads/scorecard-form-alert'
import { requestHasOptionalTrackingConsent } from '@/lib/analytics/consent-server'
import { readMetaRequestContext, sendConfirmedMetaEvent, type MetaRequestContext } from '@/lib/analytics/meta-server'
import {
  evaluateEarlyGate,
  evaluateEmailRateLimit,
  scoreLeadContent,
} from '@/lib/leads/spam-gate'

export type AssessmentState =
  | { status: 'success'; bookUrl: string; leadId?: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

const SURFACES = new Set<AssessmentSurface>(['page', 'landing', 'hero', 'assessment', 'start', 'epic'])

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

async function readEpicAttribution(formData: FormData): Promise<FirstTouchAttribution> {
  // Static page-source attribution requires no tracking. Visitor UTMs/cookies
  // retain the same affirmative consent requirement as the evergreen pipeline.
  if (!(await requestHasOptionalTrackingConsent())) return buildEpicAttribution()
  return buildEpicAttribution(
    parseFirstTouch(formData.get('epic_attribution')),
    await readSubmittedFirstTouch(formData),
  )
}

async function isRepeatEmail(email: string): Promise<boolean> {
  try {
    const [row] = await db
      .select({ id: leads.id })
      .from(leads)
      .where(sql`lower(${leads.email}) = ${email.toLowerCase()}`)
      .limit(1)
    return Boolean(row)
  } catch {
    console.error('[assessment] repeat-email lookup failed')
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
  } catch {
    console.error('[assessment] duplicate lookup failed')
    return false
  }
}

async function persistAttribution(leadId: string, attribution: FirstTouchAttribution): Promise<void> {
  try {
    await db.update(leads).set({ attribution }).where(eq(leads.id, leadId))
  } catch {
    console.error('[assessment] attribution persist skipped (0004 not applied?)', {
      leadId,
    })
  }
}

async function recordAssessmentAnalytics(opts: {
  lead: Lead
  surface: AssessmentSurface
  formData: FormData
  isRepeatEmail: boolean
}): Promise<void> {
  if (!(await requestHasOptionalTrackingConsent())) return
  const firstTouch = opts.surface === 'epic'
    ? await readEpicAttribution(opts.formData)
    : await readSubmittedFirstTouch(opts.formData)
  if (firstTouch) await persistAttribution(opts.lead.id, firstTouch)

  try {
    await captureIdentifiedServerEvent({
      visitorDistinctId: parseVisitorDistinctId(opts.formData.get('ph_distinct_id')),
      leadId: opts.lead.id,
      event: 'assessment_submitted',
      properties: {
        ...buildAssessmentSubmittedProperties({
          leadId: opts.lead.id,
          surface: opts.surface,
          isRepeatEmail: opts.isRepeatEmail,
          sessionId: parseVisitorSessionId(opts.formData.get('ph_session_id')),
          sessionTouch: parseFirstTouch(opts.formData.get('ph_session_campaign')),
          currentUrl: parseHiddenField(opts.formData.get('ph_current_url'), 2000),
          firstTouch,
        }),
        ...(opts.surface === 'page' ? { assessment_variant: ASSESSMENT_PAGE_VARIANT } : {}),
      },
    })
    if (opts.surface === 'epic') {
      await captureIdentifiedServerEvent({
        visitorDistinctId: parseVisitorDistinctId(opts.formData.get('ph_distinct_id')),
        leadId: opts.lead.id,
        event: EVENT.epic_scorecard_submitted,
        properties: { surface: 'epic', landing_path: '/epic' },
      })
    }
  } catch {
    console.error('[assessment] posthog failed')
  }
}

function scheduleLeadSideEffects(opts: {
  lead: Lead
  surface: AssessmentSurface
  formData: FormData
  isRepeatEmail: boolean
  metaContext: MetaRequestContext | null
}): void {
  const { lead, surface, formData, isRepeatEmail: repeat, metaContext } = opts
  const preview = isPreviewDeploy()
  after(async () => {
    if (preview) {
      console.log('[assessment] preview mode - skipping email and GHL sync', {
        leadId: lead.id,
      })
    } else {
      try {
        await notifyNewLead(lead)
      } catch {
        console.error('[assessment] notify failed')
      }
      try {
        await sendOptInForLead(lead)
      } catch {
        console.error('[assessment] confirm email failed')
      }
    }
    try {
      await recordAssessmentAnalytics({
        lead,
        surface,
        formData,
        isRepeatEmail: repeat,
      })
    } catch {
      console.error('[assessment] analytics failed')
    }
    try {
      if (!metaContext) return
      await sendConfirmedMetaEvent({
        eventName: 'Lead',
        sourceId: lead.id,
        email: lead.email,
        occurredAt: lead.createdAt,
        context: metaContext,
      })
    } catch {
      console.warn('[assessment] optional Meta delivery failed')
    }
  })
}

function parseAssessmentForm(formData: FormData, surface: AssessmentSurface) {
  if (surface === 'page') {
    return assessmentPageSchema.safeParse({
      website: formData.get('website'),
      email: formData.get('email'),
      businessType: formData.get('businessType') ?? undefined,
    })
  }
  return assessmentSchema.safeParse({
    website: formData.get('website'),
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    businessName: formData.get('businessName'),
    businessType: formData.get('businessType'),
    smsConsent: surface === 'epic' ? false : readSmsConsent(formData),
  })
}

export async function submitAssessment(
  _prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  const surface = readSurface(formData, 'assessment')
  const epic = surface === 'epic'
  const dropUrl = epic ? EPIC_THANKS_PATH : '/book'
  const early = await evaluateEarlyGate(formData)
  if (early.decision === 'drop') return { status: 'success', bookUrl: dropUrl }
  if (early.decision === 'retry') return { status: 'error', error: early.error }

  const parsed = parseAssessmentForm(formData, surface)

  if (!parsed.success) {
    return {
      status: 'error',
      error: 'A couple of fields need attention.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const verified = await verifiedLeadEmail(parsed.data.email)
  if (!verified.ok) {
    return { status: 'error', error: verified.error, fieldErrors: verified.fieldErrors }
  }

  const { website, name, phone, businessName, businessType, smsConsent } = parsed.data
  const email = verified.email

  const emailGate = await evaluateEmailRateLimit(email)
  if (emailGate.decision === 'drop') {
    return { status: 'success', bookUrl: epic ? EPIC_THANKS_PATH : '/book' }
  }
  const content = scoreLeadContent({ name, company: businessName })
  const leadStatus = content.status

  const campaignAttribution = epic ? await readEpicAttribution(formData) : null
  const notes = [
    'Job Leak Assessment request',
    surface === 'hero' || surface === 'start' ? `(${surface})` : '',
    surface === 'page' ? 'Contact name and mobile not requested; reply by email.' : '',
    smsConsent
      ? 'SMS consent: yes — may text once with score.'
      : 'SMS consent: not given.',
    campaignAttribution ? epicAttributionNote(campaignAttribution) : '',
  ]
    .filter(Boolean)
    .join(' ')

  const bookUrl = epic ? EPIC_THANKS_PATH : surface === 'page' ? '/book' : buildBookingRedirectUrl({
    name,
    email,
    phone: phone ?? '',
    trade: businessType ?? '',
    website,
  })

  if (isPreviewDeploy()) {
    if (epic) {
      return { status: 'error', error: 'This preview does not accept scorecard requests. No request has been saved.' }
    }
    console.log('[assessment] preview skip persist', { surface })
    return { status: 'success', bookUrl }
  }

  const duplicate = await isRecentDuplicate(email, website)
  if (duplicate) {
    console.log('[assessment] duplicate submission within 10 minutes')
    return { status: 'success', bookUrl }
  }

  const repeat = await isRepeatEmail(email)
  let lead: Lead | undefined

  try {
    const values = {
      name,
      email,
      phone,
      websiteUrl: `https://${website}`,
      businessName,
      businessType,
      notes,
      source: 'assessment' as const,
      status: leadStatus,
    }
    const insert = (writer: Pick<typeof db, 'insert' | 'update'>) =>
      writer.insert(leads).values(values).returning(LEAD_RETURNING)
    const [inserted] = leadStatus === 'spam' ? await insert(db) : await websiteFormWrite(insert)
    lead = inserted as Lead
    if (epic && !lead) throw new Error('No persisted lead')
  } catch {
    console.error('[assessment] insert failed')
    return {
      status: 'error',
      error: 'Something went wrong on our end — please try again in a minute.',
    }
  }

  if (lead && leadStatus !== 'spam') {
    let metaContext: MetaRequestContext | null = null
    try {
      metaContext = await readMetaRequestContext()
    } catch {
      console.warn('[assessment] optional Meta context unavailable')
    }
    scheduleLeadSideEffects({
      lead,
      surface,
      formData,
      isRepeatEmail: repeat,
      metaContext,
    })
    try {
      enqueueScorecardAutoflow(lead)
    } catch {
      console.error('[assessment] scorecard autoflow enqueue failed (non-blocking)')
    }
    after(() => {
      void sendScorecardFormAlert({
        name: lead.name,
        email: lead.email,
        company: lead.businessName,
        filledAt: lead.createdAt,
        rowId: lead.id,
      }).catch(() => {
        console.error('[assessment] scorecard form alert failed')
      })
    })
  }

  // A persisted UUID is the sole trigger for the browser Lead fallback. CAPI
  // uses this same ID for deduplication when a server token is configured.
  return { status: 'success', bookUrl, leadId: lead?.id }
}

/** Same six-field capture as `submitAssessment` (hero now redirects client-side; kept for compatibility). */
export async function submitHeroAssessment(
  prev: AssessmentState,
  formData: FormData
): Promise<AssessmentState> {
  if (!formData.get('surface')) formData.set('surface', 'hero')
  return submitAssessment(prev, formData)
}
