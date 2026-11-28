import {
  sessionAttributionProps,
  firstTouchEventProps,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'

/** Canon event names. One place to rename. Do not rename `$pageview`. */
export const EVENT = {
  assessment_started: 'assessment_started',
  assessment_url_entered: 'assessment_url_entered',
  assessment_submitted: 'assessment_submitted',
  cta_clicked: 'cta_clicked',
  epic_scorecard_form_started: 'epic_scorecard_form_started',
  epic_scorecard_submitted: 'epic_scorecard_submitted',
} as const

export type AnalyticsEventName = (typeof EVENT)[keyof typeof EVENT]

export type AssessmentSurface = 'page' | 'landing' | 'hero' | 'assessment' | 'start' | 'epic'

/** Separates the two-field public scorecard flow from earlier page visits. */
export const ASSESSMENT_PAGE_VARIANT = 'goodui_two_field_v1'

export type CtaClickedProps = {
  cta_id: string
  cta_text: string
  page: string
  destination: string
}

export type AssessmentSubmittedProps = {
  lead_id?: string
  surface: AssessmentSurface
  is_repeat_email?: boolean
  $session_id?: string
  $current_url?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_content?: string
  utm_term?: string
  gclid?: string
  fbclid?: string
}

export function leadAliasId(leadId: string): string {
  return `lead_${leadId}`
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function assessmentPageUrl(raw: string | null | undefined): string | undefined {
  if (!raw) return undefined
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || !['serviceghost.ai', 'www.serviceghost.ai'].includes(url.hostname)) return undefined
    if (!['/assessment', '/assessment/start', '/epic'].includes(url.pathname)) return undefined
    return `https://serviceghost.ai${url.pathname}`
  } catch {
    return undefined
  }
}

export function buildAssessmentSubmittedProperties(input: {
  leadId?: string
  surface: AssessmentSurface
  isRepeatEmail?: boolean
  sessionId?: string | null
  currentUrl?: string | null
  firstTouch?: FirstTouchAttribution | null
  sessionTouch?: FirstTouchAttribution | null
}): AssessmentSubmittedProps {
  const props: AssessmentSubmittedProps = {
    surface: input.surface,
    ...firstTouchEventProps(input.firstTouch),
  }
  if (input.leadId) props.lead_id = input.leadId
  if (typeof input.isRepeatEmail === 'boolean') props.is_repeat_email = input.isRepeatEmail
  if (input.sessionId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(input.sessionId)) {
    props.$session_id = input.sessionId
    Object.assign(props, sessionAttributionProps(input.sessionTouch))
  }
  const currentUrl = assessmentPageUrl(input.currentUrl)
  if (currentUrl) props.$current_url = currentUrl
  return props
}

export function buildCtaClickedProperties(input: {
  ctaId: string
  ctaText: string
  page: string
  destination: string
}): CtaClickedProps {
  return {
    cta_id: input.ctaId,
    cta_text: input.ctaText,
    page: input.page,
    destination: input.destination,
  }
}
