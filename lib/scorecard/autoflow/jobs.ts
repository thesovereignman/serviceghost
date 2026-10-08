/** Drain / retry policy for Scorecard 3.0 autoflow. Pure functions so tests do not need a database. */

export const MAX_AUTOMATIC_ATTEMPTS = 2
export const STALE_RUNNING_MS = 15 * 60 * 1000
export const ATTEMPT_CAP_ERROR = 'Timed out after 2 automatic attempts'

export type AutoflowJobRow = {
  status: string
  startedAt: Date | string | null
  attempts: number
}

export function isStaleRunning(job: AutoflowJobRow, now = Date.now()): boolean {
  if (job.status !== 'running') return false
  if (!job.startedAt) return true
  return now - new Date(job.startedAt).getTime() > STALE_RUNNING_MS
}

/** Automatic drain may start or resume this job. */
export function shouldAutoRetry(job: AutoflowJobRow, now = Date.now()): boolean {
  if (job.attempts >= MAX_AUTOMATIC_ATTEMPTS) return false
  if (job.status === 'queued') return true
  return isStaleRunning(job, now)
}

/** Stale running jobs that already used the attempt cap are failed, not re-run. */
export function shouldMarkFailedAtCap(job: AutoflowJobRow, now = Date.now()): boolean {
  return isStaleRunning(job, now) && job.attempts >= MAX_AUTOMATIC_ATTEMPTS
}
