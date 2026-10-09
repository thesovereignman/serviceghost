/**
 * Closing-flow copy. No em dashes. No invented numbers or testimonials.
 *
 * StoryBrand slots that need Jason's words live here as marked placeholders.
 * Do not replace them with guessed copy.
 */

export const CLOSING_CTA_HEADLINE = 'Fix My Leaks with Jason'
export const CLOSING_CTA_SUBLINE_FREE = '15 minutes, no obligation'
export const CLOSING_CTA_SUBLINE_PAID_197 =
  '$197, credited toward Ghost System within 30 days'

export const CLOSING_UNLOCK_LINK_LABEL =
  'Or unlock the full report for $97 (credited toward Ghost System, $4,997, within 30 days)'

export const CLOSING_QUALIFY_TITLE = 'Three quick questions before we book'
export const CLOSING_QUALIFY_HINT = 'Required so Jason can prep. Takes under a minute.'

export const CLOSING_ESTIMATE_PENDING = 'Estimate after 3 quick questions'

export const CLOSING_WALKTHROUGH_STEPS = [
  {
    title: CLOSING_CTA_HEADLINE,
    body: 'A 15 minute walkthrough of this scorecard. No pitch deck, no price list.',
  },
  {
    title: 'Walk the leaks in order',
    body: 'Jason shows what each finding means and which receipts it came from.',
  },
  {
    title: 'Leave with what to fix first',
    body: 'You get a first fix, in writing, from the same order as this report.',
  },
] as const

/**
 * StoryBrand slots (H5 / K4 / S3 / S4 / S9). Jason's words only.
 * Rendered as marked placeholders when the closing flow is on. Never invent.
 */
export const STORYBRAND_SLOTS = {
  controllingIdea: '[JASON: controlling idea, pending approval]',
  feelingLine: '[JASON: one feeling line, pending approval]',
  successPicture:
    '[JASON: success picture, 2-3 after results, pending approval. No invented numbers.]',
} as const

export const TRADE_OPTIONS = [
  { value: 'roofing', label: 'Roofing' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'other_home_service', label: 'Other home service' },
] as const

export const CALL_BUCKETS = [
  { value: 'under_50', label: 'Under 50' },
  { value: '50_to_150', label: '50 to 150' },
  { value: '150_to_400', label: '150 to 400' },
  { value: '400_plus', label: '400+' },
] as const

export const SPEND_BUCKETS = [
  { value: 'under_1k', label: 'Under $1k' },
  { value: '1k_to_3k', label: '$1k to $3k' },
  { value: '3k_to_10k', label: '$3k to $10k' },
  { value: '10k_plus', label: '$10k+' },
] as const

export type TradeValue = (typeof TRADE_OPTIONS)[number]['value']
export type CallBucket = (typeof CALL_BUCKETS)[number]['value']
export type SpendBucket = (typeof SPEND_BUCKETS)[number]['value']

export const CLOSING_VARIANT_FREE = 'free_call'
export const CLOSING_VARIANT_PAID = 'paid_197'
export const CLOSING_FLAG_KEY = 'closing-call-variant'

export type ClosingVariant = typeof CLOSING_VARIANT_FREE | typeof CLOSING_VARIANT_PAID

export function ctaSubline(variant: ClosingVariant): string {
  return variant === CLOSING_VARIANT_PAID
    ? CLOSING_CTA_SUBLINE_PAID_197
    : CLOSING_CTA_SUBLINE_FREE
}

export const DEFAULT_GHL_QUALIFY_FIELD_KEYS = {
  trade: 'trade',
  monthly_inbound_calls: 'monthly_inbound_calls',
  monthly_lead_spend: 'monthly_lead_spend',
  closing_variant: 'closing_variant',
  scorecard_url: 'scorecard_url',
} as const
