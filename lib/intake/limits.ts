import 'server-only'
import { createHash } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { emailDomain, normalizeEmailAddress, SHARED_MAILBOX_DOMAINS } from '@/lib/email/address'
import { recipientHash } from '@/lib/email/hash'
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
 * Only hashes are stored. Rows older than two days are pruned here. These
 * are budgets, not a defence against a determined attack: put the Vercel WAF
 * rate limit in front (docs/assessment/CONFIGURATION.md).
 */

export const INTAKE_IP_DAILY_CAP = 5
export const INTAKE_RECIPIENT_DOMAIN_DAILY_CAP = 5

export type IntakeSurface = 'legacy_form' | 'assessment'
export type IntakeRefusal = 'ip_daily_cap' | 'recipient_domain_daily_cap'
export type IntakeDecision = { outcome: 'accepted' | 'duplicate' } | { outcome: 'refused'; reason: IntakeRefusal }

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

export function intakeDomainHash(address: string): string {
  const domain = registrableDomain(emailDomain(normalizeEmailAddress(address) ?? address.trim().toLowerCase()))
  return createHash('sha256').update(`sg-intake-domain:v1:${domain}`).digest('hex')
}

async function reserveIn(tx: Executor, request: IntakeRequest): Promise<IntakeDecision> {
  const recipient = normalizeEmailAddress(request.recipient)
  if (!recipient) throw new Error('Intake recipient must be a normalized address')
  const recipientKey = recipientHash(recipient)
  const domainKey = intakeDomainHash(recipient)
  const domainCapped = !SHARED_MAILBOX_DOMAINS.has(registrableDomain(emailDomain(recipient)))
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('sg-intake-limits-v1', 0))`)
  await tx.execute(sql`delete from intake_attempts where created_at < now() - interval '2 days'`)
  const [counts] = await tx.execute<{ ip: number; recipient: number; domain: number }>(sql`
    select
      count(*) filter (where ${request.ipHash}::text is not null and ip_hash = ${request.ipHash})::int as ip,
      count(*) filter (where recipient_hash = ${recipientKey} and surface = ${request.surface})::int as recipient,
      count(*) filter (where recipient_domain_hash = ${domainKey} and outcome = 'accepted')::int as domain
    from intake_attempts where created_at > now() - interval '24 hours'`)
  if (request.ipHash && counts.ip >= INTAKE_IP_DAILY_CAP) return { outcome: 'refused', reason: 'ip_daily_cap' }
  const outcome = request.dedupeRecipient && counts.recipient > 0 ? 'duplicate' : 'accepted'
  if (outcome === 'accepted' && domainCapped && counts.domain >= INTAKE_RECIPIENT_DOMAIN_DAILY_CAP) return { outcome: 'refused', reason: 'recipient_domain_daily_cap' }
  await tx.execute(sql`insert into intake_attempts (surface, outcome, ip_hash, recipient_hash, recipient_domain_hash)
    values (${request.surface}, ${outcome}, ${request.ipHash}, ${recipientKey}, ${domainKey})`)
  return { outcome }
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
