import 'server-only'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { businessFoundations, foundationConfirmations, tenants } from '@/db/schema'
import { withTenant } from './access'
import { businessFoundationSchema, foundationHash, foundationReadiness } from './business-foundation'
import { DecisionError, requireDecisionRole } from './decisions'

const revisionInput = z.object({ tenantId: z.string().uuid(), expectedVersion: z.number().int().nonnegative() }).strict()

export async function getFoundation(tenantId: string) {
  z.string().uuid().parse(tenantId)
  return withTenant(tenantId, async (tx, actor) => {
    const revisions = await tx.select().from(businessFoundations)
      .where(eq(businessFoundations.tenantId, tenantId)).orderBy(desc(businessFoundations.version)).limit(100)
    const confirmations = await tx.select().from(foundationConfirmations)
      .where(eq(foundationConfirmations.tenantId, tenantId)).orderBy(desc(foundationConfirmations.version)).limit(100)
    return { revisions, confirmations, role: actor.role }
  })
}

export async function saveFoundation(input: unknown, content: unknown) {
  const { tenantId, expectedVersion } = revisionInput.parse(input)
  const foundation = businessFoundationSchema.parse(content)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'edit')
    // Lock the parent even for the first revision: locking a nonexistent child
    // cannot serialize two simultaneous initial saves.
    await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, tenantId)).for('update')
    const [latest] = await tx.select({ version: businessFoundations.version }).from(businessFoundations)
      .where(eq(businessFoundations.tenantId, tenantId)).orderBy(desc(businessFoundations.version)).limit(1)
    if ((latest?.version ?? 0) !== expectedVersion) throw new DecisionError('conflict', 'Business context changed; reload before saving')
    const version = expectedVersion + 1
    await tx.insert(businessFoundations).values({ tenantId, version, content: foundation, contentHash: foundationHash(foundation), createdBy: actor.userId })
    return version
  })
}

/** Confirmation acknowledges supplied facts and explicitly labelled gaps. It
 * does not verify reported data or authorize marketing execution/spending. */
export async function confirmFoundation(input: unknown) {
  const { tenantId, expectedVersion, contentHash } = revisionInput.extend({ contentHash: z.string().regex(/^[a-f0-9]{64}$/) }).parse(input)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'approve')
    await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, tenantId)).for('update')
    const [latest] = await tx.select().from(businessFoundations).where(eq(businessFoundations.tenantId, tenantId))
      .orderBy(desc(businessFoundations.version)).limit(1)
    if (!latest || latest.version !== expectedVersion || latest.contentHash !== contentHash || foundationHash(latest.content) !== contentHash) {
      throw new DecisionError('conflict', 'Confirm the current business context, not an older revision')
    }
    const gaps = foundationReadiness(latest.content)
    if (gaps.some((gap) => gap.endsWith('future observation') || gap === 'goal: deadline has passed')) {
      throw new DecisionError('invalid', 'Correct future observations and expired goals before confirming')
    }
    const [existing] = await tx.select({ id: foundationConfirmations.id }).from(foundationConfirmations)
      .where(and(eq(foundationConfirmations.tenantId, tenantId), eq(foundationConfirmations.version, expectedVersion)))
    if (!existing) await tx.insert(foundationConfirmations).values({ tenantId, version: expectedVersion, contentHash, confirmedBy: actor.userId })
    return expectedVersion
  })
}
