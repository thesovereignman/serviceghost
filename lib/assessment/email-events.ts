import 'server-only'
import { SQSClient, ReceiveMessageCommand, DeleteMessageCommand, GetQueueAttributesCommand } from '@aws-sdk/client-sqs'
import { appAwsCredentials, AWS_APP_REGION } from '@/lib/aws/credentials'
import { parseSesNotification } from '@/lib/email/events'
import { recordSesEmailEvent } from '@/lib/email/store'
import { toAssessmentEvent } from './events'
import { drainAssessmentEvents, QUEUE_BACKLOG_ATTRIBUTES, queueHasNoReportedBacklog } from './event-drain'
import { consumeVerifiedAssessmentEvent } from './repository'
export async function consumeAssessmentEmailEvents() {
  const queueUrl = process.env.SG_ASSESSMENT_SES_QUEUE_URL
  const deadLetterQueueUrl = process.env.SG_ASSESSMENT_SES_DLQ_URL
  if (!queueUrl || !deadLetterQueueUrl) return { configured: false, consumed: 0, failures: 0, drained: false }
  if (!/^https:\/\/sqs\.us-west-2\.amazonaws\.com\/195458690489\/sg-assessment-events$/.test(queueUrl)) throw new Error('Unapproved assessment event queue')
  if (!/^https:\/\/sqs\.us-west-2\.amazonaws\.com\/195458690489\/sg-assessment-events-dlq$/.test(deadLetterQueueUrl)) throw new Error('Unapproved assessment dead-letter queue')
  // Same credentials as the SES transport: Vercel OIDC role when AWS_ROLE_ARN is set (K2).
  const credentials = appAwsCredentials()
  const client = new SQSClient({ region: AWS_APP_REGION, maxAttempts: 2, ...(credentials ? { credentials } : {}) })
  try {
    const result = await drainAssessmentEvents({
      receive: async (signal) => (await client.send(new ReceiveMessageCommand({ QueueUrl: queueUrl, MaxNumberOfMessages: 10, WaitTimeSeconds: 1, VisibilityTimeout: 120 }), { abortSignal: signal })).Messages || [],
      process: async (message, signal) => {
        if (!message.Body || !message.ReceiptHandle) throw new Error('Malformed assessment event')
        const event = parseSesNotification(message.Body)
        // Every Service Ghost campaign: hard bounces and complaints go to the
        // brand-wide email_suppressions list first (U6, U7); idempotent on replay.
        if (event) await recordSesEmailEvent(event)
        const assessment = toAssessmentEvent(event)
        if (assessment && (await consumeVerifiedAssessmentEvent(assessment)).status === 'review') throw new Error('Assessment event requires review')
        // A timed-out persistence operation may finish later. Do not acknowledge
        // it after this drain has returned; replay is safe through event deduping.
        signal.throwIfAborted()
        await client.send(new DeleteMessageCommand({ QueueUrl: queueUrl, ReceiptHandle: message.ReceiptHandle }), { abortSignal: signal })
      },
      confirmEmpty: async (signal) => {
        // Empty receive does not include invisible messages or dead letters.
        // These eventually consistent counts are a conservative additional gate,
        // not a claim that no new event can arrive after this snapshot.
        const queues = await Promise.all([queueUrl, deadLetterQueueUrl].map((url) => client.send(
          new GetQueueAttributesCommand({ QueueUrl: url, AttributeNames: [...QUEUE_BACKLOG_ATTRIBUTES] }), { abortSignal: signal },
        )))
        return queues.every((queue) => queueHasNoReportedBacklog(queue.Attributes))
      },
    })
    return { configured: true, ...result }
  } finally { client.destroy() }
}
