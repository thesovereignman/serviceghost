import { isSameOriginAssessmentPost } from '@/lib/assessment/access'
import { limitedRequestText } from '@/lib/assessment/events'
import { confirmAssessmentReminders } from '@/lib/assessment/repository'
export async function POST(request: Request) {
  if (!isSameOriginAssessmentPost(request)) return Response.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const input = JSON.parse(await limitedRequestText(request, 2000))
    return Response.json({ ok: true, ...await confirmAssessmentReminders(String(input.token || '')) })
  } catch { return Response.json({ error: 'Confirmation link unavailable.' }, { status: 400 }) }
}
