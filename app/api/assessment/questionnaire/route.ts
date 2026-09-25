import { isSameOriginAssessmentPost } from '@/lib/assessment/access'
import { limitedRequestText } from '@/lib/assessment/events'
import { saveAssessmentQuestionnaire } from '@/lib/assessment/repository'
export async function POST(request: Request) {
  if (!isSameOriginAssessmentPost(request)) return Response.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const input = JSON.parse(await limitedRequestText(request, 16_000))
    await saveAssessmentQuestionnaire(String(input.token || ''), input.answers)
    return Response.json({ ok: true })
  } catch { return Response.json({ error: 'Check your answers and private link.' }, { status: 400 }) }
}
