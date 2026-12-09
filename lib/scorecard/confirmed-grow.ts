import { sql } from 'drizzle-orm'
import { db } from '@/db'
import { confirmedGrowRecipientDigest, publicBusinessOrigin } from '@/lib/scorecard/confirmed-grow-config'
import { isEmailSuppressed } from '@/lib/email/suppression'
import type { EmailTokenPayload } from '@/lib/email/tokens'

export { isConfirmedGrowDeliveryConfigured } from '@/lib/scorecard/confirmed-grow-config'

/** Called only for a signed token from the explicit confirmation POST. */
export async function confirmGrowRequest(
  token: EmailTokenPayload,
): Promise<'confirmed' | 'already' | 'invalid'> {
  const websiteOrigin = publicBusinessOrigin(token.websiteOrigin ?? '')
  if (!websiteOrigin) return 'invalid'
  if (await isEmailSuppressed(token.email, true)) return 'invalid'

  // No separate enqueue callback: if the insert fails, Postgres rolls back the
  // confirmation and the owner can safely use the same link again.
  const queued = await db.execute(sql`
    WITH confirmed AS (
      UPDATE leads AS l SET email_confirmed_at = now(), email_opt_in_jti = NULL
       WHERE l.id = ${token.leadId}::uuid AND l.source = 'jason-report-grow'
         AND l.email_opt_in_jti = ${token.jti} AND l.email_confirmed_at IS NULL AND l.website_url = ${websiteOrigin}
         AND lower(l.email) = ${token.email.toLowerCase()} AND l.status <> 'spam'
         AND statement_timestamp() < to_timestamp(${token.exp})
         AND NOT EXISTS (SELECT 1 FROM email_suppressions s WHERE s.email = lower(l.email))
       RETURNING l.id, l.website_url
    )
    INSERT INTO sg_grow_scorecard_jobs (lead_id, website_url, recipient_digest)
    SELECT id, website_url, ${confirmedGrowRecipientDigest(token.email)} FROM confirmed RETURNING lead_id
  `)
  if (queued.length) return 'confirmed'

  // Another request may have consumed this token while this one was in flight.
  const existing = await db.execute(sql`
    SELECT 1 FROM sg_grow_scorecard_jobs j JOIN leads l ON l.id = j.lead_id
     WHERE l.id = ${token.leadId}::uuid AND l.source = 'jason-report-grow' AND j.website_url = ${websiteOrigin}
       AND lower(l.email) = ${token.email.toLowerCase()} AND l.email_confirmed_at IS NOT NULL
  `)
  return existing.length ? 'already' : 'invalid'
}
