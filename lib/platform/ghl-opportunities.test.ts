import assert from 'node:assert/strict'
import test from 'node:test'
import { GhlReadError, readGhlOpportunities } from './ghl-opportunities'
import { summarizeOpportunities } from './opportunity-insights'

const connection = { tenantId: '11111111-1111-4111-8111-111111111111', locationId: 'synthetic-location', accessToken: 'synthetic-never-sent' }
const record = (id = 'opportunity-one') => ({ id, locationId: connection.locationId, pipelineId: 'pipeline', pipelineStageId: 'stage', status: 'open', lastStageChangeAt: '2026-08-01T00:00:00Z', monetaryValue: 0, contact: { email: 'private@example.test' }, name: 'Sensitive name' })
const now = () => new Date('2026-09-17T00:00:00Z')

test('read adapter fixes destination and location, strips PII and verifies exhaustion', async () => {
  let calls = 0
  const snapshot = await readGhlOpportunities(connection, { now, fetcher: async (input, init) => {
    const url = new URL(String(input))
    assert.equal(url.origin, 'https://services.leadconnectorhq.com')
    assert.equal(url.searchParams.get('locationId'), connection.locationId)
    assert.equal(url.searchParams.get('page'), String(++calls))
    assert.equal(init?.method, 'GET'); assert.equal(init?.redirect, 'error'); assert.equal(init?.cache, 'no-store')
    assert.equal(new Headers(init?.headers).get('Authorization'), `Bearer ${connection.accessToken}`)
    return Response.json({ opportunities: calls === 1 ? [record()] : [], meta: { nextPageUrl: 'https://untrusted.example' } })
  } })
  assert.equal(calls, 2)
  assert.equal(snapshot.coverage, 'complete')
  assert.equal(snapshot.records[0].monetaryValue, 0)
  assert.ok(!JSON.stringify(snapshot).includes('private@example.test'))
  assert.ok(!JSON.stringify(snapshot).includes('Sensitive name'))
  assert.ok(!JSON.stringify(snapshot).includes(connection.accessToken))
})

test('no implicit sales credentials and cross-location responses fail closed', async () => {
  await assert.rejects(readGhlOpportunities({ tenantId: connection.tenantId }), { code: 'configuration' })
  await assert.rejects(readGhlOpportunities(connection, { fetcher: async () => Response.json({ opportunities: [{ ...record(), locationId: 'other-location' }] }) }), { code: 'tenant_mismatch' })
})

test('pagination repeats fail and page caps are explicitly partial', async () => {
  const fetcher = async () => Response.json({ opportunities: [record()] })
  await assert.rejects(readGhlOpportunities(connection, { fetcher }), { code: 'pagination_changed' })
  const partial = await readGhlOpportunities(connection, { fetcher, maxPages: 1, now })
  assert.equal(partial.coverage, 'partial')
  assert.ok(partial.limitations.some((text) => text.includes('Page budget')))
})

test('provider errors, invalid bodies and transport errors expose no token or raw response', async () => {
  for (const [status, code] of [[401, 'unauthorized'], [429, 'rate_limited'], [500, 'provider']] as const) {
    await assert.rejects(readGhlOpportunities(connection, { fetcher: async () => new Response(connection.accessToken, { status }) }), (error: unknown) => error instanceof GhlReadError && error.code === code && !error.message.includes(connection.accessToken))
  }
  await assert.rejects(readGhlOpportunities(connection, { fetcher: async () => Response.json({ opportunities: [{ ...record(), status: 'invented' }] }) }), { code: 'invalid_response' })
  await assert.rejects(readGhlOpportunities(connection, { fetcher: async () => new Response('x'.repeat(2_000_001)) }), { code: 'invalid_response' })
  await assert.rejects(readGhlOpportunities(connection, { fetcher: async () => { throw new Error(connection.accessToken) } }), { code: 'transport' })
})

test('insights distinguish stage aging, missing measurements and cash', async () => {
  let calls = 0
  const snapshot = await readGhlOpportunities(connection, { now, fetcher: async () => Response.json({ opportunities: calls++ ? [] : [record(), { ...record('two'), monetaryValue: null, lastStageChangeAt: null }, { ...record('three'), status: 'won' }, { ...record('four'), lastStageChangeAt: '2030-01-01T00:00:00Z' }] }) })
  const summary = summarizeOpportunities(snapshot)
  assert.deepEqual(summary.counts, { open: 3, won: 1, lost: 0, abandoned: 0 })
  assert.equal(summary.agingOpen, 1)
  assert.equal(summary.unknownOpenStageAge, 2)
  assert.equal(summary.missingValues, 1)
  assert.equal(summary.collectedRevenue, null)
  assert.equal(summary.deposits, null)
  assert.equal(summary.profit, null)
  assert.throws(() => summarizeOpportunities(snapshot, 0))
})
