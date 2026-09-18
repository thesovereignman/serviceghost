import 'server-only'
import { and, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { businessFoundations, foundationConfirmations, tenants, commercialDecisions, decisionEvents, decisionRevisions } from '@/db/schema'
import { withTenant } from './access'
import { assertRevision, assertReviewReady, assertTransition, briefHash, decisionBriefSchema, DecisionError, requireDecisionRole, validateReview, type DecisionStatus } from './decisions'

const identitySchema = z.object({ tenantId: z.string().uuid(), decisionId: z.string().uuid() }).strict()
const mutationSchema = identitySchema.extend({ version: z.number().int().positive() })
const noteSchema = z.string().trim().min(1).max(4000)

type TenantTransaction = Parameters<Parameters<typeof withTenant>[1]>[0]
async function currentConfirmedContext(tx: TenantTransaction, tenantId: string) {
  // Serialize context selection with context saves/confirmation. Do not silently
  // fall back to an older confirmation when the newest context is unconfirmed.
  await tx.select({ id: tenants.id }).from(tenants).where(eq(tenants.id, tenantId)).for('update')
  const [latest] = await tx.select().from(businessFoundations).where(eq(businessFoundations.tenantId, tenantId)).orderBy(desc(businessFoundations.version)).limit(1)
  if (!latest) return null
  const [confirmation] = await tx.select().from(foundationConfirmations).where(and(eq(foundationConfirmations.tenantId, tenantId), eq(foundationConfirmations.version, latest.version), eq(foundationConfirmations.contentHash, latest.contentHash)))
  return confirmation ? latest.version : null
}

export async function listDecisions(tenantId: string) {
  z.string().uuid().parse(tenantId)
  return withTenant(tenantId, async (tx) => tx.select({
    id: commercialDecisions.id, version: commercialDecisions.version, status: commercialDecisions.status,
    updatedAt: commercialDecisions.updatedAt, brief: decisionRevisions.brief, contentHash: decisionRevisions.contentHash,
  }).from(commercialDecisions).innerJoin(decisionRevisions, and(
    eq(decisionRevisions.tenantId, commercialDecisions.tenantId),
    eq(decisionRevisions.decisionId, commercialDecisions.id),
    eq(decisionRevisions.version, commercialDecisions.version),
  )).where(eq(commercialDecisions.tenantId, tenantId)).orderBy(desc(commercialDecisions.updatedAt)).limit(100))
}

export async function getDecision(input: unknown) {
  const { tenantId, decisionId } = identitySchema.parse(input)
  return withTenant(tenantId, async (tx, actor) => {
    const [decision] = await tx.select().from(commercialDecisions)
      .where(and(eq(commercialDecisions.tenantId, tenantId), eq(commercialDecisions.id, decisionId)))
    if (!decision) throw new DecisionError('not_found', 'Decision not available')
    const revisions = await tx.select().from(decisionRevisions)
      .where(and(eq(decisionRevisions.tenantId, tenantId), eq(decisionRevisions.decisionId, decisionId)))
      .orderBy(desc(decisionRevisions.version))
    const events = await tx.select().from(decisionEvents)
      .where(and(eq(decisionEvents.tenantId, tenantId), eq(decisionEvents.decisionId, decisionId)))
      .orderBy(desc(decisionEvents.createdAt))
    const contexts = await tx.select({ version: businessFoundations.version, content: businessFoundations.content })
      .from(businessFoundations).innerJoin(decisionRevisions, and(eq(decisionRevisions.tenantId, businessFoundations.tenantId), eq(decisionRevisions.foundationVersion, businessFoundations.version)))
      .where(and(eq(decisionRevisions.tenantId, tenantId), eq(decisionRevisions.decisionId, decisionId)))
    return { decision, revisions, events, contexts, role: actor.role }
  })
}

export async function createDecision(tenantId: string, input: unknown) {
  z.string().uuid().parse(tenantId)
  const brief = decisionBriefSchema.parse(input)
  const contentHash = briefHash(brief)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'edit')
    const foundationVersion = await currentConfirmedContext(tx, tenantId)
    const [decision] = await tx.insert(commercialDecisions).values({ tenantId, createdBy: actor.userId }).returning()
    await tx.insert(decisionRevisions).values({ tenantId, decisionId: decision.id, version: 1, brief, foundationVersion, contentHash, createdBy: actor.userId })
    await tx.insert(decisionEvents).values({ tenantId, decisionId: decision.id, version: 1, actorId: actor.userId, kind: 'created', contentHash })
    return decision.id
  })
}

