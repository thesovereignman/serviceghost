import { isSameOriginAssessmentPost } from '@/lib/assessment/access'
import { limitedRequestText } from '@/lib/assessment/events'
import { unsubscribeAssessment } from '@/lib/assessment/repository'
export async function POST(request: Request) {
  try {
    const body = await limitedRequestText(request, 2000)
    const oneClick = request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded') &&
      new URLSearchParams(body).get('List-Unsubscribe') === 'One-Click'
    if (!oneClick && !isSameOriginAssessmentPost(request)) return Response.json({ error: 'Forbidden' }, { status: 403 })
    const token = oneClick ? new URL(request.url).searchParams.get('token') : JSON.parse(body).token
    await unsubscribeAssessment(String(token || ''))
    return Response.json({ ok: true })
  } catch { return Response.json({ error: 'Unsubscribe link unavailable.' }, { status: 400 }) }
}
