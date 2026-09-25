import { z } from 'zod'
import { normalizeEmailAddress } from './address'
import { CAMPAIGNS, isCampaignId } from './campaigns'
import { recipientHash } from './hash'

/**
 * SES event parsing for every Service Ghost campaign (docs/email/SES-RULES.md
 * U6, U7, §5 step 11). Dependency-free so it can be unit tested.
 *
 * Messages come from the dedicated SQS queue subscribed to the three shared
 * SES topics (bounces, complaints, deliveries). Those topics also carry the
 * other brands in this account, and whatever else someone publishes to them,
 * so parsing is defensive (P6):
 *  - anything that is not a Service Ghost event is not ours: null (the
 *    consumer acknowledges and ignores it). That covers non-JSON bodies, SNS
 *    messages that are not notifications, messages from other topics, plain
 *    text published to a topic, SES events without mail, and events of other
 *    brands. None of them may throw: a throw leaves the message in the queue,
 *    sends it to the dead-letter queue and closes the email dispatch gate;
 *  - an event tagged with a known Service Ghost campaign is validated strictly;
 *    malformed ones throw and stay in the queue for review (never silently
 *    dropped as if harmless), and so does a message that cannot be parsed but
 *    carries a Service Ghost marker (serviceGhostMarked);
 *  - an event tagged service-ghost with a campaign this app does not know
 *    (for example the founder's smoke campaign) still suppresses bounced or
 *    complaining recipients when it is well formed, and is otherwise ignored.
 *
 * The SNS subscriptions in infrastructure/assessment/email-events.json also
 * filter on mail.tags.brand, so other brands' events should never arrive.
 */

export type SesEmailEventType = 'bounce' | 'complaint' | 'delivery'

export interface SesEmailEvent {
  /** The SNS MessageId: unique per notification. */
  eventId: string
  type: SesEmailEventType
  campaignId: string
  /** True when campaignId is in lib/email/campaigns.ts. */
  knownCampaign: boolean
  messageId: string
  occurredAt: string
  /** Hashes of the recipients a permanent bounce or complaint names; empty for deliveries. */
  recipientHashes: string[]
  tags: Record<string, string[]>
}

export const SES_EVENT_TOPICS = ['ses-bounces', 'ses-complaints', 'ses-deliveries'].map((name) => `arn:aws:sns:us-west-2:195458690489:${name}`)

const string = z.string().min(1).max(256)
const snsEnvelope = z.object({ Type: z.literal('Notification'), MessageId: string, TopicArn: string, Message: z.string().max(750_000) })
const recipients = z.array(z.object({ emailAddress: z.string().max(320) })).max(50)
const sesSchema = z.object({
  eventType: z.string().optional(), notificationType: z.string().optional(),
  mail: z.object({ messageId: string, timestamp: z.string(), destination: z.array(z.string().max(320)).max(50).optional(), tags: z.record(z.array(z.string())).optional() }),
  bounce: z.object({ bounceType: z.string(), timestamp: z.string().optional(), bouncedRecipients: recipients.optional() }).optional(),
  complaint: z.object({ timestamp: z.string().optional(), complainedRecipients: recipients.optional() }).optional(),
  delivery: z.object({ timestamp: z.string().optional() }).optional(),
})

function hashes(addresses: string[]): string[] {
  return [...new Set(addresses.map((address) => normalizeEmailAddress(address)).filter((a): a is string => Boolean(a)).map((address) => recipientHash(address)))]
}

