import 'server-only'
import { randomUUID } from 'node:crypto'
import { and, asc, desc, eq, lte, or } from 'drizzle-orm'
import { z } from 'zod'
import { customerConnections, opportunitySnapshots, opportunitySyncJobs, tenants } from '@/db/schema'
import { withTenant } from './access'
import { platformDb } from './database'
import { DecisionError, requireDecisionRole } from './decisions'
import { openCustomerToken } from './credential-vault'
import { GhlReadError, readGhlOpportunities, type OpportunitySnapshot } from './ghl-opportunities'

const MAX_ATTEMPTS = 3
const LEASE_MS = 20 * 60 * 1000

export async function enqueueOpportunitySync(input: unknown) {
  const { tenantId, requestKey, connectionVersion } = z.object({ tenantId: z.string().uuid(), requestKey: z.string().uuid(), connectionVersion: z.number().int().positive() }).strict().parse(input)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'edit')
    await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, tenantId)).for('update')
    const [connection] = await tx.select().from(customerConnections).where(eq(customerConnections.tenantId, tenantId))
    if (!connection || connection.state !== 'authorized' || connection.version !== connectionVersion) throw new DecisionError('conflict', 'Authorize the current connection before requesting a sync')
    const [existing] = await tx.select({ id: opportunitySyncJobs.id }).from(opportunitySyncJobs).where(and(eq(opportunitySyncJobs.tenantId, tenantId), eq(opportunitySyncJobs.requestKey, requestKey)))
    if (existing) return existing.id
    const [latest] = await tx.select().from(opportunitySyncJobs).where(and(eq(opportunitySyncJobs.tenantId, tenantId), eq(opportunitySyncJobs.connectionVersion, connectionVersion))).orderBy(desc(opportunitySyncJobs.createdAt)).limit(1)
    if (latest && (latest.state === 'queued' || latest.state === 'running')) return latest.id
    if (latest && Date.now() - latest.createdAt.getTime() < 5 * 60 * 1000) throw new DecisionError('conflict', 'A sync was recently requested. Wait five minutes before requesting another.')
    const [job] = await tx.insert(opportunitySyncJobs).values({ tenantId, connectionId: connection.id, connectionVersion, requestKey, requestedBy: actor.userId }).returning({ id: opportunitySyncJobs.id })
    return job.id
  })
}

export async function getOpportunitySyncState(tenantId: string) {
  z.string().uuid().parse(tenantId)
  return withTenant(tenantId, async (tx) => {
    const jobs = await tx.select({ id: opportunitySyncJobs.id, connectionVersion: opportunitySyncJobs.connectionVersion, state: opportunitySyncJobs.state, attempts: opportunitySyncJobs.attempts, errorCode: opportunitySyncJobs.errorCode, createdAt: opportunitySyncJobs.createdAt, completedAt: opportunitySyncJobs.completedAt })
      .from(opportunitySyncJobs).where(eq(opportunitySyncJobs.tenantId, tenantId)).orderBy(desc(opportunitySyncJobs.createdAt)).limit(10)
    const [snapshot] = await tx.select().from(opportunitySnapshots).where(eq(opportunitySnapshots.tenantId, tenantId)).orderBy(desc(opportunitySnapshots.createdAt)).limit(1)
    return { jobs, snapshot: snapshot ?? null }
  })
}

/** Trusted worker entry point only, never a browser-callable Server Action.
 * Durable leases permit crash recovery; fencing prevents a replaced worker from
 * committing. Retries apply only to reads, never external writes or spending.
 */
