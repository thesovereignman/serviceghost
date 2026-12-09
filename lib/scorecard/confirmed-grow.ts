import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { confirmedGrowRecipientDigest, publicBusinessOrigin } from '@/lib/scorecard/confirmed-grow-config'
import { isEmailSuppressed } from '@/lib/email/suppression'
import type { EmailTokenPayload } from '@/lib/email/tokens'
import { decideGrowLimit, growBusinessHost, type GrowJobSource } from '@/lib/scorecard/grow-limits'

export { isConfirmedGrowDeliveryConfigured } from '@/lib/scorecard/confirmed-grow-config'

/** `held` = confirmed and stored, but over a limit: no build, no promise of one. */
export type GrowConfirmResult = 'confirmed' | 'held' | 'already' | 'invalid'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

async function insertJob(tx: Tx, job: { leadId: string; websiteOrigin: string; email: string; source: GrowJobSource }) {
  const businessHost = growBusinessHost(job.websiteOrigin)
  const skip = await decideGrowLimit(tx, businessHost)
  await tx.execute(sql`
    INSERT INTO sg_grow_scorecard_jobs (lead_id, website_url, recipient_digest, source, business_host, state, skip_reason)
    VALUES (${job.leadId}::uuid, ${job.websiteOrigin}, ${confirmedGrowRecipientDigest(job.email)}, ${job.source},
            ${businessHost}, ${skip ? 'skipped' : 'queued'}, ${skip})
  `)
  return skip ? 'held' as const : 'confirmed' as const
}

/** Called only for a signed token from the explicit confirmation POST. */
export async function confirmGrowRequest(token: EmailTokenPayload): Promise<GrowConfirmResult> {
  const websiteOrigin = publicBusinessOrigin(token.websiteOrigin ?? '')
  if (!websiteOrigin) return 'invalid'
  if (await isEmailSuppressed(token.email, true)) return 'invalid'

  // The confirmation and its job row commit together: if the insert fails,
  // Postgres rolls back the confirmation and the owner can use the same link again.
  const outcome = await db.transaction(async tx => {
    const confirmed = await tx.execute<{ id: string }>(sql`
      UPDATE leads AS l SET email_confirmed_at = now(), email_opt_in_jti = NULL
       WHERE l.id = ${token.leadId}::uuid AND l.source = 'jason-report-grow'
         AND l.email_opt_in_jti = ${token.jti} AND l.email_confirmed_at IS NULL AND l.website_url = ${websiteOrigin}
         AND lower(l.email) = ${token.email.toLowerCase()} AND l.status <> 'spam'
         AND statement_timestamp() < to_timestamp(${token.exp})
         AND NOT EXISTS (SELECT 1 FROM email_suppressions s WHERE s.email = lower(l.email))
       RETURNING l.id
    `)
    if (!confirmed.length) return null
    return insertJob(tx, { leadId: token.leadId, websiteOrigin, email: token.email, source: 'jason-report-grow' })
  })
  if (outcome) return outcome

  // Another request may have consumed this token while this one was in flight.
  const existing = await db.execute(sql`
    SELECT 1 FROM sg_grow_scorecard_jobs j JOIN leads l ON l.id = j.lead_id
     WHERE l.id = ${token.leadId}::uuid AND l.source = 'jason-report-grow' AND j.website_url = ${websiteOrigin}
       AND lower(l.email) = ${token.email.toLowerCase()} AND l.email_confirmed_at IS NOT NULL
  `)
  return existing.length ? 'already' : 'invalid'
}

/**
 * serviceghost.ai assessment confirm when the confirmed-scorecard lane is on.
 * Same single-use token rule as the legacy claim, the same production GHL
 * provenance marker, and the job row in the same transaction.
 * Returns null when the token did not win (already used or invalid).
 */
export async function confirmAssessmentGrowRequest(lead: {
  id: string; jti: string; email: string; websiteUrl: string | null
}): Promise<'confirmed' | 'held' | 'unscheduled' | null> {
  let websiteOrigin: string | null = null
  try {
    websiteOrigin = lead.websiteUrl ? publicBusinessOrigin(new URL(lead.websiteUrl.toLowerCase()).origin) : null
  } catch {
    websiteOrigin = null
  }
  const suppressed = await isEmailSuppressed(lead.email, true)
  return db.transaction(async tx => {
    if (process.env.VERCEL_ENV === 'production') {
      await tx.execute(sql`SELECT set_config('serviceghost.website_form_write','confirmed_opt_in',true)`)
    }
    const claimed = await tx.execute<{ id: string }>(sql`
      UPDATE leads SET email_confirmed_at = now(), email_opt_in_jti = NULL
       WHERE id = ${lead.id}::uuid AND email_opt_in_jti = ${lead.jti} AND email_confirmed_at IS NULL
       RETURNING id
    `)
    if (!claimed.length) return null
    // The email is confirmed either way; a lead we cannot build for gets no job and no build promise.
    if (!websiteOrigin || suppressed) return 'unscheduled' as const
    const [eligible] = await tx.execute<{ ok: boolean }>(sql`
      SELECT (status <> 'spam' AND source = 'assessment') AS ok FROM leads WHERE id = ${lead.id}::uuid
    `)
    if (!eligible?.ok) return 'unscheduled' as const
    return insertJob(tx, { leadId: lead.id, websiteOrigin, email: lead.email, source: 'assessment' })
  })
}
