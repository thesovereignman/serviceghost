import {
  firstTouchUtmProps,
  type FirstTouchAttribution,
} from '@/lib/analytics/first-touch'

export const FUNNEL_VERSION = 'paid-v1'

/** Canon event names. One place to rename. Do not rename `$pageview`. */
export const EVENT = {
  assessment_started: 'assessment_started',
  assessment_submitted: 'assessment_submitted',
  teaser_email_sent: 'teaser_email_sent',
  teaser_viewed: 'teaser_viewed',
  report_viewed: 'report_viewed',
  cta_clicked: 'cta_clicked',
  call_booking_widget_completed: 'call_booking_widget_completed',
  // Reserved for PR B / PR C — do not fire from this PR.
  unlock_checkout_started: 'unlock_checkout_started',
  report_unlocked: 'report_unlocked',
  call_checkout_started: 'call_checkout_started',
  call_paid: 'call_paid',
  call_booked: 'call_booked',
  call_held: 'call_held',
  call_no_show: 'call_no_show',
  deal_won: 'deal_won',
  closed_won: 'closed_won',
  payment_refunded: 'payment_refunded',
  cta_view: 'cta_view',
  qualify_submit: 'qualify_submit',
  booking_click: 'booking_click',
  unlock_click: 'unlock_click',
} as const

export type AnalyticsEventName = (typeof EVENT)[keyof typeof EVENT]

export type AssessmentSurface = 'page' | 'landing' | 'hero' | 'assessment'

export type CtaClickedProps = {
  cta_id: string
  cta_text: string
  page: string
  destination: string
}

export type AssessmentStartedProps = {
  surface: AssessmentSurface
}

export type AssessmentSubmittedProps = {
  lead_id: string
  domain: string
  surface: AssessmentSurface
  is_repeat_email: boolean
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

export type TeaserEmailSentProps = {
  lead_id: string
  domain: string
  trade?: string
  score?: number
  variant?: string | null
  price?: number | null
  report_cost_usd?: number
}

export type TeaserViewedProps = {
  lead_id: string
  score?: number
  variant?: string | null
  price?: number | null
  utm_medium?: string
}

export type ReportViewedProps = {
  lead_id: string
  paid: boolean
  variant?: string | null
}

export type CallBookingWidgetCompletedProps = {
  calendar_id?: string
  lead_id?: string
}

export type ClosingFunnelProps = {
  variant: string
  lead_id: string
  prospect_id: string
  placement: string
}

export type EventProps = {
  assessment_started: AssessmentStartedProps
  assessment_submitted: AssessmentSubmittedProps
  teaser_email_sent: TeaserEmailSentProps
  teaser_viewed: TeaserViewedProps
  report_viewed: ReportViewedProps
  cta_clicked: CtaClickedProps
  call_booking_widget_completed: CallBookingWidgetCompletedProps
  cta_view: ClosingFunnelProps
  qualify_submit: ClosingFunnelProps
  booking_click: ClosingFunnelProps
  unlock_click: ClosingFunnelProps
  call_booked: ClosingFunnelProps
  closed_won: ClosingFunnelProps
}

export type PropertyValue = string | number | boolean | null | undefined

export function leadAliasId(leadId: string): string {
  return `lead_${leadId}`
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function buildAssessmentSubmittedProperties(input: {
  leadId: string
  domain: string
  surface: AssessmentSurface
  isRepeatEmail: boolean
  sessionId?: string | null
  currentUrl?: string | null
  firstTouch?: FirstTouchAttribution | null
}): AssessmentSubmittedProps {
  const props: AssessmentSubmittedProps = {
    lead_id: input.leadId,
    domain: input.domain,
    surface: input.surface,
    is_repeat_email: input.isRepeatEmail,
    ...firstTouchUtmProps(input.firstTouch),
  }
  if (input.sessionId) props.$session_id = input.sessionId
  if (input.currentUrl) props.$current_url = input.currentUrl
  return props
}

export function buildTeaserEmailSentProperties(input: {
  leadId: string
  domain: string
  trade?: string
  score?: number
  variant?: string | null
  price?: number | null
  reportCostUsd?: number
}): TeaserEmailSentProps {
  const props: TeaserEmailSentProps = {
    lead_id: input.leadId,
    domain: input.domain,
  }
  if (input.trade) props.trade = input.trade
  if (typeof input.score === 'number') props.score = input.score
  if (input.variant) props.variant = input.variant
  if (typeof input.price === 'number') props.price = input.price
  if (typeof input.reportCostUsd === 'number') props.report_cost_usd = input.reportCostUsd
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

