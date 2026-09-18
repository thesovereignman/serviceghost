import 'server-only'
import { and, desc, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { businessFoundations, foundationConfirmations, opportunitySnapshots, tenants, commercialDecisions, decisionEvents, decisionRevisions } from '@/db/schema'
import { withTenant } from './access'
import { assertRevision, assertReviewReady, assertTransition, briefHash, decisionBriefSchema, DecisionError, requireDecisionRole, validateReview, type DecisionBrief, type DecisionStatus, type Evidence } from './decisions'
import { opportunitySnapshotSchema, type OpportunitySnapshot } from './opportunity-snapshot'
import { SNAPSHOT_CLOCK_TOLERANCE_MS, snapshotRetrievalState } from './opportunity-sync-policy'
import { collectedEvidence, type CollectedEvidence } from './snapshot-evidence'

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

type LoadedSnapshot = { id: string; parsed: OpportunitySnapshot; storedAt: Date; now: Date }

/** Reads a cited retrieval with the database clock in the same statement. No
 * lock is taken: opportunity_snapshots is insert-only, so there is nothing to
 * serialize against and no new path through the lock order.
 */
async function loadCitedSnapshot(tx: TenantTransaction, tenantId: string, snapshotId: string): Promise<LoadedSnapshot | 'missing' | 'unreadable'> {
  const [row] = await tx.select({ id: opportunitySnapshots.id, snapshot: opportunitySnapshots.snapshot,
    createdAt: opportunitySnapshots.createdAt, now: sql<Date>`now()`.mapWith(opportunitySnapshots.createdAt) })
    .from(opportunitySnapshots)
    .where(and(eq(opportunitySnapshots.tenantId, tenantId), eq(opportunitySnapshots.id, snapshotId)))
  if (!row) return 'missing'
  const parsed = opportunitySnapshotSchema.safeParse(row.snapshot)
  if (!parsed.success || parsed.data.tenantId !== tenantId) return 'unreadable'
  return { id: row.id, parsed: parsed.data, storedAt: row.createdAt, now: row.now }
}

function derivedMatches(cited: Evidence, expected: CollectedEvidence): boolean {
  return cited.snapshotId === expected.snapshotId && cited.kind === expected.kind &&
    cited.statement === expected.statement && cited.source === expected.source &&
    cited.observedAt === expected.observedAt && cited.validUntil === expected.validUntil &&
    cited.limitations === expected.limitations && cited.sourceUrl === undefined
}

/** Derives the binding from the brief itself, so the stored column and the
 * stored jsonb cannot disagree. Returns the retrieval id to record on the
 * revision, or null when the decision cites none.
 *
 * The generated evidence row is re-derived here and byte-compared: a browser can
 * post a real retrieval id beside a fabricated statement, and without this that
 * fabrication would sit in a draft under a Service Ghost provenance line.
 * Freshness is deliberately NOT checked — a draft may cite a retrieval that
 * later goes stale; advancing is where that is caught.
 */
async function bindCollectedEvidence(tx: TenantTransaction, tenantId: string, brief: DecisionBrief): Promise<string | null> {
  const cited = brief.evidence.find((item) => item.snapshotId)
  if (!cited?.snapshotId) return null
  const loaded = await loadCitedSnapshot(tx, tenantId, cited.snapshotId)
  // A cross-tenant id and an unknown id are indistinguishable to the caller.
  if (loaded === 'missing') throw new DecisionError('invalid', 'That collected retrieval is not available in this workspace. Attach a retrieval collected for this workspace.')
  if (loaded === 'unreadable') throw new DecisionError('invalid', 'That collected retrieval could not be read. Request another collection before using it as evidence.')
  if (Date.parse(loaded.parsed.fetchedAt) > loaded.storedAt.getTime() + SNAPSHOT_CLOCK_TOLERANCE_MS) {
    throw new DecisionError('invalid', 'That collected retrieval reports a retrieval time later than when it was stored. Request another collection before using it as evidence.')
  }
  if (!derivedMatches(cited, collectedEvidence(loaded.id, loaded.parsed))) {
    throw new DecisionError('conflict', 'Collected evidence does not match the stored retrieval. Reload this decision and attach the retrieval again.')
  }
  return loaded.id
}

/** Advance-time gate. Check order is load-bearing: identity, then existence,
 * then readability, then the derived match, then clock skew, then staleness —
 * so tampering is never reported as "it is just old".
 */
async function assertCollectedEvidenceUsable(tx: TenantTransaction, tenantId: string, revision: { brief: DecisionBrief; evidenceSnapshotId: string | null }) {
  const cited = revision.brief.evidence.find((item) => item.snapshotId) ?? null
  if ((cited?.snapshotId?.toLowerCase() ?? null) !== revision.evidenceSnapshotId) {
    throw new DecisionError('conflict', 'Collected evidence does not match the reviewed version. Reload this decision before acting.')
  }
  if (!cited?.snapshotId) return
  const loaded = await loadCitedSnapshot(tx, tenantId, cited.snapshotId)
  if (loaded === 'missing') throw new DecisionError('invalid', 'The collected retrieval this decision cites is no longer available. Collect again, then revise this decision before advancing.')
  if (loaded === 'unreadable') throw new DecisionError('invalid', 'The collected retrieval this decision cites could not be read. Collect again, then revise this decision before advancing.')
  if (!derivedMatches(cited, collectedEvidence(loaded.id, loaded.parsed))) {
    throw new DecisionError('conflict', 'Collected evidence no longer matches the stored retrieval. Attach it again and save a new decision revision before advancing.')
  }
  const state = snapshotRetrievalState({ fetchedAt: loaded.parsed.fetchedAt, storedAt: loaded.storedAt, now: loaded.now })
  if (state === 'stored_before_retrieved') {
    throw new DecisionError('invalid', 'The collected retrieval this decision cites reports a retrieval time later than when it was stored. Collect again, then revise this decision before advancing.')
  }
  if (state !== 'fresh') {
    throw new DecisionError('invalid', 'This retrieval is over a day old. Collect again, then revise this decision before advancing.')
  }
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
    const evidenceSnapshotId = await bindCollectedEvidence(tx, tenantId, brief)
    const [decision] = await tx.insert(commercialDecisions).values({ tenantId, createdBy: actor.userId }).returning()
    await tx.insert(decisionRevisions).values({ tenantId, decisionId: decision.id, version: 1, brief, foundationVersion, evidenceSnapshotId, contentHash, createdBy: actor.userId })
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
    const evidenceSnapshotId = await bindCollectedEvidence(tx, tenantId, brief)
    const nextVersion = version + 1
    const contentHash = briefHash(brief)
    await tx.insert(decisionRevisions).values({ tenantId, decisionId, version: nextVersion, brief, foundationVersion, evidenceSnapshotId, contentHash, createdBy: actor.userId })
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
    if (advancing) await assertCollectedEvidenceUsable(tx, tenantId, revision)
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
