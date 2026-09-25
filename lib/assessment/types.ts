/** Public website evidence is separate from the owner's private assessment. */
export const WEBSITE_CHECK_IDS = [
  'https', 'mobile_layout', 'mobile_performance', 'offering', 'service_area',
  'contact_action', 'contact_destination', 'identity', 'proof', 'first_screen_action',
] as const

export type WebsiteCheckId = (typeof WEBSITE_CHECK_IDS)[number]
export type CheckStatus = 'pass' | 'fail' | 'unknown'

export interface CheckObservation {
  id: string
  checkId: WebsiteCheckId
  result: CheckStatus
  /** Only observations tied to a collected page can affect the score. */
  sourceUrl: string
  snippet: string
  limitations: string[]
  /** Required for mobile_performance: a measured 0–100 lab result. */
  value?: number
  basis: 'http' | 'html' | 'rendered' | 'pagespeed'
  relatedSourceUrls?: string[]
}

export interface RenderedPageEvidence {
  viewportWidth: number
  viewportHeight: number
  scrollWidth: number
  bodyFontSize: number
  visibleTextLength: number
  firstScreenAction: string | null
  completedAt: string
}

export interface CollectedPage {
  url: string
  requestedUrl: string
  status: number | null
  collectedAt: string
  /** Sanitized plain text, never executable source HTML. */
  text: string
  title: string | null
  links: Array<{ href: string; text: string }>
  truncated: boolean
  error?: string
  declaredBusinessNames?: string[]
  rendered?: RenderedPageEvidence
}

export interface AssessmentEvidence {
  version: '1'
  websiteUrl: string
  collectedAt: string
  eligibility: 'eligible' | 'ineligible' | 'unknown'
  pages: CollectedPage[]
  observations: CheckObservation[]
  limitations: string[]
}

export interface WebsiteCheck {
  id: WebsiteCheckId
  label: string
  status: CheckStatus
  points: number | null
  maxPoints: 10
  explanation: string
  evidenceRefs: string[]
}

export interface AssessmentFinding {
  checkId: WebsiteCheckId
  title: string
  observation: string
  whyItMatters: string
  sourceUrl: string
  evidenceRef: string
}

export interface AssessmentPillar {
  id: 'offer_conversion' | 'visibility_reputation' | 'marketing_acquisition' | 'sales_follow_up' | 'operations_retention'
  name: string
  scope: 'public' | 'owner_input_required'
  description: string
}

export interface WebsiteAssessment {
  rubricVersion: 'website-readiness-v1'
  collectedAt: string
  score: number | null
  checks: WebsiteCheck[]
  findings: AssessmentFinding[]
  strengths: AssessmentFinding[]
  coverage: { assessed: number; total: number; unknown: number }
  summary: string
  pillars: AssessmentPillar[]
}
