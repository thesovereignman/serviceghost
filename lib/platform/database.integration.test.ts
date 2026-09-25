import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import postgres from 'postgres'
import { BASELINE_CREATED_AT, MIGRATION_SESSION, applyMigrations, planMigrations } from '../../db/migrate-guard'

// Explicitly opt in to an isolated disposable Unix-socket database. Never read
// DATABASE_URL from .env.local and never run against a customer database.
const socket = process.env.SG_TEST_PG_SOCKET
const PORT = 55439

const NEW_TABLES = [
  'platform_users', 'platform_sessions', 'platform_accounts', 'platform_verifications', 'platform_two_factors',
  'platform_rate_limits', 'platform_mfa_grants', 'tenant_memberships',
  'assessment_cases', 'assessment_jobs', 'assessment_outbox', 'assessment_events', 'assessment_plans',
]
const NEW_MIGRATIONS = ['0001_operator_identity', '0002_business_assessment', '0003_rls_lockdown']

async function freshDatabase(prefix: string) {
  const name = `${prefix}_${randomUUID().replaceAll('-', '')}`
  const admin = postgres({ host: socket, port: PORT, database: 'postgres', max: 1, onnotice: () => {} })
  try { await admin`create database ${admin(name)}` } finally { await admin.end() }
  return { name, sql: postgres({ host: socket, port: PORT, database: name, max: 2, connection: MIGRATION_SESSION, onnotice: () => {} }) }
}

async function dropDatabase(name: string) {
  const admin = postgres({ host: socket, port: PORT, database: 'postgres', max: 1, onnotice: () => {} })
  try { await admin`drop database if exists ${admin(name)} with (force)` } finally { await admin.end() }
}

/** Supabase's Data API roles, recreated on the throwaway cluster only. */
async function simulateSupabaseRoles(sql: postgres.Sql) {
  await sql.unsafe(`DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN CREATE ROLE anon NOLOGIN; END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN CREATE ROLE authenticated NOLOGIN; END IF;
  END $$`)
  // Supabase grants anon/authenticated on every new public table by default.
  await sql.unsafe('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated')
  await sql.unsafe('ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated')
}

/** Run an operator SQL script (BEGIN … COMMIT) on its own single connection, as psql would. */
async function runScript(database: string, file: string) {
  const one = postgres({ host: socket, port: PORT, database, max: 1, onnotice: () => {} })
  try { await one.unsafe(await readFile(file, 'utf8')) } finally { await one.end() }
}

async function migrationStatements(tag: string) {
  return (await readFile(`db/migrations/${tag}.sql`, 'utf8')).split('--> statement-breakpoint')
}

