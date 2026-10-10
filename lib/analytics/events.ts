import {
  firstTouchUtmProps,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'

/** Canon event names. One place to rename. Do not rename `$pageview`. */
export const EVENT = {
  assessment_started: 'assessment_started',
  assessment_url_entered: 'assessment_url_entered',
  assessment_submitted: 'assessment_submitted',
  cta_clicked: 'cta_clicked',
  launch_call_booked: 'launch_call_booked',
} as const

export type AnalyticsEventName = (typeof EVENT)[keyof typeof EVENT]

export type AssessmentSurface = 'page' | 'landing' | 'hero' | 'assessment' | 'start'

export type CtaClickedProps = {
  cta_id: string
  cta_text: string
  page: string
  destination: string
}

export type AssessmentSubmittedProps = {
  lead_id?: string
  domain: string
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

export function buildAssessmentSubmittedProperties(input: {
  leadId?: string
  domain: string
  surface: AssessmentSurface
  isRepeatEmail?: boolean
  sessionId?: string | null
  currentUrl?: string | null
  firstTouch?: FirstTouchAttribution | null
}): AssessmentSubmittedProps {
  const props: AssessmentSubmittedProps = {
    domain: input.domain,
    surface: input.surface,
    ...firstTouchUtmProps(input.firstTouch),
  }
  if (input.leadId) props.lead_id = input.leadId
  if (typeof input.isRepeatEmail === 'boolean') props.is_repeat_email = input.isRepeatEmail
  if (input.sessionId) props.$session_id = input.sessionId
  if (input.currentUrl) props.$current_url = input.currentUrl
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
