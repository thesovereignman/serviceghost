import 'server-only'
import { randomUUID } from 'node:crypto'
import { and, asc, desc, eq, or, sql } from 'drizzle-orm'
import { z } from 'zod'
import { customerConnections, opportunitySnapshots, opportunitySyncJobs, tenants } from '@/db/schema'
import { withTenant } from './access'
import { platformDb } from './database'
import { DecisionError, requireDecisionRole } from './decisions'
import { openCustomerToken } from './credential-vault'
import { GhlReadError, readGhlOpportunities, type OpportunitySnapshot } from './ghl-opportunities'
import { opportunitySnapshotSchema } from './opportunity-snapshot'
import { collectedDisplay, collectedEvidence } from './snapshot-evidence'
import { snapshotRetrievalState } from './opportunity-sync-policy'
import { backoffMs, classifyProviderFailure, MAX_SYNC_ATTEMPTS, MIN_SYNC_INTERVAL_MS, resolveJobOutcome, SYNC_LEASE_MS, UNCLASSIFIED_FAILURE } from './opportunity-sync-policy'

export async function enqueueOpportunitySync(input: unknown) {
  const { tenantId, requestKey, connectionVersion } = z.object({ tenantId: z.string().uuid(), requestKey: z.string().uuid(), connectionVersion: z.number().int().positive() }).strict().parse(input)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'edit')
    await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, tenantId)).for('update')
    const [connection] = await tx.select().from(customerConnections).where(eq(customerConnections.tenantId, tenantId))
    if (!connection || connection.state !== 'authorized' || connection.version !== connectionVersion) throw new DecisionError('conflict', 'Authorize the current connection before requesting a sync')
    const [existing] = await tx.select({ id: opportunitySyncJobs.id }).from(opportunitySyncJobs).where(and(eq(opportunitySyncJobs.tenantId, tenantId), eq(opportunitySyncJobs.requestKey, requestKey)))
    if (existing) return existing.id
    // Recency is judged by the database clock, like every other job timing.
    const [latest] = await tx.select({ id: opportunitySyncJobs.id, state: opportunitySyncJobs.state, recent: sql<boolean>`${opportunitySyncJobs.createdAt} > now() - make_interval(secs => ${MIN_SYNC_INTERVAL_MS / 1000})` })
      .from(opportunitySyncJobs).where(and(eq(opportunitySyncJobs.tenantId, tenantId), eq(opportunitySyncJobs.connectionVersion, connectionVersion))).orderBy(desc(opportunitySyncJobs.createdAt)).limit(1)
    if (latest && (latest.state === 'queued' || latest.state === 'running')) return latest.id
    if (latest && latest.recent) throw new DecisionError('conflict', 'A sync was recently requested. Wait five minutes before requesting another.')
    const [job] = await tx.insert(opportunitySyncJobs).values({ tenantId, connectionId: connection.id, connectionVersion, requestKey, requestedBy: actor.userId }).returning({ id: opportunitySyncJobs.id })
    return job.id
  })
}

export async function getOpportunitySyncState(tenantId: string) {
  z.string().uuid().parse(tenantId)
  return withTenant(tenantId, async (tx) => {
    const jobs = await tx.select({ id: opportunitySyncJobs.id, connectionVersion: opportunitySyncJobs.connectionVersion, state: opportunitySyncJobs.state, attempts: opportunitySyncJobs.attempts, errorCode: opportunitySyncJobs.errorCode, createdAt: opportunitySyncJobs.createdAt, completedAt: opportunitySyncJobs.completedAt })
      .from(opportunitySyncJobs).where(eq(opportunitySyncJobs.tenantId, tenantId)).orderBy(desc(opportunitySyncJobs.createdAt)).limit(10)
    const [snapshot] = await tx.select({ id: opportunitySnapshots.id, snapshot: opportunitySnapshots.snapshot, createdAt: opportunitySnapshots.createdAt, now: sql<Date>`now()`.mapWith(opportunitySnapshots.createdAt) })
      .from(opportunitySnapshots).where(eq(opportunitySnapshots.tenantId, tenantId)).orderBy(desc(opportunitySnapshots.createdAt)).limit(1)
    return { jobs, snapshot: snapshot ?? null }
  })
}

/** Trusted worker entry point only, never a browser-callable Server Action.
 * Durable leases permit crash recovery; fencing prevents a replaced worker from
 * committing. Retries apply only to reads, never external writes or spending.
 */