test('migration chain: baseline, 0001-0003, RLS lockdown and rollback', { skip: !socket }, async (suite) => {
  assert.match(socket!, /^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/)

  await suite.test('generated migrations 0001-0003 contain no destructive statements', async () => {
    for (const tag of NEW_MIGRATIONS) {
      const text = await readFile(`db/migrations/${tag}.sql`, 'utf8')
      assert.doesNotMatch(text, /\b(?:DROP|TRUNCATE)\b|\bDELETE\s+FROM\b|\bALTER\s+TABLE\s+"(?!platform_|tenant_memberships|assessment_)/i, tag)
    }
    const journal = JSON.parse(await readFile('db/migrations/meta/_journal.json', 'utf8')) as { entries: { tag: string; when: number }[] }
    assert.deepEqual(journal.entries.map((entry) => entry.tag), ['0000_flowery_ultragirl', ...NEW_MIGRATIONS])
    assert.equal(journal.entries[0].when, BASELINE_CREATED_AT)
  })

  const fresh = await freshDatabase('sg_chain_test')
  try {
    await simulateSupabaseRoles(fresh.sql)
    await suite.test('a fresh database migrates 0000-0003 once; a second run does nothing', async () => {
      const plan = await applyMigrations(fresh.sql)
      assert.deepEqual(plan.pending.map((m) => m.tag), ['0000_flowery_ultragirl', ...NEW_MIGRATIONS])
      assert.equal((await fresh.sql`select count(*)::int as n from drizzle.__drizzle_migrations`)[0].n, 4)
      const again = await applyMigrations(fresh.sql)
      assert.equal(again.pending.length, 0)
      assert.equal((await fresh.sql`select count(*)::int as n from drizzle.__drizzle_migrations`)[0].n, 4)
    })

    await suite.test('every new table has RLS on and no anon/authenticated privilege', async () => {
      const rows = await fresh.sql`select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace
        where n.nspname='public' and c.relname in ${fresh.sql(NEW_TABLES)}`
      assert.equal(rows.length, NEW_TABLES.length)
      assert.ok(rows.every((row) => row.relrowsecurity), JSON.stringify(rows))
      for (const role of ['anon', 'authenticated']) {
        for (const table of NEW_TABLES) {
          const [{ allowed }] = await fresh.sql`select has_table_privilege(${role}, ${'public.' + table}, 'SELECT,INSERT,UPDATE,DELETE') as allowed`
          assert.equal(allowed, false, `${role} on ${table}`)
        }
      }
    })

    await suite.test('tables created after 0003 get no anon/authenticated grant by default', async () => {
      await fresh.sql.unsafe('create table public.sg_future_probe (id int)')
      const [{ allowed }] = await fresh.sql`select has_table_privilege('anon', 'public.sg_future_probe', 'SELECT') as allowed`
      assert.equal(allowed, false)
      await fresh.sql.unsafe('drop table public.sg_future_probe')
    })

    await suite.test('re-running the guarded 0001-0003 SQL by hand is a no-op, not an error', async () => {
      for (const tag of NEW_MIGRATIONS) {
        await fresh.sql.begin(async (tx) => { for (const statement of await migrationStatements(tag)) await tx.unsafe(statement) })
      }
    })

    await suite.test('outbox keys: one intent per case and kind, one per released plan version', async () => {
      const [lead] = await fresh.sql`insert into leads (name,email,source) values ('Synthetic','owner@example.test','assessment') returning id`
      const [row] = await fresh.sql`insert into assessment_cases (request_key,lead_id,email,name,website_url,result_token_hash,consent_token_hash,unsubscribe_token_hash,token_expires_at)
        values (${randomUUID()},${lead.id},'owner@example.test','Synthetic','https://example.test','r','c','u',now()+interval '1 day') returning id`
      await fresh.sql`insert into assessment_outbox (case_id,kind) values (${row.id},'teaser')`
      await assert.rejects(fresh.sql`insert into assessment_outbox (case_id,kind) values (${row.id},'teaser')`, { code: '23505' })
      await fresh.sql`insert into assessment_outbox (case_id,kind,plan_version) values (${row.id},'plan',1)`
      await fresh.sql`insert into assessment_outbox (case_id,kind,plan_version) values (${row.id},'plan',2)`
      await assert.rejects(fresh.sql`insert into assessment_outbox (case_id,kind,plan_version) values (${row.id},'plan',2)`, { code: '23505' })
      await assert.rejects(fresh.sql`insert into assessment_outbox (case_id,kind) values (${row.id},'plan')`, { code: '23514' })
      await assert.rejects(fresh.sql`insert into assessment_outbox (case_id,kind,plan_version) values (${row.id},'teaser',1)`, { code: '23514' })
      // The repository's ON CONFLICT targets infer these partial indexes.
      await fresh.sql`insert into assessment_outbox (case_id,kind) values (${row.id},'teaser') on conflict (case_id, kind) where kind <> 'plan' do nothing`
      await fresh.sql`insert into assessment_outbox (case_id,kind,plan_version) values (${row.id},'plan',2) on conflict (case_id, plan_version) where kind = 'plan' do nothing`
      assert.equal((await fresh.sql`select count(*)::int as n from assessment_outbox where case_id=${row.id}`)[0].n, 3)
    })

    await suite.test('memberships are unique per tenant and roles are constrained', async () => {
      const tenant = randomUUID()
      await fresh.sql`insert into tenants (id, name, slug) values (${tenant}, 'Synthetic tenant', ${'t-' + tenant.slice(0, 8)})`
      await fresh.sql`insert into platform_users (id, name, email) values ('chain-owner', 'Synthetic owner', 'chain-owner@example.test')`
      await fresh.sql`insert into tenant_memberships (tenant_id, user_id, role) values (${tenant}, 'chain-owner', 'owner')`
      await assert.rejects(fresh.sql`insert into tenant_memberships (tenant_id, user_id, role) values (${tenant}, 'chain-owner', 'owner')`, { code: '23505' })
      await assert.rejects(fresh.sql`insert into tenant_memberships (tenant_id, user_id, role) values (${randomUUID()}, 'chain-owner', 'superadmin')`, { code: '23514' })
    })
  } finally {
    await fresh.sql.end()
    await dropDatabase(fresh.name)
  }

  // Production rehearsal: a database built without drizzle (db:push), holding
  // data, gets the baseline row and then only 0001-0003.
  const prod = await freshDatabase('sg_baseline_test')
  try {
    await simulateSupabaseRoles(prod.sql)
    for (const statement of await migrationStatements('0000_flowery_ultragirl')) await prod.sql.unsafe(statement)
    await prod.sql`insert into leads (name, email, source) values ('Existing lead', 'existing@example.test', 'assessment')`

    await suite.test('an application database without the baseline row is refused', async () => {
      const plan = await planMigrations(prod.sql)
      assert.equal(plan.ledger, 'missing')
      assert.match(plan.refusal ?? '', /baseline/)
      await assert.rejects(applyMigrations(prod.sql), /baseline/)
      assert.equal((await prod.sql`select to_regclass('public.platform_users') as t`)[0].t, null)
    })

    await suite.test('the baseline row makes the migrator apply only 0001-0003, once', async () => {
      const hash = createHash('sha256').update(await readFile('db/migrations/0000_flowery_ultragirl.sql', 'utf8')).digest('hex')
      const baseline = await readFile('docs/db/baseline-0000.sql', 'utf8')
      assert.ok(baseline.includes(hash), 'docs/db/baseline-0000.sql carries the current 0000 hash')
      assert.ok(baseline.includes(String(BASELINE_CREATED_AT)))
      await runScript(prod.name, 'docs/db/baseline-0000.sql')
      await runScript(prod.name, 'docs/db/baseline-0000.sql')
      assert.equal((await prod.sql`select count(*)::int as n from drizzle.__drizzle_migrations`)[0].n, 1, 'baseline is idempotent')
      const plan = await applyMigrations(prod.sql)
      assert.deepEqual(plan.pending.map((m) => m.tag), NEW_MIGRATIONS)
      assert.equal((await planMigrations(prod.sql)).pending.length, 0)
      assert.equal((await prod.sql`select count(*)::int as n from leads`)[0].n, 1, 'existing rows are untouched')
      const [{ allowed }] = await prod.sql`select has_table_privilege('anon', 'public.leads', 'SELECT') as allowed`
      assert.equal(allowed, true, 'grants on pre-existing tables are left alone')
    })

    await suite.test('the rollback script restores the pre-migration state and allows a clean reapply', async () => {
      await runScript(prod.name, 'docs/db/rollback-0001-0003.sql')
      for (const table of NEW_TABLES) assert.equal((await prod.sql`select to_regclass(${'public.' + table}) as t`)[0].t, null, table)
      const ledger = await prod.sql`select created_at from drizzle.__drizzle_migrations`
      assert.deepEqual(ledger.map((row) => Number(row.created_at)), [BASELINE_CREATED_AT])
      assert.equal((await prod.sql`select count(*)::int as n from leads`)[0].n, 1)
      assert.deepEqual((await applyMigrations(prod.sql)).pending.map((m) => m.tag), NEW_MIGRATIONS)
    })
  } finally {
    await prod.sql.end()
    await dropDatabase(prod.name)
  }
})

test('private platform magic-link identity', { skip: !socket }, async (suite) => {
  const { name, sql } = await freshDatabase('sg_platform_test')
  const originalFetch = globalThis.fetch
  let closePlatform: (() => Promise<void>) | undefined
  try {
    await applyMigrations(sql)
    const tenant = randomUUID()
    await sql`insert into tenants (id, name, slug) values (${tenant}, 'Synthetic test A', 'test-a')`
    await sql`insert into platform_users (id, name, email) values ('test-owner', 'Synthetic owner', 'owner@example.test')`
    await sql`insert into tenant_memberships (tenant_id, user_id, role) values (${tenant}, 'test-owner', 'owner')`

    process.env.SG_PLATFORM_ENABLED = 'true'
    process.env.SG_PLATFORM_URL = 'http://localhost:3000'
    process.env.SG_AUTH_SECRET = `${randomUUID()}${randomUUID()}`
    process.env.DATABASE_URL = `postgres:///${name}`
    process.env.PGHOST = socket
    process.env.PGPORT = String(PORT)
    delete process.env.DATABASE_URL_POOLED
    const { platformAuth, signInMail } = await import('./auth')
    const { platformDb } = await import('./database')
    closePlatform = () => platformDb().$client.end()
    // No message leaves the process: the SES sender is replaced for this test.
    let sentURL: string | undefined
    let sendCount = 0
    signInMail.send = async (message) => {
      sentURL = message.text.match(/https?:\/\/\S+/)?.[0]
      sendCount++
    }
    // Any other outbound request (better-auth, a future auth.ts change) fails
    // the suite instead of leaving the process silently.
    globalThis.fetch = async (input) => {
      throw new Error(`No external calls during identity tests: ${String(input instanceof Request ? input.url : input)}`)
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
  } finally {
    globalThis.fetch = originalFetch
    if (closePlatform) await closePlatform()
    await sql.end()
    await dropDatabase(name)
  }
})
