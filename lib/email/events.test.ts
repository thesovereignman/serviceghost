import assert from 'node:assert/strict'
import { test } from 'node:test'
import { toAssessmentEvent } from '@/lib/assessment/events'
import { parseSesNotification } from './events'
import { recipientHash } from './hash'

const TOPIC = 'arn:aws:sns:us-west-2:195458690489:ses-bounces'
const BOUNCED = 'bounce@simulator.amazonses.com'

function notification(payload: Record<string, unknown>, topic = TOPIC) {
  return JSON.stringify({ Type: 'Notification', MessageId: 'sns-1', TopicArn: topic, Message: JSON.stringify(payload) })
}

function sesEvent(kind: string, tags: Record<string, string[]>, extra: Record<string, unknown> = {}) {
  return notification({
    eventType: kind,
    mail: { messageId: 'ses-message-1', timestamp: '2026-09-25T00:00:00Z', destination: [BOUNCED], tags },
    ...extra,
  })
}

const leadTags = { campaign_id: ['sg-lead-confirmation'], brand: ['service-ghost'], stream: ['tx'], lead_id: ['5a1c7c3e-0d7f-4b3e-9f39-2d4f7a0c1b11'] }

test('hard bounces and complaints on any Service Ghost campaign name the recipients to suppress', () => {
  const bounce = parseSesNotification(sesEvent('Bounce', leadTags, { bounce: { bounceType: 'Permanent', bouncedRecipients: [{ emailAddress: 'Bounce@Simulator.amazonses.com' }] } }))
  assert.equal(bounce?.type, 'bounce')
  assert.equal(bounce?.campaignId, 'sg-lead-confirmation')
  assert.equal(bounce?.knownCampaign, true)
  assert.deepEqual(bounce?.recipientHashes, [recipientHash(BOUNCED)])
  assert.equal(toAssessmentEvent(bounce), null, 'not an assessment campaign: no case state to change')

  const complaint = parseSesNotification(sesEvent('Complaint', { ...leadTags, campaign_id: ['sg-path-a-ready'] }, { complaint: { complainedRecipients: [{ emailAddress: 'complaint@simulator.amazonses.com' }] } }))
  assert.deepEqual(complaint?.recipientHashes, [recipientHash('complaint@simulator.amazonses.com')])
  // Without a recipient list the mail destination is used.
  const fallback = parseSesNotification(sesEvent('Complaint', leadTags, { complaint: {} }))
  assert.deepEqual(fallback?.recipientHashes, [recipientHash(BOUNCED)])
})

test('soft bounces, other event types and other brands change nothing', () => {
  assert.equal(parseSesNotification(sesEvent('Bounce', leadTags, { bounce: { bounceType: 'Transient' } })), null)
  assert.equal(parseSesNotification(sesEvent('Open', leadTags)), null)
  assert.equal(parseSesNotification(sesEvent('Bounce', { campaign_id: ['other-brand'], brand: ['creator-nomad'] }, { bounce: { bounceType: 'Permanent' } })), null)
  assert.equal(parseSesNotification(notification({ notificationType: 'AmazonSnsSubscriptionSucceeded', message: 'ok' })), null)
  const delivery = parseSesNotification(sesEvent('Delivery', leadTags, { delivery: {} }))
  assert.deepEqual([delivery?.type, delivery?.recipientHashes], ['delivery', []])
})

test('a service-ghost event from an unknown campaign still suppresses, when well formed', () => {
  const smoke = parseSesNotification(sesEvent('Bounce', { campaign_id: ['smoke-service-ghost'], brand: ['service-ghost'] }, { bounce: { bounceType: 'Permanent' } }))
  assert.equal(smoke?.knownCampaign, false)
  assert.deepEqual(smoke?.recipientHashes, [recipientHash(BOUNCED)])
  assert.equal(parseSesNotification(sesEvent('Bounce', { campaign_id: ['smoke-service-ghost'], brand: ['service-ghost'] })), null)
})

test('malformed Service Ghost events, including ones from a foreign topic, are kept for review', () => {
  assert.throws(() => parseSesNotification(sesEvent('Bounce', leadTags)), /Malformed SES bounce/)
  assert.throws(() => parseSesNotification(sesEvent('Bounce', { ...leadTags, brand: ['other'] }, { bounce: { bounceType: 'Permanent' } })), /campaign tags/)
  assert.throws(() => parseSesNotification(sesEvent('Invented', leadTags)), /Unsupported/)
  assert.throws(() => parseSesNotification(sesEvent('Bounce', leadTags).replace('195458690489', '111111111111')), /unapproved SES topic/)
  assert.throws(() => parseSesNotification(notification({ notificationType: 'Bounce', note: 'service-ghost' })), /without mail/)
  assert.throws(() => parseSesNotification(notification({ mail: { messageId: 'm', timestamp: 't', tags: { brand: 'service-ghost' } } })), /unreadable tags/)
  // Truncated or corrupted, but recognisably ours: never dropped as harmless.
  assert.throws(() => parseSesNotification(sesEvent('Bounce', leadTags).slice(0, -20)), /body is not JSON/)
  assert.throws(() => parseSesNotification(JSON.stringify({ Type: 'Notification', MessageId: 'x', TopicArn: TOPIC, Message: '{"mail": {"tags": {"brand": ["service-ghost"' })), /message is not JSON/)
})

test('P6: anything on the shared topics that is not a Service Ghost event is ignored, never thrown', () => {
  const foreign = [
    '',
    'not json at all',
    '[]',
    'null',
    JSON.stringify({ Type: 'SubscriptionConfirmation', MessageId: 'c1', TopicArn: TOPIC, Message: 'You have chosen to subscribe', SubscribeURL: 'https://sns.example' }),
    JSON.stringify({ Type: 'Notification', MessageId: 'n1', TopicArn: 'arn:aws:sns:us-east-1:111111111111:someone-else', Message: '{}' }),
    notification({ hello: 'world' }).replace(/"Message":"[^]*"}$/, '"Message":"Plain text published by another app"}'),
    notification({ notificationType: 'Bounce' }),
    notification({ mail: { messageId: 'm', timestamp: 't', tags: { brand: 'creator-nomad' } } }),
    notification({ eventType: 'Bounce', mail: { messageId: 'm2', timestamp: '2026-09-25T00:00:00Z' }, bounce: { bounceType: 'Permanent' } }),
    notification({ eventType: 'Complaint', mail: { messageId: 'm3', timestamp: '2026-09-25T00:00:00Z', tags: { brand: ['company-arc'], campaign_id: ['arc-weekly'] } } }),
    JSON.stringify({ Type: 'Notification', MessageId: 'n2', TopicArn: TOPIC, Message: 42 }),
  ]
  for (const raw of foreign) assert.equal(parseSesNotification(raw), null, raw.slice(0, 80))
})