export async function reviseDecision(input: unknown, content: unknown) {
  const { tenantId, decisionId, version } = mutationSchema.parse(input)
  const brief = decisionBriefSchema.parse(content)
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, 'edit')
    const foundationVersion = await currentConfirmedContext(tx, tenantId)
    const [decision] = await tx.select().from(commercialDecisions)
      .where(and(eq(commercialDecisions.tenantId, tenantId), eq(commercialDecisions.id, decisionId))).for('update')
    if (!decision) throw new DecisionError('not_found', 'Decision not available')
    assertRevision(decision.version, version)
    if (['running', 'reviewed', 'cancelled'].includes(decision.status)) {
      throw new DecisionError('conflict', 'Preserve this experiment; create a new decision to change course')
    }
    const nextVersion = version + 1
    const contentHash = briefHash(brief)
    await tx.insert(decisionRevisions).values({ tenantId, decisionId, version: nextVersion, brief, foundationVersion, contentHash, createdBy: actor.userId })
    await tx.update(commercialDecisions).set({ version: nextVersion, status: 'draft', updatedAt: new Date() })
      .where(and(eq(commercialDecisions.tenantId, tenantId), eq(commercialDecisions.id, decisionId)))
    await tx.insert(decisionEvents).values({ tenantId, decisionId, version: nextVersion, actorId: actor.userId,
      kind: 'revised', contentHash, note: 'New version; any prior approval does not apply.' })
    return nextVersion
  })
}

const transitionSchema = mutationSchema.extend({
  to: z.enum(['in_review', 'approved', 'running', 'reviewed', 'rejected', 'cancelled']),
  contentHash: z.string().regex(/^[a-f0-9]{64}$/),
  note: noteSchema,
  review: z.unknown().optional(),
})

/** Records the decision lifecycle only. Never publishes, contacts a lead,
 * changes a price or spends money. Those require a separately approved work item.
 */
export async function transitionDecision(input: unknown) {
  const change = transitionSchema.parse(input)
  const { tenantId, decisionId, version, to } = change
  return withTenant(tenantId, async (tx, actor) => {
    requireDecisionRole(actor.role, to === 'approved' || to === 'rejected' ? 'approve' : to === 'running' ? 'execute' : 'edit')
    const advancing = ['in_review', 'approved', 'running'].includes(to)
    const currentContext = advancing ? await currentConfirmedContext(tx, tenantId) : null
    const [decision] = await tx.select().from(commercialDecisions)
      .where(and(eq(commercialDecisions.tenantId, tenantId), eq(commercialDecisions.id, decisionId))).for('update')
    if (!decision) throw new DecisionError('not_found', 'Decision not available')
    assertRevision(decision.version, version)
    assertTransition(decision.status, to)
    const [revision] = await tx.select().from(decisionRevisions).where(and(
      eq(decisionRevisions.tenantId, tenantId), eq(decisionRevisions.decisionId, decisionId), eq(decisionRevisions.version, version),
    ))
    if (!revision || change.contentHash !== revision.contentHash || briefHash(revision.brief) !== revision.contentHash) {
      throw new DecisionError('conflict', 'Decision content does not match the reviewed version')
    }
    const now = new Date()
    if (advancing && revision.foundationVersion === null) {
      throw new DecisionError('invalid', 'Confirm business context, then save a new decision revision before advancing this decision')
    }
    if (advancing && revision.foundationVersion !== currentContext) {
      throw new DecisionError('conflict', 'Business context changed; confirm the latest context and revise this decision before advancing')
    }
    if (to === 'in_review' || to === 'approved' || to === 'running') assertReviewReady(revision.brief, now)
    if (to === 'running') {
      const [approval] = await tx.select({ id: decisionEvents.id }).from(decisionEvents).where(and(
        eq(decisionEvents.tenantId, tenantId), eq(decisionEvents.decisionId, decisionId), eq(decisionEvents.version, version),
        eq(decisionEvents.kind, 'approved'), eq(decisionEvents.contentHash, revision.contentHash),
      )).limit(1)
      if (!approval) throw new DecisionError('conflict', 'Current version has no recorded approval')
    }
    const review = to === 'reviewed' ? validateReview(revision.brief, change.review, now) : null
    if (review) {
      const [start] = await tx.select({ createdAt: decisionEvents.createdAt }).from(decisionEvents).where(and(
        eq(decisionEvents.tenantId, tenantId), eq(decisionEvents.decisionId, decisionId), eq(decisionEvents.version, version), eq(decisionEvents.kind, 'running'),
      )).limit(1)
      if (!start || Date.parse(review.observedAt) < start.createdAt.getTime()) throw new DecisionError('invalid', 'Outcome must be observed after the experiment starts')
    }
    await tx.update(commercialDecisions).set({ status: to as DecisionStatus, updatedAt: now })
      .where(and(eq(commercialDecisions.tenantId, tenantId), eq(commercialDecisions.id, decisionId)))
    await tx.insert(decisionEvents).values({ tenantId, decisionId, version, actorId: actor.userId,
      kind: to, contentHash: revision.contentHash, note: change.note, review, createdAt: now })
    return to
  })
}
