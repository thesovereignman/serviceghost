import 'server-only'
import { sql } from 'drizzle-orm'
import { emailDomain, normalizeEmailAddress, SHARED_MAILBOX_DOMAINS } from '@/lib/email/address'
import { keyedHash, recipientHash } from '@/lib/email/hash'
import { platformDb } from '@/lib/platform/database'
import { registrableDomain } from './registrable-domain'

/**
 * Public-form intake limits (docs/email/SES-RULES.md P6, P19; migration
 * 0006 intake_attempts), checked and recorded atomically under one advisory
 * lock, over a rolling 24 hours:
 *
 * - per IP: INTAKE_IP_DAILY_CAP accepted submissions across every form, when
 *   the IP comes from a trusted platform header (lib/intake/client-ip.ts);
 * - per recipient: a repeat on the same form within 24 hours is a
 *   'duplicate' when the caller asks for dedupe (the legacy form); the
 *   durable intake has its own per-recipient rules;
 * - per registrable recipient domain: INTAKE_RECIPIENT_DOMAIN_DAILY_CAP,
 *   except large shared mailbox providers (gmail.com and similar).
 *
 * Only hashes are stored. Rows older than two days are pruned here, except
 * the legacy form's consent evidence (a row linked to the lead it created,
 * P4), which stays with the lead. These are budgets, not a defence against a
 * determined attack: put the Vercel WAF rate limit in front
 * (docs/assessment/CONFIGURATION.md).
 */

export const INTAKE_IP_DAILY_CAP = 5
export const INTAKE_RECIPIENT_DOMAIN_DAILY_CAP = 5

/** The durable intake, main's legacy scorecard forms, and the other public lead forms that alert staff. */
export type IntakeSurface = 'legacy_form' | 'assessment' | 'contact' | 'waitlist' | 'redesign' | 'roof_estimate'
export type IntakeRefusal = 'ip_daily_cap' | 'recipient_domain_daily_cap'
export type IntakeDecision =
  | { outcome: 'accepted' | 'duplicate'; attemptId: string }
  | { outcome: 'refused'; reason: IntakeRefusal }

export interface IntakeRequest {
  surface: IntakeSurface
  /** From intakeIpHash(); null skips the per-IP cap. */
  ipHash: string | null
  /** The normalized recipient address. */
  recipient: string
  /** Treat a second submission for the same recipient on this form within 24 hours as a duplicate. */
  dedupeRecipient: boolean
}

type Executor = Pick<ReturnType<typeof platformDb>, 'execute'>

export class IntakeLimitError extends Error {
  constructor(readonly reason: IntakeRefusal) {
    super('Please try again tomorrow. We have received several requests from here today.')
    this.name = 'IntakeLimitError'
  }
}

/** Keyed like the recipient hashes (lib/email/hash.ts): not reversible without SG_EMAIL_HASH_SECRET. */
export function intakeDomainHash(address: string): string {
  const domain = registrableDomain(emailDomain(normalizeEmailAddress(address) ?? address.trim().toLowerCase()))
  return keyedHash('sg-intake-domain:v1', domain)
}

async function reserveIn(tx: Executor, request: IntakeRequest): Promise<IntakeDecision> {
  const recipient = normalizeEmailAddress(request.recipient)
  if (!recipient) throw new Error('Intake recipient must be a normalized address')
  const recipientKey = recipientHash(recipient)
  const domainKey = intakeDomainHash(recipient)
  const domainCapped = !SHARED_MAILBOX_DOMAINS.has(registrableDomain(emailDomain(recipient)))
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('sg-intake-limits-v1', 0))`)
  await tx.execute(sql`delete from intake_attempts where created_at < now() - interval '2 days' and object_id is null`)
  const [counts] = await tx.execute<{ ip: number; recipient: number; domain: number }>(sql`
    select
      count(*) filter (where ${request.ipHash}::text is not null and ip_hash = ${request.ipHash})::int as ip,
      count(*) filter (where recipient_hash = ${recipientKey} and surface = ${request.surface})::int as recipient,
      count(*) filter (where recipient_domain_hash = ${domainKey} and outcome = 'accepted')::int as domain
    from intake_attempts where created_at > now() - interval '24 hours'`)
  if (request.ipHash && counts.ip >= INTAKE_IP_DAILY_CAP) return { outcome: 'refused', reason: 'ip_daily_cap' }
  const outcome = request.dedupeRecipient && counts.recipient > 0 ? 'duplicate' : 'accepted'
  if (outcome === 'accepted' && domainCapped && counts.domain >= INTAKE_RECIPIENT_DOMAIN_DAILY_CAP) return { outcome: 'refused', reason: 'recipient_domain_daily_cap' }
  const [row] = await tx.execute<{ id: string }>(sql`insert into intake_attempts (surface, outcome, ip_hash, recipient_hash, recipient_domain_hash)
    values (${request.surface}, ${outcome}, ${request.ipHash}, ${recipientKey}, ${domainKey}) returning id`)
  return { outcome, attemptId: row.id }
}

/**
 * Check and record one submission. Pass the caller's transaction to make the
 * reservation part of it (the durable intake); otherwise it commits on its
 * own. Throws when the database is unavailable.
 */
export async function reserveIntakeSlot(request: IntakeRequest, tx?: Executor): Promise<IntakeDecision> {
  if (tx) return reserveIn(tx, request)
  return platformDb().transaction((own) => reserveIn(own, request))
}

/**
 * Read-only: has this IP already used its daily cap? Run before any DNS work,
 * so refused submissions cost no MX lookup (P6). false when the IP is unknown.
 */
export async function intakeIpOverCap(ipHash: string | null, db: Executor = platformDb()): Promise<boolean> {
  if (!ipHash) return false
  const [row] = await db.execute<{ n: number }>(sql`select count(*)::int as n from intake_attempts
    where ip_hash = ${ipHash} and created_at > now() - interval '24 hours'`)
  return row.n >= INTAKE_IP_DAILY_CAP
}

/**
 * Record a submission refused because its email domain has no MX, so that
 * scripted posts with made-up domains still count toward the per-IP cap.
 */
export async function recordIntakeRefusal(request: Omit<IntakeRequest, 'dedupeRecipient'>, db: Executor = platformDb()): Promise<void> {
  const recipient = normalizeEmailAddress(request.recipient)
  if (!recipient) return
  await db.execute(sql`insert into intake_attempts (surface, outcome, ip_hash, recipient_hash, recipient_domain_hash)
    values (${request.surface}, 'refused_no_mx', ${request.ipHash}, ${recipientHash(recipient)}, ${intakeDomainHash(recipient)})`)
}

/**
 * P4 consent evidence: tie a reserved attempt to the lead it created and the
 * version of the request wording shown. Call inside the transaction that
 * inserted the lead.
 */
export async function linkIntakeEvidence(db: Executor, attemptId: string, objectId: string, wordingVersion: string): Promise<void> {
  await db.execute(sql`update intake_attempts set object_id = ${objectId}, wording_version = ${wordingVersion} where id = ${attemptId}::uuid`)
}
