import assert from 'node:assert/strict'
import { test } from 'node:test'
import { assertReviewReady, assertRevision, assertTransition, briefHash, decisionBriefSchema, requireDecisionRole, validateReview, type DecisionBrief } from './decisions'

const now = new Date('2026-09-17T12:00:00Z')
import { fixtureBrief } from './decision-fixture'

test('requires a real alternative including doing nothing', () => {
  const brief = fixtureBrief()
  brief.options[1].kind = 'act'
  assert.equal(decisionBriefSchema.safeParse(brief).success, false)
})
test('rejects duplicate evidence and option IDs', () => {
  const brief = fixtureBrief()
  brief.evidence.push(brief.evidence[0])
  assert.equal(decisionBriefSchema.safeParse(brief).success, false)
  const other = fixtureBrief()
  other.options[1].id = other.options[0].id
  assert.equal(decisionBriefSchema.safeParse(other).success, false)
})
test('a recommendation must refer to an existing option', () => {
  const brief = fixtureBrief()
  brief.recommendedOptionId = '90000000-0000-4000-8000-000000000001'
  assert.equal(decisionBriefSchema.safeParse(brief).success, false)
})
test('unknown fields and unsafe source URLs are rejected', () => {
  assert.equal(decisionBriefSchema.safeParse({ ...fixtureBrief(), autoPublish: true }).success, false)
  const brief = fixtureBrief()
  brief.evidence[0].sourceUrl = 'javascript:alert(1)'
  assert.equal(decisionBriefSchema.safeParse(brief).success, false)
})
test('expired and future-dated evidence cannot be approved', () => {
  const brief = fixtureBrief()
  assert.doesNotThrow(() => assertReviewReady(brief, now))
  assert.throws(() => assertReviewReady(brief, new Date('2026-09-24T12:00:00Z')), /expired/)
  brief.evidence[0].observedAt = '2026-09-18T12:00:00Z'
  assert.throws(() => assertReviewReady(brief, now), /future/)
})
test('a decision cannot be approved solely on assumptions', () => {
  const brief = fixtureBrief()
  brief.evidence[0].kind = 'assumed'
  assert.throws(() => assertReviewReady(brief, now), /measurement or attributed report/)
})
test('an overdue review date must be updated before approval', () => {
  const brief = fixtureBrief()
  brief.reviewAt = now.toISOString()
  assert.throws(() => assertReviewReady(brief, now), /future review/)
})
test('money bounds are nonnegative integer cents, never NaN or infinity', () => {
  for (const value of [-1, 0.5, NaN, Infinity]) {
    const brief = fixtureBrief()
    brief.options[0].costCeilingCents = value
    assert.equal(decisionBriefSchema.safeParse(brief).success, false)
  }
})
test('approval hash is stable for property order but sensitive to every approved detail', () => {
  const brief = fixtureBrief()
  assert.equal(briefHash(brief), briefHash(Object.fromEntries(Object.entries(brief).reverse()) as DecisionBrief))
  for (const mutate of [
    (item: DecisionBrief) => { item.options[0].costCeilingCents = 100 },
    (item: DecisionBrief) => { item.owner = 'Another owner' },
    (item: DecisionBrief) => { item.success.target = 20 },
  ]) {
    const copy = structuredClone(brief)
    mutate(copy)
    assert.notEqual(briefHash(brief), briefHash(copy))
  }
})
test('members cannot edit or approve; operators cannot approve for owners', () => {
  assert.doesNotThrow(() => requireDecisionRole('member', 'read'))
  for (const action of ['edit', 'approve', 'execute'] as const) assert.throws(() => requireDecisionRole('member', action), /membership/)
  assert.throws(() => requireDecisionRole('sg_operator', 'approve'), /membership/)
  assert.doesNotThrow(() => requireDecisionRole('owner', 'approve'))
})
test('state changes require review and approval; terminal decisions cannot restart', () => {
  assert.throws(() => assertTransition('draft', 'running'))
  assert.throws(() => assertTransition('in_review', 'running'))
  assert.throws(() => assertTransition('reviewed', 'running'))
  assert.doesNotThrow(() => assertTransition('approved', 'draft'))
})
test('optimistic version checks reject stale actions', () => {
  assert.throws(() => assertRevision(2, 1), /changed/)
  assert.doesNotThrow(() => assertRevision(2, 2))
})
test('missing measurements cannot be marked successful', () => {
  const review = { observedAt: now.toISOString(), actual: null, source: 'Not available', outcome: 'met', explanation: 'Unknown', confounders: 'No observations', lesson: 'Need instrumentation', nextMove: 'collect_more_evidence' }
  assert.throws(() => validateReview(fixtureBrief(), review, now), /inconclusive/)
  assert.equal(validateReview(fixtureBrief(), { ...review, outcome: 'inconclusive' }, now).actual, null)
})
test('review must agree with the approved target and direction', () => {
  const review = { observedAt: now.toISOString(), actual: 12, source: 'Trial log', outcome: 'met', explanation: 'Observed response', confounders: 'Small sample', lesson: 'Keep measuring', nextMove: 'change' }
  assert.throws(() => validateReview(fixtureBrief(), review, now), /target/)
  assert.equal(validateReview(fixtureBrief(), { ...review, actual: 9 }, now).outcome, 'met')
})

