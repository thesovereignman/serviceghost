import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { confirmedGrowRecipientDigest, growWebhookConfig, publicBusinessOrigin } from '@/lib/scorecard/confirmed-grow-config'
import { isEmailSuppressed } from '@/lib/email/suppression'

// Job identity stays stable across a worker crash. Only the lease changes.
export type GrowLease = { lead_id: string; lease_id: string; website_url: string }
const maxAttempts = 3

/** Return one confirmed, eligible business to the full scorecard process. */
export async function claimConfirmedGrow(): Promise<GrowLease | null> {
  // Expiry of the last attempt needs no worker to explicitly report its failure.
  await db.execute(sql`
    UPDATE sg_grow_scorecard_jobs SET state = 'failed', lease_id = NULL
     WHERE state = 'running' AND attempts >= ${maxAttempts} AND next_attempt_at <= now()
  `)
  const [lease] = await db.execute<GrowLease>(sql`
    WITH due AS (
      SELECT lead_id FROM sg_grow_scorecard_jobs
       WHERE state IN ('queued','running') AND attempts < ${maxAttempts} AND next_attempt_at <= now()
       ORDER BY next_attempt_at, created_at LIMIT 1 FOR UPDATE SKIP LOCKED
    )
    UPDATE sg_grow_scorecard_jobs j SET state = 'running', lease_id = gen_random_uuid(),
           attempts = attempts + 1, next_attempt_at = now() + interval '2 minutes'
      FROM due WHERE j.lead_id = due.lead_id
      RETURNING j.lead_id, j.lease_id, j.website_url
  `)
  if (!lease) return null
  // A provider outage leaves the lease recoverable. Never expose the recipient to the bot.
  return await eligibleGrowRecipient(lease) ? lease : null
}

/** Recheck immediately before every dispatch or delivery, including resumed work. */
export async function eligibleGrowRecipient(lease: Pick<GrowLease, 'lead_id' | 'lease_id'>): Promise<string | null> {
  const [lead] = await db.execute<{ email: string; recipient_digest: string; eligible: boolean }>(sql`
    SELECT l.email, j.recipient_digest, (l.email_confirmed_at IS NOT NULL AND l.source = 'jason-report-grow'
                     AND l.status <> 'spam' AND l.website_url = j.website_url) AS eligible
      FROM leads l JOIN sg_grow_scorecard_jobs j ON j.lead_id = l.id
     WHERE j.lead_id = ${lease.lead_id}::uuid AND j.lease_id = ${lease.lease_id}::uuid
       AND j.state = 'running' AND j.next_attempt_at > now()
  `)
  if (!lead) return null
  if (lead.eligible && confirmedGrowRecipientDigest(lead.email) === lead.recipient_digest
    && !(await isEmailSuppressed(lead.email, true))) return lead.email
  await db.execute(sql`
    UPDATE sg_grow_scorecard_jobs SET state = 'suppressed', lease_id = NULL
     WHERE lead_id = ${lease.lead_id}::uuid AND lease_id = ${lease.lease_id}::uuid
  `)
  return null
}

export async function dispatchConfirmedGrow() {
  const config = growWebhookConfig()
  if (!config) return 'disabled'
  const lease = await claimConfirmedGrow()
  if (!lease) return 'idle'
  const website = publicBusinessOrigin(lease.website_url)
  if (!website) {
    await db.execute(sql`UPDATE sg_grow_scorecard_jobs SET state='failed', lease_id=NULL
      WHERE lead_id=${lease.lead_id}::uuid AND lease_id=${lease.lease_id}::uuid`)
    return 'failed'
  }

  let accepted = false
  try {
    const response = await fetch(config.url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(5000),
      headers: {
        Authorization: config.authorization,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'jason-grow-' + lease.lead_id,
      },
      body: JSON.stringify({ type: 'jason.report.grow.confirmed', job_id: lease.lead_id, website }),
    })
    accepted = response.ok
  } catch {
    // A timed-out request may already have reached Grok. Retries use the
    // same job identity, including when the worker dies before the DB update.
  }
  if (accepted) {
    const rows = await db.execute(sql`UPDATE sg_grow_scorecard_jobs
      SET state='accepted', accepted_at=now(), lease_id=NULL, next_attempt_at=now()
      WHERE lead_id=${lease.lead_id}::uuid AND lease_id=${lease.lease_id}::uuid RETURNING lead_id`)
    return rows.length ? 'accepted' : 'stale'
  }
  const [retry] = await db.execute<{ state: string }>(sql`UPDATE sg_grow_scorecard_jobs SET
    state=CASE WHEN attempts >= ${maxAttempts} THEN 'failed' ELSE 'queued' END,
    lease_id=NULL, next_attempt_at=now()+interval '1 minute'*power(2,attempts)
    WHERE lead_id=${lease.lead_id}::uuid AND lease_id=${lease.lease_id}::uuid RETURNING state`)
  return retry?.state === 'queued' ? 'retry' : retry?.state === 'failed' ? 'failed' : 'stale'
}
