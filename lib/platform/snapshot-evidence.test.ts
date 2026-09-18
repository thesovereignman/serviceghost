import assert from 'node:assert/strict'
import { test } from 'node:test'
import { evidenceSchema } from './decisions'
import { opportunitySnapshotSchema } from './opportunity-snapshot'
import { collectedDisplay, collectedEvidence, COLLECTED_LIMITATION, STAGE_AGE_DAYS } from './snapshot-evidence'

const snapshotId = '30000000-0000-4000-8000-000000000001'

function fixtureSnapshot(overrides: Record<string, unknown> = {}) {
  // Synthetic collection. No provider is contacted anywhere in this suite.
  return opportunitySnapshotSchema.parse({
    tenantId: '11111111-1111-4111-8111-111111111111', locationId: 'synthetic-location', provider: 'ghl',
    endpoint: '/opportunities/search', apiVersion: 'v3',
    startedAt: '2026-09-17T11:00:00.000Z', fetchedAt: '2026-09-17T11:00:12.345Z',
    coverage: 'complete', pages: 1,
    records: [
      { id: 'synthetic-1', locationId: 'synthetic-location', status: 'open', pipelineId: 'pipeline-1', pipelineStageId: 'stage-1', monetaryValue: 4997, createdAt: '2026-01-01T00:00:00+00:00', updatedAt: '2026-01-01T00:00:00+00:00', lastStageChangeAt: '2026-01-01T00:00:00+00:00', lastStatusChangeAt: '2026-01-01T00:00:00+00:00' },
      { id: 'synthetic-2', locationId: 'synthetic-location', status: 'won', pipelineId: 'pipeline-1', pipelineStageId: 'stage-2', monetaryValue: null, createdAt: '2026-09-17T10:00:00+00:00', updatedAt: '2026-09-17T10:00:00+00:00', lastStageChangeAt: '2026-09-17T10:00:00+00:00', lastStatusChangeAt: '2026-09-17T10:00:00+00:00' },
      { id: 'synthetic-3', locationId: 'synthetic-location', status: 'open', pipelineId: 'pipeline-1', pipelineStageId: 'stage-1', monetaryValue: 100, createdAt: '2026-09-17T10:00:00+00:00', updatedAt: '2026-09-17T10:00:00+00:00', lastStageChangeAt: null, lastStatusChangeAt: null },
    ],
    limitations: ['Synthetic limitation one.', 'Synthetic limitation two.'],
    ...overrides,
  })
}

test('a retrieval becomes evidence that states its own retrieval date and recheck window', () => {
  const snapshot = fixtureSnapshot()
  const evidence = collectedEvidence(snapshotId, snapshot)
  assert.equal(evidence.observedAt, snapshot.fetchedAt, 'Milliseconds of the retrieval instant must survive')
  assert.equal(Date.parse(evidence.validUntil) - Date.parse(evidence.observedAt), 86_400_000)
  assert.equal(evidenceSchema.safeParse({ id: '10000000-0000-4000-8000-000000000009', ...evidence }).success, true)
})

test('derived evidence is an attributed report with no separate source link', () => {
  const evidence = collectedEvidence(snapshotId, fixtureSnapshot())
  assert.equal(evidence.kind, 'reported')
  assert.equal(Object.prototype.hasOwnProperty.call(evidence, 'sourceUrl'), false)
  assert.match(evidence.source, /synthetic-location/)
  assert.match(evidence.source, /collected by Service Ghost \(collection 30000000-0000-4000-8000-000000000001\)/)
})

test('derived evidence carries the collection limitations and the counts-are-not-cash statement', () => {
  const snapshot = fixtureSnapshot()
  const evidence = collectedEvidence(snapshotId, snapshot)
  assert.ok(evidence.limitations.startsWith(COLLECTED_LIMITATION))
  for (const limitation of snapshot.limitations) assert.ok(evidence.limitations.includes(limitation))
  assert.match(evidence.statement, /not collected cash, deposits, profit, unique customers, response time or attribution/)
})

test('a partial traversal is never stated as a complete one', () => {
  const partial = collectedEvidence(snapshotId, fixtureSnapshot({ coverage: 'partial' }))
  assert.match(partial.statement, /the page budget was reached/)
  assert.match(partial.statement, /not the whole location/)
  assert.doesNotMatch(partial.statement, /full traversal/i)
  const complete = collectedEvidence(snapshotId, fixtureSnapshot())
  assert.match(complete.statement, /traversal reached an empty page/)
  assert.doesNotMatch(complete.statement, /full traversal/i)
})

test('aging open records are never stated without the unknown stage-age count', () => {
  const statement = collectedEvidence(snapshotId, fixtureSnapshot()).statement
  assert.match(statement, /Open and unchanged for 14\+ days: 1; open with unknown stage age: 1/)
  assert.doesNotMatch(statement, /24 hours|one day/)
})

test('the derived wording and the stage-age threshold are pinned', () => {
  // A re-word or a threshold change must fail here loudly, because it silently
  // makes every already-stored citation fail re-derivation at approval time.
  assert.equal(STAGE_AGE_DAYS, 14)
  const evidence = collectedEvidence(snapshotId, fixtureSnapshot())
  assert.equal(evidence.statement, 'As of 2026-09-17T11:00:12.345Z, Service Ghost retrieved 3 opportunity records from this GoHighLevel location; traversal reached an empty page, so the page budget was not exhausted. Status counts: open 2, won 1, lost 0, abandoned 0. Open and unchanged for 14+ days: 1; open with unknown stage age: 1; records with no value recorded: 1. These are CRM record counts at one moment, not collected cash, deposits, profit, unique customers, response time or attribution.')
  assert.equal(evidence.source, 'GoHighLevel opportunity records for location synthetic-location, collected by Service Ghost (collection 30000000-0000-4000-8000-000000000001)')
  assert.equal(evidence.limitations, `${COLLECTED_LIMITATION} Synthetic limitation one. Synthetic limitation two.`)
})

test('derived strings are trim-stable', () => {
  // prose re-trims on every briefHash re-parse; a stray space would move the hash.
  const evidence = collectedEvidence(snapshotId, fixtureSnapshot())
  for (const value of [evidence.statement, evidence.source, evidence.limitations]) assert.equal(value, value.trim())
})

test('the derived limitations stay inside the evidence contract at the schema maximum', () => {
  const evidence = collectedEvidence(snapshotId, fixtureSnapshot({ limitations: Array.from({ length: 8 }, (_, index) => `${String(index)}${'x'.repeat(299)}`) }))
  assert.ok(evidence.limitations.length < 4000, `limitations were ${evidence.limitations.length} characters`)
  assert.equal(evidenceSchema.safeParse({ id: '10000000-0000-4000-8000-000000000008', ...evidence }).success, true)
})

test('display scalars never carry pipeline or stage identifiers', () => {
  const serialized = JSON.stringify(collectedDisplay(fixtureSnapshot()))
  for (const leak of ['pipelineId', 'stageId', 'pipeline-1', 'stage-1', 'synthetic-1']) {
    assert.equal(serialized.includes(leak), false, `${leak} must not reach a client component`)
  }
})
