import { assessmentContactSyncEnabled } from './crm'

/**
 * True when no assessment switch is on, so the recurring sweep has nothing to
 * do. The cron then touches neither SQS nor the database: no pool is opened,
 * and the assessment tables need not exist yet (D7: every switch defaults off).
 */
export function assessmentSweepDormant(env: NodeJS.ProcessEnv = process.env) {
  return env.SG_ASSESSMENT_INTAKE_ENABLED !== 'true' && env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true' && !assessmentContactSyncEnabled(env)
}

/**
 * The SES event queue is configured. Its bounces and complaints suppress
 * recipients for every Service Ghost campaign (docs/email/SES-RULES.md U6,
 * U7), including the live lead alert, form confirmation and Path A, so the
 * sweep drains it even while every assessment switch is off.
 */
export function sesEventQueueConfigured(env: NodeJS.ProcessEnv = process.env) {
  return Boolean(env.SG_ASSESSMENT_SES_QUEUE_URL && env.SG_ASSESSMENT_SES_DLQ_URL)
}
