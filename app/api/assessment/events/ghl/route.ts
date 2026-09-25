import { limitedRequestText, parseGhlAppointment, verifyGhlSignature } from '@/lib/assessment/events'
import { consumeVerifiedAssessmentEvent } from '@/lib/assessment/repository'
export const runtime = 'nodejs'
export async function POST(request: Request) {
  let event
  try {
    const raw = await limitedRequestText(request)
    if (!verifyGhlSignature(raw, request.headers.get('x-ghl-signature'))) return Response.json({ error: 'Invalid signature' }, { status: 401 })
    event = parseGhlAppointment(raw)
  } catch { return Response.json({ error: 'Unapproved or invalid booking event' }, { status: 400 }) }
  try { await consumeVerifiedAssessmentEvent(event); return Response.json({ received: true }) }
  catch { return Response.json({ error: 'Event could not be persisted; retry' }, { status: 503 }) }
}