function strictParse(payload: unknown, envelopeId: string): SesEmailEvent | null {
  const data = sesSchema.parse(payload)
  if (data.eventType && data.notificationType && data.eventType !== data.notificationType) throw new Error('Conflicting SES event types')
  const kind = data.eventType || data.notificationType
  const tags = data.mail.tags || {}
  let type: SesEmailEventType
  let affected: string[] = []
  if (kind === 'Bounce') {
    if (!data.bounce || !['Permanent', 'Transient', 'Undetermined'].includes(data.bounce.bounceType)) throw new Error('Malformed SES bounce')
    // Only hard bounces suppress (U6); soft bounces change nothing.
    if (data.bounce.bounceType !== 'Permanent') return null
    type = 'bounce'
    affected = data.bounce.bouncedRecipients?.map((r) => r.emailAddress) ?? data.mail.destination ?? []
  } else if (kind === 'Complaint') {
    if (!data.complaint) throw new Error('Malformed SES complaint')
    type = 'complaint'
    affected = data.complaint.complainedRecipients?.map((r) => r.emailAddress) ?? data.mail.destination ?? []
  } else if (kind === 'Delivery') {
    if (!data.delivery) throw new Error('Malformed SES delivery')
    type = 'delivery'
  } else if (['Send', 'Open', 'Click', 'DeliveryDelay', 'Subscription', 'Reject', 'Rendering Failure'].includes(kind || '')) return null
  else throw new Error('Unsupported SES event')
  const occurred = data.bounce?.timestamp || data.complaint?.timestamp || data.delivery?.timestamp || data.mail.timestamp
  if (!Number.isFinite(Date.parse(occurred))) throw new Error('Invalid SES timestamp')
  const campaignId = tags.campaign_id?.[0] ?? ''
  return {
    eventId: envelopeId, type, campaignId, knownCampaign: isCampaignId(campaignId), messageId: data.mail.messageId,
    occurredAt: new Date(occurred).toISOString(), recipientHashes: type === 'delivery' ? [] : hashes(affected), tags,
  }
}

/** Campaign ids are [a-z0-9-] only, so they need no escaping in a pattern. */
const SG_MARKER = new RegExp(['service-ghost', 'serviceghostmail\\.com', '\\bsg-(?:tx|news)\\b', ...Object.keys(CAMPAIGNS)].join('|'))

/** True when an unparseable body still looks like a Service Ghost event, so it must not be dropped. */
export function serviceGhostMarked(raw: string): boolean {
  return SG_MARKER.test(raw)
}

function parseJson(raw: string): { ok: true; value: unknown } | { ok: false } {
  try { return { ok: true, value: JSON.parse(raw) } } catch { return { ok: false } }
}

/** A tag map of string arrays, or null when the shape is anything else. */
function readTags(value: unknown): Record<string, string[]> | null {
  if (value === undefined) return {}
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const tags: Record<string, string[]> = {}
  for (const [name, values] of Object.entries(value)) {
    if (!Array.isArray(values) || !values.every((item) => typeof item === 'string')) return null
    tags[name] = values
  }
  return tags
}

/** Not ours, or unreadable: ignore it, unless it carries a Service Ghost marker. */
function notOurs(raw: string, reason: string): null {
  if (serviceGhostMarked(raw)) throw new Error(`Malformed Service Ghost event: ${reason}`)
  return null
}

/**
 * Parse one SQS body. null = not a Service Ghost event (or one that changes
 * nothing): acknowledge and ignore it. Throws only for a Service Ghost event
 * that is malformed, which then stays in the queue for retry and review.
 */
export function parseSesNotification(raw: string): SesEmailEvent | null {
  const body = parseJson(raw)
  if (!body.ok) return notOurs(raw, 'body is not JSON')
  const envelope = snsEnvelope.safeParse(body.value)
  if (!envelope.success) return notOurs(raw, 'not an SNS notification')
  if (!SES_EVENT_TOPICS.includes(envelope.data.TopicArn)) return notOurs(raw, 'unapproved SES topic')
  const message = parseJson(envelope.data.Message)
  if (!message.ok) return notOurs(envelope.data.Message, 'message is not JSON')
  const payload = message.value
  const record = payload && typeof payload === 'object' && !Array.isArray(payload) ? payload as Record<string, unknown> : null
  const mail = record?.mail && typeof record.mail === 'object' && !Array.isArray(record.mail) ? record.mail as Record<string, unknown> : null
  // SNS confirms a new subscription with a notification that is not an SES event.
  if (!mail) return record?.notificationType === 'AmazonSnsSubscriptionSucceeded' ? null : notOurs(envelope.data.Message, 'SES notification without mail')
  const tags = readTags(mail.tags)
  if (!tags) return notOurs(envelope.data.Message, 'unreadable tags')
  const campaigns = tags.campaign_id ?? []
  const ours = campaigns.some(isCampaignId)
  const branded = tags.brand?.includes('service-ghost') ?? false
  if (!ours && !branded) return null
  if (ours) {
    // Our own campaign: the tags must be exactly what the transport writes.
    if (campaigns.length !== 1 || tags.brand?.length !== 1 || tags.brand[0] !== 'service-ghost') throw new Error('Malformed Service Ghost campaign tags')
    return strictParse(payload, envelope.data.MessageId)
  }
  // Branded, unknown campaign: use it only when it is well formed.
  try { return strictParse(payload, envelope.data.MessageId) } catch { return null }
}
