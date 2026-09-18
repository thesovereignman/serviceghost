import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'

// Explicitly opt in to an isolated disposable Unix-socket database. Never read
// DATABASE_URL from .env.local and never run against a customer database.
const socket = process.env.SG_TEST_PG_SOCKET
test('private platform migrations, constraints and magic-link identity', { skip: !socket }, async (suite) => {
  assert.match(socket!, /^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/)
  const databaseName = `sg_platform_test_${randomUUID().replaceAll('-', '')}`
  const admin = postgres({ host: socket, port: 55439, database: 'postgres', max: 1 })
  try { await admin`create database ${admin(databaseName)}` } finally { await admin.end() }
  const sql = postgres({ host: socket, port: 55439, database: databaseName, max: 2 })
  const originalFetch = globalThis.fetch
  let closePlatform: (() => Promise<void>) | undefined
  try {
    const existing = await sql`select to_regclass('public.platform_users') as relation`
    assert.equal(existing[0].relation, null, 'Use a fresh disposable test database')
    await migrate(drizzle(sql), { migrationsFolder: './db/migrations' })
    const tenantA = randomUUID()
    const tenantB = randomUUID()
    const decisionId = randomUUID()
    await sql`insert into tenants (id, name, slug) values (${tenantA}, 'Synthetic test A', 'test-a'), (${tenantB}, 'Synthetic test B', 'test-b')`
    await sql`insert into platform_users (id, name, email) values ('test-owner', 'Synthetic owner', 'owner@example.test')`
    await sql`insert into tenant_memberships (tenant_id, user_id, role) values (${tenantA}, 'test-owner', 'owner')`
    await sql`insert into commercial_decisions (id, tenant_id, created_by) values (${decisionId}, ${tenantA}, 'test-owner')`

    await suite.test('database rejects cross-tenant revision references', async () => {
      await assert.rejects(sql`insert into decision_revisions (tenant_id, decision_id, version, brief, content_hash, created_by) values (${tenantB}, ${decisionId}, 1, '{}'::jsonb, 'test', 'test-owner')`, { code: '23503' })
    })
    await sql`insert into decision_revisions (tenant_id, decision_id, version, brief, content_hash, created_by) values (${tenantA}, ${decisionId}, 1, '{}'::jsonb, 'test', 'test-owner')`
    await suite.test('database rejects cross-tenant event references', async () => {
      await assert.rejects(sql`insert into decision_events (tenant_id, decision_id, version, actor_id, kind, content_hash) values (${tenantB}, ${decisionId}, 1, 'test-owner', 'approved', 'test')`, { code: '23503' })
    })
    await suite.test('database rejects duplicate memberships and invalid roles', async () => {
      await assert.rejects(sql`insert into tenant_memberships (tenant_id, user_id, role) values (${tenantA}, 'test-owner', 'owner')`, { code: '23505' })
      await assert.rejects(sql`insert into tenant_memberships (tenant_id, user_id, role) values (${tenantB}, 'test-owner', 'superadmin')`, { code: '23514' })
    })
    await suite.test('generated migrations contain no destructive statements', async () => {
      for (const file of ['0001_commercial_decisions.sql', '0002_identity_guards.sql', '0003_session_mfa.sql', '0004_business_foundations.sql', '0005_decision_context.sql', '0006_customer_connections.sql', '0007_opportunity_sync.sql', '0008_snapshot_tenant_key.sql', '0009_decision_evidence_snapshot.sql']) {
        assert.doesNotMatch(await readFile(`db/migrations/${file}`, 'utf8'), /\b(?:DROP|TRUNCATE|DELETE)\s+(?:TABLE|FROM|COLUMN)/i)
      }
    })

    await suite.test('foundation versions are unique, positive and tenant-scoped', async () => {
      await sql`insert into business_foundations (tenant_id, version, content, content_hash, created_by) values (${tenantA}, 1, '{}'::jsonb, 'synthetic', 'test-owner')`
      await assert.rejects(sql`insert into business_foundations (tenant_id, version, content, content_hash, created_by) values (${tenantA}, 1, '{}'::jsonb, 'synthetic', 'test-owner')`, { code: '23505' })
      await assert.rejects(sql`insert into business_foundations (tenant_id, version, content, content_hash, created_by) values (${tenantA}, 0, '{}'::jsonb, 'synthetic', 'test-owner')`, { code: '23514' })
      await assert.rejects(sql`insert into foundation_confirmations (tenant_id, version, content_hash, confirmed_by) values (${tenantB}, 1, 'synthetic', 'test-owner')`, { code: '23503' })
      await sql`insert into foundation_confirmations (tenant_id, version, content_hash, confirmed_by) values (${tenantA}, 1, 'synthetic', 'test-owner')`
      await sql`insert into business_foundations (tenant_id, version, content, content_hash, created_by) values (${tenantA}, 2, '{}'::jsonb, 'new-synthetic', 'test-owner')`
      const confirmed = await sql`select version from foundation_confirmations where tenant_id = ${tenantA}`
      assert.deepEqual(confirmed.map((row) => row.version), [1], 'A new revision does not inherit confirmation')
      await assert.rejects(sql`update decision_revisions set foundation_version = 2 where decision_id = ${decisionId}`, { code: '23503' })
      await sql`update decision_revisions set foundation_version = 1 where decision_id = ${decisionId}`
    })

    await suite.test('connection constraints isolate audit events and require credential removal on revoke', async () => {
      const connectionId = randomUUID()
      await sql`insert into customer_connections (id, tenant_id, location_id, state, encrypted_token, authorized_by) values (${connectionId}, ${tenantA}, 'synthetic-location', 'authorized', 'synthetic-ciphertext', 'test-owner')`
      await assert.rejects(sql`insert into connection_events (tenant_id, connection_id, version, kind, actor_id, location_id) values (${tenantB}, ${connectionId}, 1, 'authorized', 'test-owner', 'synthetic-location')`, { code: '23503' })
      await assert.rejects(sql`update customer_connections set state = 'revoked' where id = ${connectionId}`, { code: '23514' })
      await sql`update customer_connections set state = 'revoked', encrypted_token = null where id = ${connectionId}`
      await assert.rejects(sql`update customer_connections set state = 'authorized' where id = ${connectionId}`, { code: '23514' })
    })

    await suite.test('sync jobs are idempotent per request, bounded in attempts and consistent about leases', async () => {
      const [row] = await sql`select id from customer_connections where tenant_id = ${tenantA}`
      const connectionId = row.id as string
      await sql`update customer_connections set state = 'authorized', encrypted_token = 'synthetic-ciphertext', version = 2 where id = ${connectionId}`
      const requestKey = randomUUID()
      const jobId = randomUUID()
      await sql`insert into opportunity_sync_jobs (id, tenant_id, connection_id, connection_version, request_key, requested_by) values (${jobId}, ${tenantA}, ${connectionId}, 2, ${requestKey}, 'test-owner')`
      await assert.rejects(sql`insert into opportunity_sync_jobs (tenant_id, connection_id, connection_version, request_key, requested_by) values (${tenantA}, ${connectionId}, 2, ${requestKey}, 'test-owner')`, { code: '23505' }, 'A repeated request key cannot queue a second provider read')
      await assert.rejects(sql`update opportunity_sync_jobs set attempts = 4 where id = ${jobId}`, { code: '23514' })
      await assert.rejects(sql`update opportunity_sync_jobs set connection_version = 0 where id = ${jobId}`, { code: '23514' })
      await assert.rejects(sql`update opportunity_sync_jobs set state = 'running' where id = ${jobId}`, { code: '23514' }, 'A running job must hold a lease')
      await assert.rejects(sql`insert into opportunity_snapshots (tenant_id, job_id, connection_version, snapshot) values (${tenantB}, ${jobId}, 2, '{}'::jsonb)`, { code: '23503' }, 'A snapshot cannot be attributed to another tenant')
      await sql`delete from opportunity_sync_jobs where id = ${jobId}`
    })

    await suite.test('a decision revision cannot cite another tenant\'s retrieval or one that does not exist', async () => {
      // Both jobs are inserted already terminal: a claimable job would be picked
      // up by the worker subtests below and break their assertions.
      const [connection] = await sql`select id, version from customer_connections where tenant_id = ${tenantA}`
      const snapshotOf = async (tenant: string, connectionId: string, version: number) => {
        const jobId = randomUUID()
        await sql`insert into opportunity_sync_jobs (id, tenant_id, connection_id, connection_version, request_key, requested_by, state, attempts, completed_at)
          values (${jobId}, ${tenant}, ${connectionId}, ${version}, ${randomUUID()}, 'test-owner', 'succeeded', 1, now())`
        const [snapshot] = await sql`insert into opportunity_snapshots (tenant_id, job_id, connection_version, snapshot)
          values (${tenant}, ${jobId}, ${version}, '{}'::jsonb) returning id`
        return snapshot.id as string
      }
      const ours = await snapshotOf(tenantA, connection.id, connection.version)
      const otherConnection = randomUUID()
      await sql`insert into customer_connections (id, tenant_id, location_id, state, encrypted_token, authorized_by) values (${otherConnection}, ${tenantB}, 'synthetic-location-b', 'authorized', 'synthetic-ciphertext', 'test-owner')`
      const theirs = await snapshotOf(tenantB, otherConnection, 1)

      await assert.rejects(sql`update decision_revisions set evidence_snapshot_id = ${theirs} where decision_id = ${decisionId}`, { code: '23503' }, 'A decision cannot cite another tenant\'s retrieval')
      await assert.rejects(sql`update decision_revisions set evidence_snapshot_id = ${randomUUID()} where decision_id = ${decisionId}`, { code: '23503' })
      await sql`update decision_revisions set evidence_snapshot_id = ${ours} where decision_id = ${decisionId}`
      await assert.rejects(sql`delete from opportunity_snapshots where id = ${ours}`, { code: '23503' }, 'A cited retrieval cannot be removed from under a recorded decision')
      await sql`update decision_revisions set evidence_snapshot_id = null where decision_id = ${decisionId}`
    })

    process.env.SG_PLATFORM_ENABLED = 'true'
    process.env.SG_PLATFORM_URL = 'http://localhost:3000'
    process.env.SG_AUTH_SECRET = `${randomUUID()}${randomUUID()}`
    process.env.DATABASE_URL = `postgres:///${databaseName}`
    process.env.PGHOST = socket
    process.env.PGPORT = '55439'
    delete process.env.DATABASE_URL_POOLED
    process.env.RESEND_API_KEY = 'synthetic-test-key-never-sent'
    process.env.SG_AUTH_EMAIL_FROM = 'test@example.test'
    // A synthetic vault key generated per run; no deployment key is read here.
    process.env.SG_CREDENTIAL_KEYS = JSON.stringify({ activeKeyId: 'synthetic', keys: { synthetic: randomBytes(32).toString('base64') } })
    const { platformAuth } = await import('./auth')
    const { platformDb } = await import('./database')
    closePlatform = () => platformDb().$client.end()
    let sentURL: string | undefined
    let sendCount = 0
    globalThis.fetch = async (input, init) => {
      assert.equal(input, 'https://api.resend.com/emails', 'No unexpected external calls during identity tests')
      const body = JSON.parse(String(init?.body))
      sentURL = String(body.text).match(/https?:\/\/\S+/)?.[0]
      sendCount++
      return Response.json({ id: 'synthetic-email-id' })
    }
    const auth = platformAuth()
    const { POST, GET } = await import('../../app/api/platform-auth/[...all]/route')
    const requestLink = async (email: string, origin = 'http://localhost:3000') => POST(new Request('http://localhost:3000/api/platform-auth/sign-in/magic-link', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, 'x-forwarded-for': '127.0.0.1' },
      body: JSON.stringify({ email, callbackURL: '/portal' }),
    }))
    await suite.test('uninvited accounts receive no email and cannot self-register', async () => {
      const response = await requestLink('uninvited@example.test')
      assert.equal(response.status, 200)
      assert.equal(sendCount, 0)
      assert.equal((await sql`select id from platform_users`).length, 1)
    })
    await suite.test('magic-link tokens are hashed and short lived', async () => {
      assert.equal((await requestLink('owner@example.test')).status, 200)
      assert.equal(sendCount, 1)
      assert.ok(sentURL)
      const token = new URL(sentURL!).searchParams.get('token')!
      const stored = await sql`select identifier, expires_at from platform_verifications`
      assert.ok(stored.length > 0)
      assert.ok(stored.every((row) => row.identifier !== token))
      assert.ok(stored.every((row) => new Date(row.expires_at).getTime() <= Date.now() + 15 * 60 * 1000))
    })
    await suite.test('one token cannot create two sessions', async () => {
      const verify = () => GET(new Request(sentURL!, { headers: { 'x-forwarded-for': '127.0.0.2' } }))
      const responses = await Promise.all([verify(), verify()])
      assert.equal((await sql`select id from platform_sessions`).length, 1)
      assert.equal(responses.filter((response) => response.headers.get('location')?.includes('INVALID_TOKEN')).length, 1)
    })
    await suite.test('expired tokens cannot create sessions', async () => {
      await sql`delete from platform_rate_limits`
      assert.equal((await requestLink('owner@example.test')).status, 200)
      await sql`update platform_verifications set expires_at = now() - interval '1 minute'`
      const response = await GET(new Request(sentURL!, { headers: { 'x-forwarded-for': '127.0.0.2' } }))
      assert.match(response.headers.get('location') ?? '', /INVALID_TOKEN/)
      assert.equal((await sql`select id from platform_sessions`).length, 1)
    })
    await suite.test('foreign-origin requests cannot send sign-in emails', async () => {
      const count = sendCount
      assert.equal((await requestLink('owner@example.test', 'https://untrusted.example')).status, 403)
      assert.equal(sendCount, count)
    })
    await suite.test('legacy shared password cookies are not platform identity', async () => {
      const session = await auth.api.getSession({ headers: new Headers({ Cookie: 'ph_session=synthetic' }) })
      assert.equal(session, null)
    })
    await suite.test('sign-in endpoint enforces the database-backed request limit', async () => {
      await sql`delete from platform_rate_limits`
      const responses = []
      for (let attempt = 0; attempt < 4; attempt++) responses.push(await requestLink('uninvited@example.test'))
      assert.equal(responses[3].status, 429)
    })
    await suite.test('revoked members receive no new sign-in emails', async () => {
      await sql`delete from platform_rate_limits`
      await sql`update tenant_memberships set revoked_at = now() where user_id = 'test-owner'`
      const count = sendCount
      assert.equal((await requestLink('owner@example.test')).status, 200)
      assert.equal(sendCount, count)
    })

    const { sealCustomerToken } = await import('./credential-vault')
    const { runNextOpportunitySync } = await import('./opportunity-sync')
    const location = 'synthetic-location'
    const [storedConnection] = await sql`select id from customer_connections where tenant_id = ${tenantA}`
    const connection = storedConnection.id as string
    await sql`update customer_connections set state = 'authorized', version = 2, encrypted_token = ${sealCustomerToken('synthetic-customer-token', { tenantId: tenantA, provider: 'ghl', locationId: location })} where id = ${connection}`
    const queue = async (overrides: Record<string, unknown> = {}) => {
      const id = randomUUID()
      const columns = { id, tenant_id: tenantA, connection_id: connection, connection_version: 2, request_key: randomUUID(), requested_by: 'test-owner', ...overrides }
      await sql`insert into opportunity_sync_jobs ${sql(columns)}`
      return id
    }
    const record = (id: string) => ({ id, locationId: location, status: 'open', pipelineId: 'pipeline-1', pipelineStageId: 'stage-1', monetaryValue: 100, createdAt: '2026-09-01T00:00:00+00:00', updatedAt: '2026-09-01T00:00:00+00:00', lastStageChangeAt: '2026-09-01T00:00:00+00:00', lastStatusChangeAt: '2026-09-01T00:00:00+00:00' })
    // Synthetic pages only. No request ever leaves this process.
    const pages = (...responses: unknown[][]) => {
      let call = 0
      return (async () => Response.json({ opportunities: responses[call++] ?? [] })) as unknown as typeof fetch
    }

    await suite.test('a collected snapshot is stored once and the job succeeds', async () => {
      const jobId = await queue()
      const result = await runNextOpportunitySync({ fetcher: pages([record('opp-1'), record('opp-2')], []) })
      assert.deepEqual(result, { jobId, state: 'succeeded' })
      const [job] = await sql`select state, attempts, lease_token, completed_at from opportunity_sync_jobs where id = ${jobId}`
      assert.equal(job.state, 'succeeded')
      assert.equal(job.attempts, 1)
      assert.equal(job.lease_token, null, 'A finished job releases its lease')
      assert.ok(job.completed_at)
      const snapshots = await sql`select snapshot from opportunity_snapshots where job_id = ${jobId}`
      assert.equal(snapshots.length, 1)
      assert.equal(snapshots[0].snapshot.records.length, 2)
      assert.equal(snapshots[0].snapshot.coverage, 'complete')
      assert.equal(await runNextOpportunitySync({ fetcher: pages([]) }), null, 'A completed job is not collected again')
    })

    await suite.test('a retryable provider failure requeues with backoff instead of failing', async () => {
      const jobId = await queue()
      const failing = (async () => { throw new Error('synthetic socket failure') }) as unknown as typeof fetch
      assert.deepEqual(await runNextOpportunitySync({ fetcher: failing }), { jobId, state: 'queued' })
      const [job] = await sql`select state, attempts, error_code, available_at, completed_at from opportunity_sync_jobs where id = ${jobId}`
      assert.equal(job.state, 'queued')
      assert.equal(job.attempts, 1)
      assert.equal(job.error_code, 'transport')
      assert.equal(job.completed_at, null)
      assert.ok(new Date(job.available_at).getTime() > Date.now(), 'A retry waits for its backoff window')
      assert.equal((await sql`select id from opportunity_snapshots where job_id = ${jobId}`).length, 0)
      await sql`update opportunity_sync_jobs set state = 'cancelled', attempts = 0, error_code = null, completed_at = now() where id = ${jobId}`
    })

    await suite.test('an unauthorized credential is terminal and collects nothing', async () => {
      const jobId = await queue()
      const rejecting = (async () => new Response('', { status: 401 })) as unknown as typeof fetch
      assert.deepEqual(await runNextOpportunitySync({ fetcher: rejecting }), { jobId, state: 'failed' })
      const [job] = await sql`select state, error_code from opportunity_sync_jobs where id = ${jobId}`
      assert.equal(job.state, 'failed')
      assert.equal(job.error_code, 'unauthorized')
      assert.equal((await sql`select id from opportunity_snapshots where job_id = ${jobId}`).length, 0)
    })

    await suite.test('revoking during collection discards the result', async () => {
      const jobId = await queue()
      // The revoke lands after the read starts, exactly like an owner revoking
      // while the worker is mid-collection.
      const revokeMidRead = (async () => {
        await sql`update customer_connections set state = 'revoked', encrypted_token = null, version = 3 where id = ${connection}`
        return Response.json({ opportunities: [] })
      }) as unknown as typeof fetch
      assert.deepEqual(await runNextOpportunitySync({ fetcher: revokeMidRead }), { jobId, state: 'cancelled' })
      const [job] = await sql`select state, error_code from opportunity_sync_jobs where id = ${jobId}`
      assert.equal(job.state, 'cancelled')
      assert.equal(job.error_code, 'connection_unavailable')
      assert.equal((await sql`select id from opportunity_snapshots where job_id = ${jobId}`).length, 0, 'A withdrawn authorization stores no data')
      await sql`update customer_connections set state = 'authorized', version = 2, encrypted_token = ${sealCustomerToken('synthetic-customer-token', { tenantId: tenantA, provider: 'ghl', locationId: location })} where id = ${connection}`
    })

    await suite.test('a job for a superseded authorization is cancelled before any provider call', async () => {
      const jobId = await queue({ connection_version: 1 })
      let called = false
      const observer = (async () => { called = true; return Response.json({ opportunities: [] }) }) as unknown as typeof fetch
      assert.deepEqual(await runNextOpportunitySync({ fetcher: observer }), { jobId, state: 'cancelled' })
      assert.equal(called, false, 'A stale authorization version is never used to contact the provider')
      assert.equal((await sql`select error_code from opportunity_sync_jobs where id = ${jobId}`)[0].error_code, 'connection_unavailable')
    })

    await suite.test('an expired lease is reclaimed and the attempt ceiling ends the job', async () => {
      const jobId = await queue({ state: 'running', attempts: 2, lease_token: randomUUID(), lease_expires_at: new Date(Date.now() - 60000).toISOString() })
      assert.deepEqual(await runNextOpportunitySync({ fetcher: pages([record('opp-3')], []) }), { jobId, state: 'succeeded' })
      assert.equal((await sql`select attempts from opportunity_sync_jobs where id = ${jobId}`)[0].attempts, 3, 'A reclaimed lease counts as a further attempt')
      const exhausted = await queue({ attempts: 3 })
      let called = false
      const observer = (async () => { called = true; return Response.json({ opportunities: [] }) }) as unknown as typeof fetch
      assert.deepEqual(await runNextOpportunitySync({ fetcher: observer }), { jobId: exhausted, state: 'failed' })
      assert.equal(called, false, 'An exhausted job is not retried against the provider')
      assert.equal((await sql`select error_code from opportunity_sync_jobs where id = ${exhausted}`)[0].error_code, 'attempts_exhausted')
    })
  } finally {
    globalThis.fetch = originalFetch
    if (closePlatform) await closePlatform()
    await sql.end()
  }
})
