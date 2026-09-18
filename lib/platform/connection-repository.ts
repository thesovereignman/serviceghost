import 'server-only'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { connectionEvents, customerConnections, tenants } from '@/db/schema'
import { withTenant } from './access'
import { sealCustomerToken } from './credential-vault'
import { DecisionError, requireDecisionRole } from './decisions'

const changeSchema = z.object({ tenantId: z.string().uuid(), expectedVersion: z.number().int().nonnegative() }).strict()

export async function getCustomerConnection(tenantId: string) {
  z.string().uuid().parse(tenantId)
  return withTenant(tenantId, async (tx, actor) => {
    // Explicit allowlist: ciphertext and decrypted credentials never reach RSC,
    // the browser, history, analytics or returned action results.
    const [connection] = await tx.select({ id: customerConnections.id, provider: customerConnections.provider,
      locationId: customerConnections.locationId, version: customerConnections.version, state: customerConnections.state, updatedAt: customerConnections.updatedAt,
    }).from(customerConnections).where(eq(customerConnections.tenantId, tenantId))
    const history = await tx.select({ id: connectionEvents.id, version: connectionEvents.version, kind: connectionEvents.kind, locationId: connectionEvents.locationId, createdAt: connectionEvents.createdAt })
      .from(connectionEvents).where(eq(connectionEvents.tenantId, tenantId)).orderBy(desc(connectionEvents.createdAt)).limit(50)
    return { connection: connection ?? null, history, role: actor.role }
  })
}

/** Records explicit read authorization, NOT a verified provider connection. No
 * provider call is made here. Durable sync will authenticate the saved version.
 */
export async function authorizeCustomerConnection(input: unknown) {
  const data = changeSchema.extend({ locationId: z.string().regex(/^[A-Za-z0-9_-]{1,200}$/), accessToken: z.string().trim().min(1).max(10000), acknowledge: z.literal(true) }).parse(input)
  return withTenant(data.tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'approve')
    await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, data.tenantId)).for('update')
    const [current] = await tx.select({ id: customerConnections.id, version: customerConnections.version }).from(customerConnections).where(eq(customerConnections.tenantId, data.tenantId))
    if ((current?.version ?? 0) !== data.expectedVersion) throw new DecisionError('conflict', 'Connection changed; reload before authorizing')
    const version = data.expectedVersion + 1
    const encryptedToken = sealCustomerToken(data.accessToken, { tenantId: data.tenantId, provider: 'ghl', locationId: data.locationId })
    const values = { locationId: data.locationId, encryptedToken, state: 'authorized' as const, version, authorizedBy: actor.userId, updatedAt: new Date() }
    let id = current?.id
    if (id) await tx.update(customerConnections).set(values).where(and(eq(customerConnections.tenantId, data.tenantId), eq(customerConnections.id, id)))
    else { const [created] = await tx.insert(customerConnections).values({ tenantId: data.tenantId, provider: 'ghl', ...values }).returning({ id: customerConnections.id }); id = created.id }
    await tx.insert(connectionEvents).values({ tenantId: data.tenantId, connectionId: id, version, kind: 'authorized', actorId: actor.userId, locationId: data.locationId })
    return version
  })
}

export async function revokeCustomerConnection(input: unknown) {
  const { tenantId, expectedVersion } = changeSchema.parse(input)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'approve')
    await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, tenantId)).for('update')
    const [current] = await tx.select({ id: customerConnections.id, locationId: customerConnections.locationId, version: customerConnections.version, state: customerConnections.state }).from(customerConnections).where(eq(customerConnections.tenantId, tenantId))
    if (!current) throw new DecisionError('not_found', 'Connection not found')
    if (current.version !== expectedVersion) throw new DecisionError('conflict', 'Connection changed; reload before revoking')
    if (current.state === 'revoked') return current.version
    const version = current.version + 1
    await tx.update(customerConnections).set({ state: 'revoked', encryptedToken: null, version, updatedAt: new Date() }).where(eq(customerConnections.id, current.id))
    await tx.insert(connectionEvents).values({ tenantId, connectionId: current.id, version, kind: 'revoked', actorId: actor.userId, locationId: current.locationId })
    return version
  })
}
