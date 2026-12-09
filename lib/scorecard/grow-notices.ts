import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { growBuildingEmail, maskEmail } from '@/lib/email/grow-emails'
import { sendGrowTransactionalEmail } from '@/lib/email/grow-transactional'
import { isEmailSuppressed } from '@/lib/email/suppression'
import { sendGrowRequestAlert } from '@/lib/leads/notify'
import { confirmedGrowRecipientDigest } from './confirmed-grow-config'
import { GROW_LIMIT_TIME_ZONE, growDailyCap } from './grow-limits'

const MAX_NOTICE_ATTEMPTS = 5

type NoticeRow = {
  lead_id: string; source: 'jason-report-grow' | 'assessment'; business_host: string; state: string
  skip_reason: string | null; created_at: Date | string; alert_sent_at: Date | null; ack_sent_at: Date | null
  recipient_digest: string
}

export type GrowNoticeSummary = { alerts: number; acks: number; errors: number }

/**
 * Outbox for the two notices each confirmed request produces:
 * 1. an internal alert to Jason (every request, including skipped ones), and
 * 2. one "we're building it" email to the prospect (queued requests only).
 * Each row is leased for 4 minutes so overlapping cron runs do not double-send.
 */
export async function processGrowNotices(limit = 5): Promise<GrowNoticeSummary> {
  const summary: GrowNoticeSummary = { alerts: 0, acks: 0, errors: 0 }
  for (let i = 0; i < limit; i++) {
    const [row] = await db.execute<NoticeRow>(sql`
      WITH due AS (
        SELECT lead_id FROM sg_grow_scorecard_jobs
         WHERE (alert_sent_at IS NULL OR (ack_sent_at IS NULL AND state IN ('queued','running','accepted')))
           AND notice_attempts < ${MAX_NOTICE_ATTEMPTS}
           AND created_at > now() - interval '2 days'
           AND (notices_claimed_at IS NULL OR notices_claimed_at < now() - interval '4 minutes')
         ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE sg_grow_scorecard_jobs j SET notices_claimed_at = now(), notice_attempts = j.notice_attempts + 1
        FROM due WHERE j.lead_id = due.lead_id
        RETURNING j.lead_id, j.source, j.business_host, j.state, j.skip_reason, j.created_at,
                  j.alert_sent_at, j.ack_sent_at, j.recipient_digest
    `)
    if (!row) break
    try {
      await noticesFor(row, summary)
    } catch {
      summary.errors++
      console.error('[grow-notices] notice failed', { leadId: row.lead_id })
    }
  }
  return summary
}

async function noticesFor(row: NoticeRow, summary: GrowNoticeSummary) {
  const [lead] = await db.execute<{ email: string; eligible: boolean }>(sql`
    SELECT l.email, (l.email_confirmed_at IS NOT NULL AND l.status <> 'spam' AND l.source = ${row.source}) AS eligible
      FROM leads l WHERE l.id = ${row.lead_id}::uuid
  `)
  if (!lead) return

  if (!row.alert_sent_at) {
    const [count] = await db.execute<{ today: number }>(sql`
      SELECT count(*)::int AS today FROM sg_grow_scorecard_jobs
       WHERE state <> 'skipped'
         AND created_at >= (date_trunc('day', now() AT TIME ZONE ${GROW_LIMIT_TIME_ZONE}) AT TIME ZONE ${GROW_LIMIT_TIME_ZONE})
    `)
    const sent = await sendGrowRequestAlert({
      leadId: row.lead_id, source: row.source, businessHost: row.business_host, state: row.state,
      skipReason: row.skip_reason, maskedEmail: maskEmail(lead.email), createdAt: new Date(row.created_at),
      todayCount: Number(count?.today ?? 0), dailyCap: growDailyCap(),
    })
    if (sent) {
      await db.execute(sql`UPDATE sg_grow_scorecard_jobs SET alert_sent_at = now() WHERE lead_id = ${row.lead_id}::uuid AND alert_sent_at IS NULL`)
      summary.alerts++
    } else {
      summary.errors++
    }
  }

  if (row.ack_sent_at || !['queued', 'running', 'accepted'].includes(row.state)) return
  // Never promise a build to an inbox that changed, unsubscribed or complained after confirming.
  if (!lead.eligible || confirmedGrowRecipientDigest(lead.email) !== row.recipient_digest
    || await isEmailSuppressed(lead.email, true)) return
  const message = growBuildingEmail({
    businessHost: row.business_host, brand: row.source === 'assessment' ? 'Service Ghost' : 'jason.report',
  })
  const id = await sendGrowTransactionalEmail(lead.email, message, 'jason-grow-building-' + row.lead_id)
  await db.execute(sql`UPDATE sg_grow_scorecard_jobs SET ack_sent_at = now(), ack_delivery_id = ${id}
    WHERE lead_id = ${row.lead_id}::uuid AND ack_sent_at IS NULL`)
  summary.acks++
}

/** Jobs the routine accepted more than 24 hours ago that have not been delivered. */
export async function countStuckGrowJobs(): Promise<number> {
  const [row] = await db.execute<{ n: number }>(sql`
    SELECT count(*)::int AS n FROM sg_grow_scorecard_jobs
     WHERE state = 'accepted' AND delivery_id IS NULL AND accepted_at < now() - interval '24 hours'
  `)
  return Number(row?.n ?? 0)
}
