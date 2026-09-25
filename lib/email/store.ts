import 'server-only'
import { and, eq, sql } from 'drizzle-orm'
import { emailMarketingOptOuts, emailSends, emailSuppressions } from '@/db/schema'
import { emailDb, platformDb } from '@/lib/platform/database'
import { BRAND_CAP_EXEMPT_CAMPAIGN_IDS, BRAND_DAILY_CAP, RECIPIENT_DOMAIN_DAILY_CAP } from './campaigns'
import type { ConsentQuery, GuardStore, ReservationRequest, SendCompletion } from './guard'

/**
 * The database side of lib/email/guard.ts: consent lookups, the app
 * suppression list and the email_sends log (migration 0005). Addresses are
 * compared in the source tables and never written to the email tables; only
 * the hashes from lib/email/hash.ts are.
 *
 * The guard's four calls (hasConsent, isSuppressed, reserve, complete) use
 * their own pool, emailDb(): senders such as the assessment email worker call
 * the guard from inside a platformDb() transaction (lib/platform/database.ts).
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
/** Rows that may have reached SES: a crashed 'reserved' row counts too. */
const COUNTED = sql`status in ('reserved', 'accepted', 'uncertain')`
const UTC_DAY_START = sql`date_trunc('day', now() at time zone 'UTC') at time zone 'UTC'`

async function exists(query: ReturnType<typeof sql>): Promise<boolean> {
  const rows = await emailDb().execute(query)
  return rows.length > 0
}

export async function hasConsent({ consent, recipient, objectId, doubleOptIn }: ConsentQuery): Promise<boolean> {
  switch (consent) {
    case 'lead_form':
      // The recipient submitted this lead through a site form in the last day,
      // and the consent evidence for it exists (P4): the intake attempt with
      // the request wording version, the IP hash and the time.
      if (!UUID.test(objectId)) return false
      return exists(sql`select 1 from leads l join intake_attempts a on a.object_id = l.id::text
        where l.id = ${objectId}::uuid and lower(l.email) = ${recipient} and l.source = 'assessment'
        and l.created_at > now() - interval '1 day' and a.surface = 'legacy_form' and a.wording_version is not null limit 1`)
    case 'assessment_case':
      // The recipient created the case this outbox row belongs to; news also
      // needs the confirmed double opt-in (P5).
      if (!UUID.test(objectId)) return false
      return exists(sql`select 1 from assessment_outbox o join assessment_cases c on c.id = o.case_id
        where o.id = ${objectId}::uuid and lower(c.email) = ${recipient} and c.suppressed_at is null
        and (${!doubleOptIn} or c.reminder_confirmed_at is not null) limit 1`)
    case 'platform_member':
      // An invited member with an active membership asked for the link.
      return exists(sql`select 1 from platform_users u join tenant_memberships m on m.user_id = u.id
        where u.id = ${objectId} and lower(u.email) = ${recipient} and m.revoked_at is null limit 1`)
    default:
      return false
  }
}

/**
 * C10: the country the recipient gave with their own request. Only the
 * durable assessment intake asks (assessment_cases.country); the legacy forms
 * and sign-in record none, so their mail is never commercial.
 */
export async function recipientCountry({ consent, recipient, objectId }: ConsentQuery): Promise<string | null> {
  if (consent !== 'assessment_case' || !UUID.test(objectId)) return null
  const [row] = await emailDb().execute<{ country: string | null }>(sql`select c.country from assessment_outbox o
    join assessment_cases c on c.id = o.case_id where o.id = ${objectId}::uuid and lower(c.email) = ${recipient} limit 1`)
  return row?.country ?? null
}

/**
 * U6-U8 and the unsubscribe scopes: bounces, complaints and operator
 * suppressions block every campaign; a "stop all" unsubscribe blocks every
 * campaign except sign-in links; a marketing-only opt-out (migration 0006)
 * blocks news-stream mail only, never the scorecard or the plan (R1).
 */