export async function runNextOpportunitySync(options: { fetcher?: typeof fetch } = {}) {
  const db = platformDb()
  // Every time comparison below is made by the database. The worker's own clock
  // is never trusted to decide that a job is due or that a lease has expired.
  const dbNow = sql`now()`
  const claimed = await db.transaction(async (tx) => {
    const [job] = await tx.select().from(opportunitySyncJobs).where(or(
      and(eq(opportunitySyncJobs.state, 'queued'), sql`${opportunitySyncJobs.availableAt} <= now()`),
      and(eq(opportunitySyncJobs.state, 'running'), sql`${opportunitySyncJobs.leaseExpiresAt} <= now()`),
    )).orderBy(asc(opportunitySyncJobs.availableAt)).limit(1).for('update', { skipLocked: true })
    if (!job) return null
    const [connection] = await tx.select({ token: customerConnections.encryptedToken, state: customerConnections.state, version: customerConnections.version, locationId: customerConnections.locationId, tenantStatus: tenants.status })
      .from(customerConnections).innerJoin(tenants, eq(tenants.id, customerConnections.tenantId))
      .where(and(eq(customerConnections.id, job.connectionId), eq(customerConnections.tenantId, job.tenantId)))
    if (!connection || connection.state !== 'authorized' || connection.version !== job.connectionVersion || !connection.token || connection.tenantStatus === 'archived') {
      await tx.update(opportunitySyncJobs).set({ state: 'cancelled', leaseToken: null, leaseExpiresAt: null, completedAt: dbNow, errorCode: 'connection_unavailable' }).where(eq(opportunitySyncJobs.id, job.id))
      return { terminal: true as const, id: job.id, state: 'cancelled' as const }
    }
    if (job.attempts >= MAX_SYNC_ATTEMPTS) {
      await tx.update(opportunitySyncJobs).set({ state: 'failed', leaseToken: null, leaseExpiresAt: null, completedAt: dbNow, errorCode: 'attempts_exhausted' }).where(eq(opportunitySyncJobs.id, job.id))
      return { terminal: true as const, id: job.id, state: 'failed' as const }
    }
    const leaseToken = randomUUID()
    await tx.update(opportunitySyncJobs).set({ state: 'running', attempts: job.attempts + 1, leaseToken, leaseExpiresAt: sql`now() + make_interval(secs => ${SYNC_LEASE_MS / 1000})`, errorCode: null }).where(eq(opportunitySyncJobs.id, job.id))
    return { terminal: false as const, job, connection, leaseToken, attempts: job.attempts + 1 }
  })
  if (!claimed) return null
  if (claimed.terminal) return { jobId: claimed.id, state: claimed.state }
  let snapshot: OpportunitySnapshot | undefined
  let errorCode = UNCLASSIFIED_FAILURE
  let retryable = false
  try {
    const accessToken = openCustomerToken(claimed.connection.token!, { tenantId: claimed.job.tenantId, provider: 'ghl', locationId: claimed.connection.locationId })
    snapshot = await readGhlOpportunities({ tenantId: claimed.job.tenantId, locationId: claimed.connection.locationId, accessToken }, { fetcher: options.fetcher })
  } catch (error) {
    const classified = classifyProviderFailure(error instanceof GhlReadError ? error.code : null, error instanceof GhlReadError ? error.status : undefined)
    errorCode = classified.errorCode
    retryable = classified.retryable
  }
  return db.transaction(async (tx) => {
    const [job] = await tx.select({ id: opportunitySyncJobs.id, tenantId: opportunitySyncJobs.tenantId, connectionId: opportunitySyncJobs.connectionId, connectionVersion: opportunitySyncJobs.connectionVersion, state: opportunitySyncJobs.state, leaseToken: opportunitySyncJobs.leaseToken, leaseHeld: sql<boolean>`${opportunitySyncJobs.leaseExpiresAt} > now()` })
      .from(opportunitySyncJobs).where(eq(opportunitySyncJobs.id, claimed.job.id)).for('update')
    if (!job || job.state !== 'running' || job.leaseToken !== claimed.leaseToken || !job.leaseHeld) return { jobId: claimed.job.id, state: 'lease_lost' as const }
    // Lock the current authorization while committing. A revoke/replacement
    // during collection discards the result; already-sent reads cannot be undone.
    const [connection] = await tx.select({ state: customerConnections.state, version: customerConnections.version, tenantStatus: tenants.status }).from(customerConnections)
      .innerJoin(tenants, eq(tenants.id, customerConnections.tenantId)).where(and(eq(customerConnections.id, job.connectionId), eq(customerConnections.tenantId, job.tenantId))).for('share')
    const usable = connection?.state === 'authorized' && connection.version === job.connectionVersion && connection.tenantStatus !== 'archived'
    const state = resolveJobOutcome({ usable, collected: Boolean(snapshot), retryable, attempts: claimed.attempts })
    if (usable && snapshot) await tx.insert(opportunitySnapshots).values({ tenantId: job.tenantId, jobId: job.id, connectionVersion: job.connectionVersion, snapshot })
    await tx.update(opportunitySyncJobs).set({ state, leaseToken: null, leaseExpiresAt: null,
      completedAt: state === 'queued' ? null : dbNow,
      availableAt: sql`now() + make_interval(secs => ${backoffMs(claimed.attempts) / 1000})`,
      errorCode: !usable ? 'connection_unavailable' : snapshot ? null : errorCode,
    }).where(eq(opportunitySyncJobs.id, job.id))
    return { jobId: job.id, state }
  })
}

/** The single most recent stored retrieval, reduced to what a decision page may
 * render. The snapshot jsonb, its records array and summarizeOpportunities'
 * stage identifiers never leave this function. Inside withTenant, so it inherits
 * the membership recheck, archived-tenant rejection and MFA step-up.
 */
export async function attachableSnapshot(tenantId: string) {
  z.string().uuid().parse(tenantId)
  return withTenant(tenantId, async (tx) => {
    const [row] = await tx.select({ id: opportunitySnapshots.id, snapshot: opportunitySnapshots.snapshot,
      createdAt: opportunitySnapshots.createdAt, now: sql<Date>`now()`.mapWith(opportunitySnapshots.createdAt) })
      .from(opportunitySnapshots).where(eq(opportunitySnapshots.tenantId, tenantId))
      .orderBy(desc(opportunitySnapshots.createdAt)).limit(1)
    if (!row) return { state: 'none' as const }
    const parsed = opportunitySnapshotSchema.safeParse(row.snapshot)
    if (!parsed.success || parsed.data.tenantId !== tenantId) return { state: 'unreadable' as const, storedAt: row.createdAt.toISOString() }
    return {
      state: 'ready' as const,
      retrieval: snapshotRetrievalState({ fetchedAt: parsed.data.fetchedAt, storedAt: row.createdAt, now: row.now }),
      storedAt: row.createdAt.toISOString(),
      evidence: collectedEvidence(row.id, parsed.data),
      display: collectedDisplay(parsed.data),
    }
  })
}
