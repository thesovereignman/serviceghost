import 'server-only'
import { SQSClient, ReceiveMessageCommand, DeleteMessageCommand, GetQueueAttributesCommand, ChangeMessageVisibilityCommand, type Message } from '@aws-sdk/client-sqs'
import { appAwsCredentials, AWS_APP_REGION } from '@/lib/aws/credentials'
import { recordSesEmailEvent } from '@/lib/email/store'
import { drainAssessmentEvents, processSesQueueMessage, QUEUE_BACKLOG_ATTRIBUTES, queueHasNoReportedBacklog } from './event-drain'
import { consumeVerifiedAssessmentEvent } from './repository'
import { assessmentEventQueue } from './sweep-gate'

/** A failed Service Ghost event becomes visible again before the next sweep (every 2 minutes). */
const FAILED_EVENT_VISIBILITY_SECONDS = 30

export async function consumeAssessmentEmailEvents() {
  const queue = assessmentEventQueue()
  // P8: outside production the queue is refused, which keeps assessment mail blocked there too.
  if (queue.status !== 'ready') {
    if (queue.status === 'unapproved') throw new Error('Unapproved assessment event queue')
    return { configured: false, ...(queue.status === 'non_production' ? { refused: 'non_production' as const } : {}), consumed: 0, ignored: 0, failures: 0, drained: false }
  }
  const { queueUrl, deadLetterQueueUrl } = queue
  // Same credentials as the SES transport: Vercel OIDC role when AWS_ROLE_ARN is set (K2).
  const credentials = appAwsCredentials()
  const client = new SQSClient({ region: AWS_APP_REGION, maxAttempts: 2, ...(credentials ? { credentials } : {}) })
  try {
    const result = await drainAssessmentEvents<Message>({
      receive: async (signal) => (await client.send(new ReceiveMessageCommand({
        QueueUrl: queueUrl, MaxNumberOfMessages: 10, WaitTimeSeconds: 1, VisibilityTimeout: 120, MessageSystemAttributeNames: ['SentTimestamp'],
      }), { abortSignal: signal })).Messages || [],
      sentAt: (message) => {
        const sent = Number(message.Attributes?.SentTimestamp)
        return Number.isFinite(sent) && sent > 0 ? sent : null
      },
      process: async (message, signal) => {
        const receipt = message.ReceiptHandle
        if (!receipt) throw new Error('Assessment event without a receipt handle')
        try {
          return await processSesQueueMessage(message, {
            record: recordSesEmailEvent, consume: consumeVerifiedAssessmentEvent, signal,
            acknowledge: async () => { await client.send(new DeleteMessageCommand({ QueueUrl: queueUrl, ReceiptHandle: receipt }), { abortSignal: signal }) },
          })
        } catch (error) {
          // Retry by the next sweep, not after the 120-second receive timeout (best effort).
          await client.send(new ChangeMessageVisibilityCommand({ QueueUrl: queueUrl, ReceiptHandle: receipt, VisibilityTimeout: FAILED_EVENT_VISIBILITY_SECONDS })).catch(() => {})
          throw error
        }
      },
      confirmEmpty: async (signal) => {
        // Only Service Ghost events can be dead-lettered (P6), so any count here
        // is an event that may carry a suppression: dispatch waits for review.
        const queue = await client.send(new GetQueueAttributesCommand({ QueueUrl: deadLetterQueueUrl, AttributeNames: [...QUEUE_BACKLOG_ATTRIBUTES] }), { abortSignal: signal })
        return queueHasNoReportedBacklog(queue.Attributes)
      },
    })
    return { configured: true, ...result }
  } finally { client.destroy() }
}
