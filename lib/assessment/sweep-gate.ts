import { assessmentContactSyncEnabled } from './crm'

/**
 * True when no assessment switch is on, so the recurring sweep has nothing to
 * do. The cron then touches neither SQS nor the database: no pool is opened,
 * and the assessment tables need not exist yet (D7: every switch defaults off).
 */
export function assessmentSweepDormant(env: NodeJS.ProcessEnv = process.env) {
  return env.SG_ASSESSMENT_INTAKE_ENABLED !== 'true' && env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true' && !assessmentContactSyncEnabled(env)
}
