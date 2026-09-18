import assert from 'node:assert/strict'
import test from 'node:test'
import { backoffMs, classifyProviderFailure, MAX_SYNC_ATTEMPTS, nextAvailableAt, resolveJobOutcome, snapshotFreshness, snapshotRecheckAfter, snapshotRetrievalState, SNAPSHOT_RECHECK_HOURS, UNCLASSIFIED_FAILURE } from './opportunity-sync-policy'

test('only provider failures that can differ on a retry are retried', () => {
  assert.deepEqual(classifyProviderFailure('transport'), { errorCode: 'transport', retryable: true })
  assert.deepEqual(classifyProviderFailure('rate_limited', 429), { errorCode: 'rate_limited', retryable: true })
  assert.deepEqual(classifyProviderFailure('provider', 503), { errorCode: 'provider', retryable: true })
  // A rejected credential or a malformed payload will not fix itself; retrying
  // only sends another request against the customer's account.
  assert.deepEqual(classifyProviderFailure('unauthorized', 401), { errorCode: 'unauthorized', retryable: false })
  assert.deepEqual(classifyProviderFailure('provider', 400), { errorCode: 'provider', retryable: false })
  assert.deepEqual(classifyProviderFailure('invalid_response'), { errorCode: 'invalid_response', retryable: false })
  assert.deepEqual(classifyProviderFailure('tenant_mismatch'), { errorCode: 'tenant_mismatch', retryable: false })
})

test('an unattributed failure is terminal rather than optimistically retried', () => {
  assert.deepEqual(classifyProviderFailure(null), { errorCode: UNCLASSIFIED_FAILURE, retryable: false })
})

test('a withdrawn authorization discards a collected snapshot', () => {
  assert.equal(resolveJobOutcome({ usable: false, collected: true, retryable: false, attempts: 1 }), 'cancelled')
  assert.equal(resolveJobOutcome({ usable: false, collected: false, retryable: true, attempts: 1 }), 'cancelled')
})

test('outcomes follow collection, retryability and the attempt ceiling', () => {
  assert.equal(resolveJobOutcome({ usable: true, collected: true, retryable: false, attempts: 1 }), 'succeeded')
  assert.equal(resolveJobOutcome({ usable: true, collected: false, retryable: true, attempts: 1 }), 'queued')
  assert.equal(resolveJobOutcome({ usable: true, collected: false, retryable: true, attempts: MAX_SYNC_ATTEMPTS }), 'failed')
  assert.equal(resolveJobOutcome({ usable: true, collected: false, retryable: false, attempts: 1 }), 'failed')
})

test('backoff grows with attempts and rejects an uncounted attempt', () => {
  const now = new Date('2026-09-17T12:00:00.000Z')
  assert.equal(nextAvailableAt(1, now).toISOString(), '2026-09-17T12:01:00.000Z')
  assert.equal(nextAvailableAt(2, now).toISOString(), '2026-09-17T12:02:00.000Z')
  assert.equal(nextAvailableAt(3, now).toISOString(), '2026-09-17T12:04:00.000Z')
  assert.deepEqual([1, 2, 3, 4].map(backoffMs), [60000, 120000, 240000, 480000])
  assert.throws(() => nextAvailableAt(0, now), /positive integer/)
  assert.throws(() => backoffMs(1.5), /positive integer/)
})

test('freshness reports age, staleness and refuses to guess an unusable observation time', () => {
  const now = new Date('2026-09-17T12:00:00.000Z')
  assert.deepEqual(snapshotFreshness('2026-09-17T11:00:00.000Z', now), { ageHours: 1, state: 'fresh' })
  assert.equal(snapshotFreshness('2026-09-16T11:00:00.000Z', now).state, 'stale')
  assert.deepEqual(snapshotFreshness('not-a-date', now), { ageHours: null, state: 'unknown' })
  // A future retrieval time is not evidence of freshness.
  assert.deepEqual(snapshotFreshness('2026-09-18T12:00:00.000Z', now), { ageHours: null, state: 'unknown' })
})

test('the recheck instant and the staleness threshold are the same one day', () => {
  const fetchedAt = '2026-09-17T11:00:12.345Z'
  const recheck = snapshotRecheckAfter(fetchedAt)
  assert.equal(Date.parse(recheck) - Date.parse(fetchedAt), SNAPSHOT_RECHECK_HOURS * 3600000)
  assert.equal(snapshotFreshness(fetchedAt, new Date(recheck)).state, 'stale', 'The recheck instant is itself stale')
  assert.throws(() => snapshotRecheckAfter('not-a-date'), /retrieval time required/)
})

test('one verdict distinguishes a dated retrieval from a mis-timed one', () => {
  const now = new Date('2026-09-17T12:00:00.000Z')
  const at = (iso: string) => new Date(iso)
  assert.equal(snapshotRetrievalState({ fetchedAt: '2026-09-17T11:00:00.000Z', storedAt: at('2026-09-17T11:00:01.000Z'), now }), 'fresh')
  assert.equal(snapshotRetrievalState({ fetchedAt: '2026-09-16T11:00:00.000Z', storedAt: at('2026-09-16T11:00:01.000Z'), now }), 'stale')
  // A retrieval recorded as happening well after the row was written is not
  // merely old; its date cannot be trusted at all.
  assert.equal(snapshotRetrievalState({ fetchedAt: '2026-09-17T11:06:00.000Z', storedAt: at('2026-09-17T11:00:00.000Z'), now }), 'stored_before_retrieved')
  assert.equal(snapshotRetrievalState({ fetchedAt: '2026-09-17T11:01:00.000Z', storedAt: at('2026-09-17T11:00:00.000Z'), now }), 'fresh')
  assert.equal(snapshotRetrievalState({ fetchedAt: 'not-a-date', storedAt: at('2026-09-17T11:00:00.000Z'), now }), 'unreadable_time')
  // The browser fixture's 60-minute retrieval-to-storage gap is ordinary, not skew.
  assert.equal(snapshotRetrievalState({ fetchedAt: '2026-09-17T11:00:00.000Z', storedAt: at('2026-09-17T12:00:00.000Z'), now }), 'fresh')
})