export async function isSuppressed(recipientHash: string, { ignoreUnsubscribe, marketing }: { ignoreUnsubscribe: boolean; marketing: boolean }): Promise<boolean> {
  return exists(sql`select 1 from email_suppressions where recipient_hash = ${recipientHash}
      and (${!ignoreUnsubscribe} or reason <> 'unsubscribe')
    union all
    select 1 from email_marketing_opt_outs where ${marketing} and recipient_hash = ${recipientHash}
    limit 1`)
}

/**
 * Check every cap and insert the 'reserved' row in one transaction under a
 * global advisory lock, so two concurrent sends cannot both take the last
 * slot (V1). The row is committed before SES is called.
 *
 * The brand total and the per-domain count leave out the campaigns exempt
 * from them (sign-in links, lib/email/campaigns.ts), so requests nobody has
 * to prove anything to make cannot use up the cap for every other send.
 */
export async function reserve(request: ReservationRequest) {
  const { campaign } = request
  const exempt = sql`campaign_id not in (${sql.join(BRAND_CAP_EXEMPT_CAMPAIGN_IDS.map((id) => sql`${id}`), sql`, `)})`
  const cooldown = campaign.recipientCooldownSeconds ?? 0
  return emailDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('sg-email-guard-v1', 0))`)
    const [counts] = await tx.execute<{ brand: number; campaign: number; recipient: number; cooldown: number; domain: number; object: number }>(sql`
      select
        count(*) filter (where sent_at >= ${UTC_DAY_START} and ${exempt})::int as brand,
        count(*) filter (where sent_at >= ${UTC_DAY_START} and campaign_id = ${campaign.id})::int as campaign,
        count(*) filter (where sent_at > now() - interval '24 hours' and campaign_id = ${campaign.id}
          and recipient_hash = ${request.recipientHash})::int as recipient,
        count(*) filter (where sent_at > now() - make_interval(secs => ${cooldown}) and campaign_id = ${campaign.id}
          and recipient_hash = ${request.recipientHash})::int as cooldown,
        count(*) filter (where sent_at >= ${UTC_DAY_START} and stream <> 'internal' and ${exempt} and domain_hash = ${request.domainHash})::int as domain,
        count(*) filter (where sent_at > now() - interval '24 hours' and campaign_id = ${campaign.id}
          and object_id = ${request.objectId})::int as object
      from email_sends where ${COUNTED} and sent_at > now() - interval '48 hours'`)
    if (campaign.brandCapped && counts.brand >= BRAND_DAILY_CAP) return { ok: false as const, reason: 'brand_daily_cap' as const }
    if (campaign.dailyBudget !== null && counts.campaign >= campaign.dailyBudget) return { ok: false as const, reason: 'campaign_daily_budget' as const }
    if (campaign.perObjectPerDay !== null && counts.object >= campaign.perObjectPerDay) return { ok: false as const, reason: 'object_cooldown' as const }
    if (campaign.perRecipientPerDay !== null && counts.recipient >= campaign.perRecipientPerDay) return { ok: false as const, reason: 'recipient_daily_limit' as const }
    if (campaign.recipientCooldownSeconds !== null && counts.cooldown > 0) return { ok: false as const, reason: 'recipient_cooldown' as const }
    if (campaign.brandCapped && request.domainCapped && counts.domain >= RECIPIENT_DOMAIN_DAILY_CAP) return { ok: false as const, reason: 'recipient_domain_daily_cap' as const }
    const [row] = await tx.insert(emailSends).values({
      campaignId: campaign.id, stream: campaign.stream, messageKind: request.kind, objectId: request.objectId,
      recipientHash: request.recipientHash, domainHash: request.domainHash, status: 'reserved',
    }).returning({ id: emailSends.id })
    return { ok: true as const, sendId: row.id }
  })
}

export async function complete(sendId: string, completion: SendCompletion): Promise<void> {
  await emailDb().update(emailSends).set(completion.status === 'accepted'
    ? { status: 'accepted', messageId: completion.messageId, acceptedAt: sql`now()`, error: null }
    : { status: completion.status, error: completion.error.slice(0, 200) })
    .where(and(eq(emailSends.id, sendId), eq(emailSends.status, 'reserved')))
}

export function emailGuardStore(): GuardStore {
  return { hasConsent, recipientCountry, isSuppressed, reserve, complete }
}

// ---------------------------------------------------------------------------
// Suppressions and SES events (U6-U8), for every Service Ghost campaign.
// ---------------------------------------------------------------------------

export type SuppressionReason = 'bounce' | 'complaint' | 'unsubscribe' | 'operator'
export type SuppressionSource = 'ses_event' | 'unsubscribe_link' | 'operator'

type Writer = Pick<ReturnType<typeof platformDb>, 'insert'>

/** Idempotent: one row per recipient hash and reason. Works inside a caller's transaction. */
export async function insertSuppression(db: Writer, row: {
  recipientHash: string; reason: SuppressionReason; source: SuppressionSource; campaignId?: string | null; messageId?: string | null
}): Promise<void> {
  await db.insert(emailSuppressions).values({
    recipientHash: row.recipientHash, reason: row.reason, source: row.source,
    campaignId: row.campaignId ?? null, messageId: row.messageId ?? null,
  }).onConflictDoNothing({ target: [emailSuppressions.recipientHash, emailSuppressions.reason] })
}

/** Idempotent: one marketing-only opt-out per recipient hash (migration 0006). */
export async function insertMarketingOptOut(db: Writer, row: {
  recipientHash: string; source: 'one_click' | 'unsubscribe_link' | 'operator'; campaignId?: string | null
}): Promise<void> {
  await db.insert(emailMarketingOptOuts).values({ recipientHash: row.recipientHash, source: row.source, campaignId: row.campaignId ?? null })
    .onConflictDoNothing({ target: [emailMarketingOptOuts.recipientHash] })
}

/**
 * An unsubscribe from a brand-wide link (lib/email/opt-out.ts), applied at
 * once (U5): 'all' stops every campaign but sign-in links, 'marketing' stops
 * news-stream mail only. Assessment links go through
 * lib/assessment/repository.ts instead, which also updates the case.
 */
export async function recordUnsubscribe(recipientHash: string, scope: 'all' | 'marketing', source: 'one_click' | 'unsubscribe_link'): Promise<void> {
  if (scope === 'all') await insertSuppression(platformDb(), { recipientHash, reason: 'unsubscribe', source: 'unsubscribe_link' })
  else await insertMarketingOptOut(platformDb(), { recipientHash, source })
}

/**
 * Apply one SES bounce, complaint or delivery event: permanent bounces and
 * complaints suppress each affected recipient brand-wide (hashes from the
 * event, or from email_sends by message id when the event names none), and
 * the matching email_sends row records the latest event.
 */
export async function recordSesEmailEvent(event: {
  type: 'bounce' | 'complaint' | 'delivery'; messageId: string; campaignId: string; occurredAt: string; recipientHashes: string[]
}): Promise<{ suppressed: number }> {
  return platformDb().transaction(async (tx) => {
    const [send] = await tx.update(emailSends).set({ lastEvent: event.type, lastEventAt: new Date(event.occurredAt) })
      .where(eq(emailSends.messageId, event.messageId)).returning({ recipientHash: emailSends.recipientHash })
    if (event.type === 'delivery') return { suppressed: 0 }
    const hashes = new Set(event.recipientHashes.length ? event.recipientHashes : send ? [send.recipientHash] : [])
    for (const hash of hashes) {
      await insertSuppression(tx, { recipientHash: hash, reason: event.type, source: 'ses_event', campaignId: event.campaignId, messageId: event.messageId })
    }
    return { suppressed: hashes.size }
  })
}
