import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { sendGrowTransactionalEmail } from '@/lib/email/grow-transactional'
import { isEmailSuppressed } from '@/lib/email/suppression'
import { confirmedGrowRecipientDigest } from './confirmed-grow-config'
import { GROW_PREVIEW_PUBLICATIONS } from './grow-preview-publications'
import { verifiedGrowPreview } from './grow-preview-proof'

type Job = { lead_id: string; website_url: string }
const validId = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/

/** One reviewed publication per tick; no lookup, receipt or send for an unpublished report. */
export async function deliverPublishedGrowPreviews() {
  if (process.env.VERCEL_ENV !== 'production' || process.env.SCORECARD_GROW_ENABLED !== 'true') return 'disabled'
  const ids = Object.keys(GROW_PREVIEW_PUBLICATIONS).filter(id => validId.test(id))
  if (!ids.length) return 'idle'
  // Reserve a short retry window so a temporarily unavailable live teaser does
  // not block other reviewed reports. A crashed worker can be retried.
  const [job] = await db.execute<Job>(sql`
    WITH due AS (
      SELECT lead_id FROM sg_grow_scorecard_jobs
      WHERE state='accepted' AND accepted_at IS NOT NULL AND delivery_id IS NULL AND next_attempt_at <= now()
        AND (delivery_started_at IS NULL OR delivery_started_at > now() - interval '23 hours')
        AND lead_id IN (${sql.join(ids.map(id => sql`${id}::uuid`), sql`, `)})
      ORDER BY next_attempt_at, accepted_at LIMIT 1 FOR UPDATE SKIP LOCKED
    )
    UPDATE sg_grow_scorecard_jobs j SET next_attempt_at=now()+interval '5 minutes'
      FROM due WHERE j.lead_id=due.lead_id
      RETURNING j.lead_id, j.website_url
  `)
  if (!job) return 'idle'
  const proof = GROW_PREVIEW_PUBLICATIONS[job.lead_id]
  const previewUrl = await verifiedGrowPreview(job.website_url, proof)
  if (!previewUrl) return 'unpublished'
  // Resolve the current owner only after the live artifact is verified.
  const [eligible] = await db.execute<{email: string; recipient_digest: string}>(sql`
    SELECT l.email, j.recipient_digest FROM leads l JOIN sg_grow_scorecard_jobs j ON j.lead_id=l.id
      WHERE j.lead_id=${job.lead_id}::uuid AND j.state='accepted' AND j.delivery_id IS NULL
        AND l.source='jason-report-grow' AND l.status <> 'spam'
        AND l.email_confirmed_at IS NOT NULL AND l.website_url=${job.website_url}
  `)
  if (!eligible) return 'ineligible'
  if (eligible.recipient_digest !== confirmedGrowRecipientDigest(eligible.email) || await isEmailSuppressed(eligible.email, true)) {
    await db.execute(sql`UPDATE sg_grow_scorecard_jobs SET state='suppressed'
      WHERE lead_id=${job.lead_id}::uuid AND state='accepted'`)
    return 'suppressed'
  }
  // Freeze the provider retry window and recheck local eligibility immediately
  // before sending, including suppressions recorded during the external check.
  const sending = await db.execute(sql`
    UPDATE sg_grow_scorecard_jobs j SET delivery_started_at=COALESCE(j.delivery_started_at, now())
      FROM leads l WHERE j.lead_id=${job.lead_id}::uuid AND l.id=j.lead_id AND j.state='accepted'
        AND j.delivery_id IS NULL AND l.email=${eligible.email} AND l.website_url=${job.website_url}
        AND l.source='jason-report-grow' AND l.status <> 'spam' AND l.email_confirmed_at IS NOT NULL
        AND (j.delivery_started_at IS NULL OR j.delivery_started_at > now()-interval '23 hours')
        AND NOT EXISTS (SELECT 1 FROM email_suppressions s WHERE s.email=lower(l.email))
      RETURNING j.lead_id
  `)
  if (!sending.length) return 'ineligible'
  const subject = 'Your jason.report Growth scorecard preview is ready'
  const text = `Your Growth scorecard preview for ${proof.businessHost} is ready.\n\nRead your preview: ${previewUrl}\n\nService Ghost for jason.report`
  const html = `<p>Your Growth scorecard preview for ${proof.businessHost} is ready.</p><p><a href="${previewUrl}">Read your preview</a></p><p>Service Ghost for jason.report</p>`
  const id = await sendGrowTransactionalEmail(eligible.email, { subject, html, text }, 'jason-grow-preview-' + job.lead_id)
  const rows = await db.execute(sql`UPDATE sg_grow_scorecard_jobs SET state='delivered', delivery_id=${id}, delivered_at=now()
    WHERE lead_id=${job.lead_id}::uuid AND state='accepted' AND delivery_id IS NULL RETURNING lead_id`)
  return rows.length ? 'delivered' : 'already'
}
