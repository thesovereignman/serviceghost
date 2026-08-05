import { redirect } from 'next/navigation'

/** Legacy Wave 0 path — Aug handoff route is /assessment. */
export default function ScorecardRedirect() {
  redirect('/assessment')
}