test('citing a stored retrieval does not change the hash of decisions that cite none', () => {
  // Pinned: every stored revision self-checks briefHash(brief) === content_hash
  // at transition time, and every recorded approval matches a content hash.
  assert.equal(briefHash(fixtureBrief()), 'c326b3e5a0de5f55852285c12fc4bc81bf39f22d7fe534dc97eb6c24a6d01e08')
  const explicit = fixtureBrief()
  explicit.evidence[0].snapshotId = undefined
  assert.equal(briefHash(explicit), briefHash(fixtureBrief()))
  const cited = fixtureBrief()
  cited.evidence[0].snapshotId = '30000000-0000-4000-8000-000000000001'
  assert.notEqual(briefHash(cited), briefHash(fixtureBrief()))
})
test('a brief may cite at most one collected retrieval', () => {
  const brief = fixtureBrief()
  brief.evidence[0].snapshotId = '30000000-0000-4000-8000-000000000001'
  brief.evidence.push({ ...brief.evidence[0], id: '10000000-0000-4000-8000-000000000002', snapshotId: '30000000-0000-4000-8000-000000000002' })
  const rejected = decisionBriefSchema.safeParse(brief)
  assert.equal(rejected.success, false)
  assert.match(String(rejected.error), /Cite one collected retrieval per decision/)
  const single = fixtureBrief()
  single.evidence[0].snapshotId = '30000000-0000-4000-8000-000000000001'
  assert.equal(decisionBriefSchema.safeParse(single).success, true)
  const malformed = fixtureBrief()
  malformed.evidence[0].snapshotId = 'collection-1'
  assert.equal(decisionBriefSchema.safeParse(malformed).success, false)
})
test('a collected retrieval is an attributed report with no separate source link', () => {
  for (const kind of ['measured', 'inferred', 'assumed'] as const) {
    const brief = fixtureBrief()
    brief.evidence[0].kind = kind
    brief.evidence[0].snapshotId = '30000000-0000-4000-8000-000000000001'
    const rejected = decisionBriefSchema.safeParse(brief)
    assert.equal(rejected.success, false, `${kind} must not be claimed for a collected retrieval`)
    assert.match(String(rejected.error), /attributed report of your CRM/)
  }
  const linked = fixtureBrief()
  linked.evidence[0].snapshotId = '30000000-0000-4000-8000-000000000001'
  linked.evidence[0].sourceUrl = 'https://example.test/report'
  assert.equal(decisionBriefSchema.safeParse(linked).success, false)
  const bound = fixtureBrief()
  bound.evidence[0].snapshotId = '30000000-0000-4000-8000-000000000001'
  assert.equal(decisionBriefSchema.safeParse(bound).success, true)
  assertReviewReady(decisionBriefSchema.parse(bound), new Date('2026-09-17T12:00:00Z'))
})
test('Service Ghost attribution cannot survive dropping the citation', () => {
  const dropped = fixtureBrief()
  dropped.evidence[0].source = 'GoHighLevel opportunity records for location synthetic-location, collected by Service Ghost (collection 30000000-0000-4000-8000-000000000001)'
  const rejected = decisionBriefSchema.safeParse(dropped)
  assert.equal(rejected.success, false)
  assert.match(String(rejected.error), /must cite that retrieval/)
  const typed = fixtureBrief()
  typed.evidence[0].source = 'Numbers collected by Service Ghost (collection unknown)'
  assert.equal(decisionBriefSchema.safeParse(typed).success, false)
})
