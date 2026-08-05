import { redirect } from 'next/navigation'

/**
 * Content GTM alias — SCORECARD / reels CTA → Job Leak Assessment.
 * Keep this path stable for YouTube/reel links (`docs/CONTENT-SCORECARD-GTM.md`).
 */
export default function ScorecardRedirect() {
  redirect('/assessment')
}
