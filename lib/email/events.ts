import { z } from 'zod'
import { normalizeEmailAddress } from './address'
import { isCampaignId } from './campaigns'
import { recipientHash } from './hash'

/**
 * SES event parsing for every Service Ghost campaign (docs/email/SES-RULES.md
 * U6, U7, §5 step 11). Dependency-free so it can be unit tested.
 *
 * Messages come from the dedicated SQS queue subscribed to the three shared
 * SES topics (bounces, complaints, deliveries). Those topics also carry the
 * other brands in this account, so:
 *  - an event without the service-ghost brand tag and without a Service Ghost
 *    campaign id is not ours: null (acknowledged, ignored);
 *  - an event tagged with a known Service Ghost campaign is validated strictly;
 *    malformed ones throw and stay in the queue for review (never silently
 *    dropped as if harmless);
 *  - an event tagged service-ghost with a campaign this app does not know
 *    (for example the founder's smoke campaign) still suppresses bounced or
 *    complaining recipients when it is well formed, and is otherwise ignored.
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
  return [...new Set(addresses.map((address) => normalizeEmailAddress(address)).filter((a): a is string => Boolean(a)).map(recipientHash))]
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

/** Parse one SQS body. null = not a Service Ghost event (or one that changes nothing). */
export function parseSesNotification(raw: string): SesEmailEvent | null {
  const envelope = snsEnvelope.parse(JSON.parse(raw))
  if (!SES_EVENT_TOPICS.includes(envelope.TopicArn)) throw new Error('Unapproved SES topic')
  const payload: unknown = JSON.parse(envelope.Message)
  // SNS confirms a new subscription with a notification that is not an SES event.
  const probe = z.object({ notificationType: z.string().optional(), mail: z.object({ tags: z.record(z.array(z.string())).optional() }).optional() }).parse(payload)
  if (!probe.mail) {
    if (probe.notificationType === 'AmazonSnsSubscriptionSucceeded') return null
    throw new Error('SES notification without mail')
  }
  const tags = probe.mail.tags || {}
  const campaigns = tags.campaign_id ?? []
  const ours = campaigns.some(isCampaignId)
  const branded = tags.brand?.includes('service-ghost') ?? false
  if (!ours && !branded) return null
  if (ours) {
    // Our own campaign: the tags must be exactly what the transport writes.
    if (campaigns.length !== 1 || tags.brand?.length !== 1 || tags.brand[0] !== 'service-ghost') throw new Error('Malformed Service Ghost campaign tags')
    return strictParse(payload, envelope.MessageId)
  }
  // Branded, unknown campaign: use it only when it is well formed.
  try { return strictParse(payload, envelope.MessageId) } catch { return null }
}
