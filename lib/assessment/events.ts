import { createHash, createHmac, timingSafeEqual, verify } from 'node:crypto'
import { z } from 'zod'
import { ASSESSMENT_CAMPAIGN_IDS } from '@/lib/email/campaigns'
import { parseSesNotification, type SesEmailEvent } from '@/lib/email/events'
export type VerifiedAssessmentEvent = {
  provider: 'ghl' | 'ses' | 'reply'; eventId: string
  type: 'booking' | 'booking_cancelled' | 'reply' | 'unsubscribe' | 'bounce' | 'complaint' | 'delivery'
  occurredAt: string; locationId?: string; calendarId?: string; contactId?: string
  caseId?: string; outboxId?: string; messageId?: string; appointmentId?: string; metadata?: Record<string, unknown>
}
const GHL_KEY = '-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEAi2HR1srL4o18O8BRa7gVJY7G7bupbN3H9AwJrHCDiOg=\n-----END PUBLIC KEY-----'
const string = z.string().min(1).max(256)
const appointmentSchema = z.object({ type: z.enum(['AppointmentCreate', 'AppointmentUpdate', 'AppointmentDelete']), locationId: string,
  appointment: z.object({ id: string, calendarId: string, contactId: string, appointmentStatus: z.string().optional(), dateAdded: z.string().optional(), dateUpdated: z.string().optional() }) })
export function verifyGhlSignature(raw: string, signature: string | null, publicKey = GHL_KEY) {
  if (!signature || !/^[A-Za-z0-9+/=]+$/.test(signature)) return false
  try { const bytes = Buffer.from(signature, 'base64'); return bytes.length === 64 && verify(null, Buffer.from(raw), publicKey, bytes) } catch { return false }
}
export function parseGhlAppointment(raw: string, env: NodeJS.ProcessEnv = process.env): VerifiedAssessmentEvent {
  const data = appointmentSchema.parse(JSON.parse(raw))
  if (!env.SG_ASSESSMENT_GHL_LOCATION_ID || !env.SG_ASSESSMENT_GHL_CALENDAR_ID || data.locationId !== env.SG_ASSESSMENT_GHL_LOCATION_ID || data.appointment.calendarId !== env.SG_ASSESSMENT_GHL_CALENDAR_ID) throw new Error('Unapproved booking source')
  const appointment = data.appointment
  const occurred = appointment.dateUpdated || appointment.dateAdded
  if (!occurred || !Number.isFinite(Date.parse(occurred))) throw new Error('Missing event timestamp')
  const cancelled = data.type === 'AppointmentDelete' || ['cancelled', 'canceled', 'invalid'].includes(appointment.appointmentStatus || '')
  return { provider: 'ghl', eventId: createHash('sha256').update(raw).digest('hex'), type: cancelled ? 'booking_cancelled' : 'booking', occurredAt: new Date(occurred).toISOString(), locationId: data.locationId, calendarId: appointment.calendarId, contactId: appointment.contactId, appointmentId: appointment.id, metadata: { status: appointment.appointmentStatus || 'unknown' } }
}
/**
 * The assessment view of an SES event: the campaign's case/outbox identity.
 * Brand-wide suppression for every Service Ghost campaign happens first, in
 * the consumer (lib/assessment/email-events.ts → lib/email/store.ts).
 */
export function toAssessmentEvent(event: SesEmailEvent | null): VerifiedAssessmentEvent | null {
  if (!event || !(ASSESSMENT_CAMPAIGN_IDS as readonly string[]).includes(event.campaignId)) return null
  const caseId = event.tags.case_id?.[0]
  const outboxId = event.tags.outbox_id?.[0]
  if (event.tags.case_id?.length !== 1 || !z.string().uuid().safeParse(caseId).success || event.tags.outbox_id?.length !== 1 || !z.string().uuid().safeParse(outboxId).success) throw new Error('Invalid assessment event identity')
  return { provider: 'ses', eventId: event.eventId, type: event.type, occurredAt: event.occurredAt, caseId, outboxId, messageId: event.messageId, metadata: { outboxId, messageKind: event.tags.message_kind?.[0] } }
}
/** Call only on the dedicated SQS queue protected by its exact SNS-topic policy.
 * No public route accepts an unsigned SNS body. Messages that are not Service
 * Ghost events are null (acknowledged and ignored, P6); malformed Service
 * Ghost events throw and remain in the queue for retry and eventually the
 * dead-letter queue. */
export function parseSesQueueMessage(raw: string): VerifiedAssessmentEvent | null {
  return toAssessmentEvent(parseSesNotification(raw))
}
/** A monitored mailbox bridge signs normalized reply receipts. It must derive
 * case/message identity from In-Reply-To + stored provider IDs, never guess from
 * a sender email. No email body is stored in this application. */
export function verifyReplySignature(raw: string, timestamp: string | null, signature: string | null, secret: string | undefined, now = Date.now()) {
  if (!secret || secret.length < 32 || !timestamp || !signature || !/^\d{10,13}$/.test(timestamp) || !/^[a-f0-9]{64}$/.test(signature)) return false
  if (Math.abs(now - Number(timestamp)) > 5 * 60_000) return false
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest()
  return timingSafeEqual(expected, Buffer.from(signature, 'hex'))
}
export function parseReply(raw: string): VerifiedAssessmentEvent {
  const data = z.object({ eventId: string, occurredAt: z.string().datetime(), messageId: string }).strict().parse(JSON.parse(raw))
  return { provider: 'reply', type: 'reply', ...data }
}
export async function limitedRequestText(request: Request, maximum = 128_000) {
  if (Number(request.headers.get('content-length') || 0) > maximum) throw new Error('Request too large')
  const reader = request.body?.getReader(); if (!reader) throw new Error('Empty body')
  const chunks: Uint8Array[] = []; let size = 0
  try { while (true) { const part = await reader.read(); if (part.done) break; size += part.value.length; if (size > maximum) throw new Error('Request too large'); chunks.push(part.value) } }
  finally { await reader.cancel().catch(() => {}) }
  return Buffer.concat(chunks).toString('utf8')
}
