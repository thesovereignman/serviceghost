import { limitedRequestText, parseReply, verifyReplySignature } from '@/lib/assessment/events'
import { consumeVerifiedAssessmentEvent } from '@/lib/assessment/repository'
export const runtime = 'nodejs'
export async function POST(request: Request) {
  let event
  try {
    const raw = await limitedRequestText(request, 16_000)
    if (!verifyReplySignature(raw, request.headers.get('x-sg-timestamp'), request.headers.get('x-sg-signature'), process.env.SG_ASSESSMENT_REPLY_WEBHOOK_SECRET)) return Response.json({ error: 'Invalid signature' }, { status: 401 })
    event = parseReply(raw)
  } catch { return Response.json({ error: 'Invalid reply receipt' }, { status: 400 }) }
  try { await consumeVerifiedAssessmentEvent(event); return Response.json({ received: true }) }
  catch { return Response.json({ error: 'Event could not be persisted; retry' }, { status: 503 }) }
}
