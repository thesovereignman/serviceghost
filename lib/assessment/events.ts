import { createHash, createHmac, timingSafeEqual, verify } from 'node:crypto'
import { z } from 'zod'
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
const snsEnvelope = z.object({ Type: z.literal('Notification'), MessageId: string, TopicArn: string, Message: z.string().max(750_000) })
const sesSchema = z.object({ eventType: z.string().optional(), notificationType: z.string().optional(),
  mail: z.object({ messageId: string, timestamp: z.string(), tags: z.record(z.array(z.string())).optional() }),
  bounce: z.object({ bounceType: z.string(), timestamp: z.string().optional() }).optional(),
  complaint: z.object({ timestamp: z.string().optional() }).optional(), delivery: z.object({ timestamp: z.string().optional() }).optional(),
})
/** Call only on the dedicated SQS queue protected by its exact SNS-topic policy.
 * No public route accepts an unsigned SNS body. Unknown/malformed events remain
 * in the queue for retry and eventually the dead-letter queue. */
export function parseSesQueueMessage(raw: string): VerifiedAssessmentEvent | null {
  const envelope = snsEnvelope.parse(JSON.parse(raw))
  const topics = ['ses-bounces', 'ses-complaints', 'ses-deliveries'].map(n => `arn:aws:sns:us-west-2:195458690489:${n}`)
  if (!topics.includes(envelope.TopicArn)) throw new Error('Unapproved SES topic')
  const payload: unknown = JSON.parse(envelope.Message)
  // Shared SES topics also carry unrelated campaigns. Identify our campaign
  // before validating its event details, but never discard malformed events
  // bearing our campaign tag as if they were harmless unrelated traffic.
  const tags = z.object({ mail: z.object({ tags: z.record(z.array(z.string())).optional() }) }).parse(payload).mail.tags || {}
  if (!tags.campaign_id?.includes('sg-business-leak-v1')) return null
  if (tags.campaign_id.length !== 1 || tags.brand?.length !== 1 || tags.brand[0] !== 'service-ghost') throw new Error('Malformed assessment campaign tags')
  const data = sesSchema.parse(payload)
  if (data.eventType && data.notificationType && data.eventType !== data.notificationType) throw new Error('Conflicting SES event types')
  const kind = data.eventType || data.notificationType
  let type: VerifiedAssessmentEvent['type']
  if (kind === 'Bounce') {
    if (!data.bounce || !['Permanent', 'Transient', 'Undetermined'].includes(data.bounce.bounceType)) throw new Error('Malformed SES bounce')
    if (data.bounce.bounceType !== 'Permanent') return null
    type = 'bounce'
  } else if (kind === 'Complaint') {
    if (!data.complaint) throw new Error('Malformed SES complaint')
    type = 'complaint'
  } else if (kind === 'Delivery') {
    if (!data.delivery) throw new Error('Malformed SES delivery')
    type = 'delivery'
  } else if (['Send', 'Open', 'Click', 'DeliveryDelay', 'Subscription'].includes(kind || '')) return null
  else throw new Error('Unsupported assessment SES event')
  const occurred = data.bounce?.timestamp || data.complaint?.timestamp || data.delivery?.timestamp || data.mail.timestamp
  if (!Number.isFinite(Date.parse(occurred))) throw new Error('Invalid SES timestamp')
  const caseId = tags.case_id?.[0]
  const outboxId = tags.outbox_id?.[0]
  if (tags.case_id?.length !== 1 || !z.string().uuid().safeParse(caseId).success || tags.outbox_id?.length !== 1 || !z.string().uuid().safeParse(outboxId).success) throw new Error('Invalid assessment event identity')
  return { provider: 'ses', eventId: envelope.MessageId, type, occurredAt: new Date(occurred).toISOString(), caseId, outboxId, messageId: data.mail.messageId, metadata: { outboxId, messageKind: tags.message_kind?.[0] } }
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