export async function runNextOpportunitySync(options: { fetcher?: typeof fetch } = {}) {
  const db = platformDb()
  const claimed = await db.transaction(async (tx) => {
    const now = new Date()
    const [job] = await tx.select().from(opportunitySyncJobs).where(or(
      and(eq(opportunitySyncJobs.state, 'queued'), lte(opportunitySyncJobs.availableAt, now)),
      and(eq(opportunitySyncJobs.state, 'running'), lte(opportunitySyncJobs.leaseExpiresAt, now)),
    )).orderBy(asc(opportunitySyncJobs.availableAt)).limit(1).for('update', { skipLocked: true })
    if (!job) return null
    const [connection] = await tx.select({ token: customerConnections.encryptedToken, state: customerConnections.state, version: customerConnections.version, locationId: customerConnections.locationId, tenantStatus: tenants.status })
      .from(customerConnections).innerJoin(tenants, eq(tenants.id, customerConnections.tenantId))
      .where(and(eq(customerConnections.id, job.connectionId), eq(customerConnections.tenantId, job.tenantId)))
    if (!connection || connection.state !== 'authorized' || connection.version !== job.connectionVersion || !connection.token || connection.tenantStatus === 'archived') {
      await tx.update(opportunitySyncJobs).set({ state: 'cancelled', leaseToken: null, leaseExpiresAt: null, completedAt: now, errorCode: 'connection_unavailable' }).where(eq(opportunitySyncJobs.id, job.id))
      return { terminal: true as const, id: job.id, state: 'cancelled' as const }
    }
    if (job.attempts >= MAX_ATTEMPTS) {
      await tx.update(opportunitySyncJobs).set({ state: 'failed', leaseToken: null, leaseExpiresAt: null, completedAt: now, errorCode: 'attempts_exhausted' }).where(eq(opportunitySyncJobs.id, job.id))
      return { terminal: true as const, id: job.id, state: 'failed' as const }
    }
    const leaseToken = randomUUID()
    await tx.update(opportunitySyncJobs).set({ state: 'running', attempts: job.attempts + 1, leaseToken, leaseExpiresAt: new Date(now.getTime() + LEASE_MS), errorCode: null }).where(eq(opportunitySyncJobs.id, job.id))
    return { terminal: false as const, job, connection, leaseToken, attempts: job.attempts + 1 }
  })
  if (!claimed) return null
  if (claimed.terminal) return { jobId: claimed.id, state: claimed.state }
  let snapshot: OpportunitySnapshot | undefined
  let errorCode = 'credential_unavailable'
  let retryable = false
  try {
    const accessToken = openCustomerToken(claimed.connection.token!, { tenantId: claimed.job.tenantId, provider: 'ghl', locationId: claimed.connection.locationId })
    snapshot = await readGhlOpportunities({ tenantId: claimed.job.tenantId, locationId: claimed.connection.locationId, accessToken }, { fetcher: options.fetcher })
  } catch (error) {
    if (error instanceof GhlReadError) {
      errorCode = error.code
      retryable = ['transport', 'rate_limited', 'pagination_changed'].includes(error.code) || (error.code === 'provider' && (error.status ?? 0) >= 500)
    }
  }
  return db.transaction(async (tx) => {
    const now = new Date()
    const [job] = await tx.select().from(opportunitySyncJobs).where(eq(opportunitySyncJobs.id, claimed.job.id)).for('update')
    if (!job || job.state !== 'running' || job.leaseToken !== claimed.leaseToken || !job.leaseExpiresAt || job.leaseExpiresAt <= now) return { jobId: claimed.job.id, state: 'lease_lost' as const }
    // Lock the current authorization while committing. A revoke/replacement
    // during collection discards the result; already-sent reads cannot be undone.
    const [connection] = await tx.select({ state: customerConnections.state, version: customerConnections.version, tenantStatus: tenants.status }).from(customerConnections)
      .innerJoin(tenants, eq(tenants.id, customerConnections.tenantId)).where(and(eq(customerConnections.id, job.connectionId), eq(customerConnections.tenantId, job.tenantId))).for('share')
    const usable = connection?.state === 'authorized' && connection.version === job.connectionVersion && connection.tenantStatus !== 'archived'
    const state = !usable ? 'cancelled' : snapshot ? 'succeeded' : retryable && claimed.attempts < MAX_ATTEMPTS ? 'queued' : 'failed'
    if (usable && snapshot) await tx.insert(opportunitySnapshots).values({ tenantId: job.tenantId, jobId: job.id, connectionVersion: job.connectionVersion, snapshot })
    await tx.update(opportunitySyncJobs).set({ state, leaseToken: null, leaseExpiresAt: null,
      completedAt: state === 'queued' ? null : now,
      availableAt: new Date(now.getTime() + 60_000 * 2 ** (claimed.attempts - 1)),
      errorCode: !usable ? 'connection_unavailable' : snapshot ? null : errorCode,
    }).where(eq(opportunitySyncJobs.id, job.id))
    return { jobId: job.id, state }
  })
}
