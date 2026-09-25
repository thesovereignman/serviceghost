import { isAssessmentWorkerAuthorized } from '@/lib/assessment/access'
import { consumeAssessmentEmailEvents } from '@/lib/assessment/email-events'
import { assessmentSweepDormant, sesEventQueueConfigured } from '@/lib/assessment/sweep-gate'
import { runNextAssessmentCollection, runNextAssessmentContactSync, runNextAssessmentEmail } from '@/lib/assessment/workflow'

export const maxDuration = 150
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!isAssessmentWorkerAuthorized(request)) return Response.json({ error: 'unauthorized' }, { status: 401 })
  if (assessmentSweepDormant()) {
    if (!sesEventQueueConfigured()) return Response.json({ ok: true, skipped: 'assessment_disabled' })
    // Suppressions from SES events apply to every campaign: drain them anyway.
    try {
      return Response.json({ ok: true, skipped: 'assessment_disabled', events: await consumeAssessmentEmailEvents() })
    } catch {
      return Response.json({ error: 'assessment_sweep_failed' }, { status: 500 })
    }
  }
  try {
    const events = await consumeAssessmentEmailEvents()
    const collection = await runNextAssessmentCollection()
    const contact = await runNextAssessmentContactSync()
    const email = events.configured && events.drained ? await runNextAssessmentEmail() : null
    return Response.json({ ok: true, events, collection, contact, email, mailBlocked: !events.configured || !events.drained })
  } catch {
    return Response.json({ error: 'assessment_sweep_failed' }, { status: 500 })
  }
}
export const POST = GET
