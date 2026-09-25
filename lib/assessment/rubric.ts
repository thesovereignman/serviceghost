import { WEBSITE_CHECK_IDS } from './types'
import type { AssessmentEvidence, AssessmentFinding, AssessmentPillar, CheckObservation, WebsiteAssessment, WebsiteCheck, WebsiteCheckId } from './types'

export const ASSESSMENT_PILLARS: AssessmentPillar[] = [
  { id: 'offer_conversion', name: 'Offer and conversion', scope: 'public', description: 'Public website observations; customer fit and actual conversion need owner input.' },
  { id: 'visibility_reputation', name: 'Visibility and reputation', scope: 'owner_input_required', description: 'Listing identity, review process and relevant search visibility need separate evidence.' },
  { id: 'marketing_acquisition', name: 'Marketing and acquisition', scope: 'owner_input_required', description: 'Channels, spend, qualified demand and attribution are not established by a website.' },
  { id: 'sales_follow_up', name: 'Sales and follow-up', scope: 'owner_input_required', description: 'Response ownership, pipeline and follow-up performance require owner or system reports.' },
  { id: 'operations_retention', name: 'Operations and repeat business', scope: 'owner_input_required', description: 'Capacity, economics, delivery and repeat-business processes require owner input.' },
]

const RUBRIC: Record<WebsiteCheckId, { label: string; why: string }> = {
  https: { label: 'Homepage uses HTTPS', why: 'An encrypted connection protects information sent between a visitor and the website.' },
  mobile_layout: { label: 'Mobile layout is usable', why: 'Visitors need to read the page and reach its primary action on a small screen.' },
  mobile_performance: { label: 'Measured mobile performance', why: 'A laboratory performance check can identify loading friction; it does not measure actual conversions.' },
  offering: { label: 'Service offering is stated', why: 'Visitors need to understand which service the business offers.' },
  service_area: { label: 'Service area is named', why: 'Visitors need to know whether the business serves their location.' },
  contact_action: { label: 'Homepage offers a contact action', why: 'A clear contact action gives an interested visitor a next step.' },
  contact_destination: { label: 'Contact destination is reachable', why: 'A web enquiry link should lead to an available contact or booking page.' },
  identity: { label: 'Published business name is consistent', why: 'The same declared name across collected pages helps visitors recognize the business. It does not prove legal identity or ownership.' },
  proof: { label: 'Attributed proof is published', why: 'Attributed testimonials or named projects give visitors evidence to consider; published claims are not independently verified.' },
  first_screen_action: { label: 'Primary action appears in the first mobile screen', why: 'A visible next step reduces the effort needed to start an enquiry.' },
}

function validObservation(evidence: AssessmentEvidence, observation: CheckObservation): boolean {
  const page = evidence.pages.find((item) => item.url === observation.sourceUrl)
  if (!page || observation.result === 'unknown' || !observation.id || !observation.snippet.trim()) return false
  if (!/^https?:\/\//i.test(observation.sourceUrl)) return false
  if (observation.basis === 'html' && (page.truncated || page.status !== 200 || !page.text.includes(observation.snippet))) return false
  if (['mobile_layout', 'first_screen_action'].includes(observation.checkId) && observation.basis !== 'rendered') return false
  if (['mobile_layout', 'first_screen_action'].includes(observation.checkId) && !page.rendered) return false
  if (observation.checkId === 'identity') {
    const related = evidence.pages.filter((item) => observation.relatedSourceUrls?.includes(item.url) && item.status === 200 && !item.truncated && item.declaredBusinessNames?.includes(observation.snippet) && item.text.includes(observation.snippet))
    if (new Set(related.map((item) => item.url)).size < 2) return false
  }
  if (observation.checkId === 'mobile_performance') {
    if (observation.basis !== 'pagespeed' || !Number.isFinite(observation.value) || observation.value! < 0 || observation.value! > 100) return false
  }
  // Missing HTML cannot establish absent business practices or site features.
  if (observation.result === 'fail' && observation.basis === 'html') return false
  return true
}

/** Deterministic scoring only. Source text is data, never executable instructions. */
export function scoreAssessment(evidence: AssessmentEvidence): WebsiteAssessment {
  const selected = new Map<WebsiteCheckId, CheckObservation>()
  const eligible = evidence.eligibility === 'eligible'
  const checks: WebsiteCheck[] = WEBSITE_CHECK_IDS.map((id) => {
    const candidates = eligible ? evidence.observations.filter((item) => item.checkId === id && validObservation(evidence, item)) : []
    // Conflicting evidence must be resolved, not silently averaged or ordered away.
    const conflict = new Set(candidates.map((item) => `${item.result}:${item.value ?? ''}`)).size > 1
    const observation = !conflict ? candidates[0] : undefined
    if (observation) selected.set(id, observation)
    return {
      id, label: RUBRIC[id].label,
      status: observation?.result ?? 'unknown',
      points: observation ? id === 'mobile_performance' ? Math.round(observation.value! / 10) : observation.result === 'pass' ? 10 : 0 : null,
      maxPoints: 10,
      explanation: observation?.snippet ?? (conflict ? 'Collected observations disagree; this check needs review.' : 'Not established by the evidence collected for this website.'),
      evidenceRefs: observation ? [observation.id] : [],
    }
  })
  const assessed = checks.filter((check) => check.status !== 'unknown').length
  const findings: AssessmentFinding[] = []
  const strengths: AssessmentFinding[] = []
  for (const check of checks) {
    const observation = selected.get(check.id)
    if (!observation) continue
    const item: AssessmentFinding = {
      checkId: check.id, title: check.label, observation: observation.snippet,
      whyItMatters: RUBRIC[check.id].why, sourceUrl: observation.sourceUrl, evidenceRef: observation.id,
    }
    // A performance result has graded points. Avoid calling every measured result a strength.
    if (check.status === 'fail' || (check.id === 'mobile_performance' && check.points! < 5)) findings.push(item)
    else if (check.id !== 'mobile_performance' || check.points! >= 8) strengths.push(item)
  }
  const score = assessed === WEBSITE_CHECK_IDS.length ? checks.reduce((sum, check) => sum + (check.points ?? 0), 0) : null
  const summary = !eligible
    ? 'This website needs review before a website-readiness score can be issued.'
    : score === null
      ? `${assessed} of ${WEBSITE_CHECK_IDS.length} website checks have supporting evidence. The total is withheld until every check is assessed.`
      : `Website readiness: ${score}/100 across ten equally weighted checks. This describes the website checklist, not business health or lost revenue.`
  return {
    rubricVersion: 'website-readiness-v1', collectedAt: evidence.collectedAt, score, checks,
    findings: findings.slice(0, 3), strengths: strengths.slice(0, 3),
    coverage: { assessed, total: WEBSITE_CHECK_IDS.length, unknown: WEBSITE_CHECK_IDS.length - assessed },
    summary, pillars: ASSESSMENT_PILLARS.map((pillar) => ({ ...pillar })),
  }
}
