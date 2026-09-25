import { AssessmentForm } from './assessment-form'

/** Compatibility entry point; all scorecard intake uses the same consent and deduplication flow. */
export function HeroScanForm() {
  return <AssessmentForm surface="landing" />
}
