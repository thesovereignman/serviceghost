import { assessmentContactSyncEnabled } from './crm'

/**
 * True when no assessment switch is on, so the recurring sweep has nothing to
 * do. The cron then touches neither SQS nor the database: no pool is opened,
 * and the assessment tables need not exist yet (D7: every switch defaults off).
 */
export function assessmentSweepDormant(env: NodeJS.ProcessEnv = process.env) {
  return env.SG_ASSESSMENT_INTAKE_ENABLED !== 'true' && env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true' && !assessmentContactSyncEnabled(env)
}

/** The only queue and dead-letter queue the app may drain (infrastructure/assessment/email-events.json). */
export const ASSESSMENT_EVENT_QUEUE_URL = 'https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events'
export const ASSESSMENT_EVENT_DLQ_URL = 'https://sqs.us-west-2.amazonaws.com/195458690489/sg-assessment-events-dlq'

/**
 * P8: there is one event queue, and it belongs to production. A preview or
 * development deployment that drained it would take production's bounces and
 * complaints away from production (and dispatch mail on their strength), so
 * the queue URLs are refused unless VERCEL_ENV is 'production', or
 * SG_ASSESSMENT_ALLOW_NONPROD_QUEUE is 'true' for a deliberate, supervised test
 * against a queue nobody else drains. Never set the queue URLs on Preview.
 */
export function eventQueueEnvironmentAllowed(env: NodeJS.ProcessEnv = process.env) {
  return env.VERCEL_ENV === 'production' || env.SG_ASSESSMENT_ALLOW_NONPROD_QUEUE === 'true'
}

export type EventQueueConfig =
  | { status: 'ready'; queueUrl: string; deadLetterQueueUrl: string }
  /** unset: no queue configured. non_production: set, but refused here (P8). unapproved: not the approved queue. */
  | { status: 'unset' | 'non_production' | 'unapproved' }

export function assessmentEventQueue(env: NodeJS.ProcessEnv = process.env): EventQueueConfig {
  const queueUrl = env.SG_ASSESSMENT_SES_QUEUE_URL
  const deadLetterQueueUrl = env.SG_ASSESSMENT_SES_DLQ_URL
  if (!queueUrl || !deadLetterQueueUrl) return { status: 'unset' }
  if (!eventQueueEnvironmentAllowed(env)) return { status: 'non_production' }
  if (queueUrl !== ASSESSMENT_EVENT_QUEUE_URL || deadLetterQueueUrl !== ASSESSMENT_EVENT_DLQ_URL) return { status: 'unapproved' }
  return { status: 'ready', queueUrl, deadLetterQueueUrl }
}

/**
 * The SES event queue is configured for this environment. Its bounces and
 * complaints suppress recipients for every Service Ghost campaign
 * (docs/email/SES-RULES.md U6, U7), including the live lead alert, form
 * confirmation and Path A, so the sweep drains it even while every assessment
 * switch is off. An unapproved URL still counts, so the drain fails loudly.
 */
export function sesEventQueueConfigured(env: NodeJS.ProcessEnv = process.env) {
  const queue = assessmentEventQueue(env)
  return queue.status === 'ready' || queue.status === 'unapproved'
}
