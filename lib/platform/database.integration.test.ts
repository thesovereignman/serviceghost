import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import postgres from 'postgres'
import { BASELINE_CREATED_AT, MIGRATION_SESSION, applyMigrations, enforceSessionLimits, journalOrderProblem, planMigrations } from '../../db/migrate-guard'

// Explicitly opt in to an isolated disposable Unix-socket database. Never read
// DATABASE_URL from .env.local and never run against a customer database.
const socket = process.env.SG_TEST_PG_SOCKET
const PORT = 55439

const NEW_TABLES = [
  'platform_users', 'platform_sessions', 'platform_accounts', 'platform_verifications', 'platform_two_factors',
  'platform_rate_limits', 'platform_mfa_grants', 'tenant_memberships',
  'assessment_cases', 'assessment_jobs', 'assessment_outbox', 'assessment_events', 'assessment_plans',
  'email_sends', 'email_suppressions', 'email_marketing_opt_outs', 'intake_attempts',
]
const NEW_MIGRATIONS = ['0001_operator_identity', '0002_business_assessment', '0003_rls_lockdown', '0004_story_only_leaks', '0005_email_guard', '0006_intake_limits', '0007_intake_evidence_country']
/** The migrations that create new tables; 0004 only aligns existing tables with production. */
const TABLE_MIGRATIONS = ['0001_operator_identity', '0002_business_assessment', '0003_rls_lockdown', '0005_email_guard', '0006_intake_limits']
const BASELINE_TABLES = ['scraper_jobs', 'prospects', 'prospect_scorecards', 'ai_outputs', 'leads', 'tenants', 'landing_pages',
  'landing_page_sections', 'account_signals', 'webhook_deliveries']
const STORY_COLUMNS = ['fix_on_call', ...[1, 2, 3].flatMap((n) => ['title', 'observation', 'job_cost', 'door'].map((field) => `story_leak_${n}_${field}`))]
/** Production's default constraint names (db:push / Supabase) and the 0000 names 0004 renames them to. */
const PRODUCTION_CONSTRAINTS: [table: string, production: string, drizzle: string][] = [
  ['account_signals', 'account_signals_tenant_id_fkey', 'account_signals_tenant_id_tenants_id_fk'],
  ['landing_pages', 'landing_pages_tenant_id_fkey', 'landing_pages_tenant_id_tenants_id_fk'],
  ['landing_page_sections', 'landing_page_sections_landing_page_id_fkey', 'landing_page_sections_landing_page_id_landing_pages_id_fk'],
  ['webhook_deliveries', 'webhook_deliveries_tenant_id_fkey', 'webhook_deliveries_tenant_id_tenants_id_fk'],
  ['tenants', 'tenants_slug_key', 'tenants_slug_unique'],
  ['tenants', 'tenants_crm_account_id_key', 'tenants_crm_account_id_unique'],
]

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

test('migration chain: baseline, 0001-0007, RLS lockdown and rollback', { skip: !socket }, async (suite) => {
  assert.match(socket!, /^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/)

  await suite.test('generated migrations 0001-0007 contain no destructive statements', async () => {
    for (const tag of TABLE_MIGRATIONS) {
      const text = await readFile(`db/migrations/${tag}.sql`, 'utf8')
      assert.doesNotMatch(text, /\b(?:DROP|TRUNCATE)\b|\bDELETE\s+FROM\b|\bALTER\s+TABLE\s+"(?!platform_|tenant_memberships|assessment_|email_|intake_attempts")/i, tag)
    }
    // 0004 may only enable RLS, add the nullable story columns if missing, and
    // rename production's default-named constraints.
    const alignment = (await migrationStatements('0004_story_only_leaks')).map((statement) => statement.replace(/^\s*(?:--[^\n]*\n\s*)*/, '').trim()).filter(Boolean)
    assert.doesNotMatch(alignment.join('\n'), /\b(?:DROP|TRUNCATE)\b|\bDELETE\s+FROM\b|\bUPDATE\s|\bINSERT\s/i)
    for (const statement of alignment) {
      const allowed = /^ALTER TABLE "[a-z_]+" ENABLE ROW LEVEL SECURITY;$/.test(statement) ||
        /^ALTER TABLE "prospect_scorecards" ADD COLUMN IF NOT EXISTS "[a-z0-9_]+" text;$/.test(statement) ||
        (/^DO \$\$/.test(statement) && /RENAME CONSTRAINT/.test(statement) && !/ALTER TABLE[^\n]*\b(?:ADD|DROP|ALTER COLUMN)\b/i.test(statement))
      assert.ok(allowed, `unexpected statement in 0004: ${statement.slice(0, 120)}`)
    }
    // 0007 may only add nullable columns and an index to, and swap widened
    // checks on, the tables 0002 and 0006 create.
    const evidence = (await migrationStatements('0007_intake_evidence_country')).map((statement) => statement.replace(/^\s*(?:--[^\n]*\n\s*)*/, '').trim()).filter(Boolean)
    for (const statement of evidence) {
      const allowed = /^ALTER TABLE "(?:intake_attempts|assessment_cases)" ADD COLUMN IF NOT EXISTS "[a-z_]+" text;$/.test(statement) ||
        /^CREATE INDEX IF NOT EXISTS "[a-z_]+" ON "intake_attempts" USING btree \("[a-z_]+"\);$/.test(statement) ||
        /^ALTER TABLE "(?:intake_attempts|assessment_cases)" DROP CONSTRAINT IF EXISTS "[a-z_]+_check";$/.test(statement) ||
        /^ALTER TABLE "(?:intake_attempts|assessment_cases)" ADD CONSTRAINT "[a-z_]+_check" CHECK \(.+\);$/.test(statement)
      assert.ok(allowed, `unexpected statement in 0007: ${statement.slice(0, 120)}`)
    }
    const journal = JSON.parse(await readFile('db/migrations/meta/_journal.json', 'utf8')) as { entries: { idx: number; tag: string; when: number }[] }
    assert.deepEqual(journal.entries.map((entry) => entry.tag), ['0000_flowery_ultragirl', ...NEW_MIGRATIONS])
    assert.equal(journal.entries[0].when, BASELINE_CREATED_AT)
    // The migrator skips any file whose "when" is not after the newest ledger row.
    assert.equal(journalOrderProblem(journal.entries), null)
    for (let i = 1; i < journal.entries.length; i++) assert.ok(journal.entries[i].when > journal.entries[i - 1].when, journal.entries[i].tag)
  })

  await suite.test('a journal whose "when" goes backwards is refused before anything runs', async () => {
    const entries = [
      { idx: 0, tag: '0000_flowery_ultragirl', when: BASELINE_CREATED_AT },
      { idx: 1, tag: '0003_rls_lockdown', when: 1790330358673 },
      { idx: 2, tag: '0004_rebased_from_an_old_branch', when: 1789716183702 },
    ]
    assert.match(journalOrderProblem(entries) ?? '', /must increase/)
    assert.match(journalOrderProblem([entries[0], { ...entries[1], idx: 5 }]) ?? '', /idx/)
    assert.equal(journalOrderProblem(entries.slice(0, 2)), null)
  })

  const fresh = await freshDatabase('sg_chain_test')
  try {
    await simulateSupabaseRoles(fresh.sql)
    await suite.test('migration sessions verify their lock and statement timeouts', async () => {
      const limits = await enforceSessionLimits(fresh.sql)
      assert.deepEqual({ lock_timeout: limits.lock_timeout, statement_timeout: limits.statement_timeout, problem: limits.problem },
        { lock_timeout: '5s', statement_timeout: '1min', problem: null })
    })

    await suite.test('a fresh database migrates 0000-0007 once; a second run does nothing', async () => {
      const plan = await applyMigrations(fresh.sql)
      assert.deepEqual(plan.pending.map((m) => m.tag), ['0000_flowery_ultragirl', ...NEW_MIGRATIONS])
      assert.equal((await fresh.sql`select count(*)::int as n from drizzle.__drizzle_migrations`)[0].n, 1 + NEW_MIGRATIONS.length)
      const again = await applyMigrations(fresh.sql)
      assert.equal(again.pending.length, 0)
      assert.equal((await fresh.sql`select count(*)::int as n from drizzle.__drizzle_migrations`)[0].n, 1 + NEW_MIGRATIONS.length)
    })

    await suite.test('a fresh database matches production: RLS on the baseline tables and the story columns', async () => {
      const rls = await fresh.sql`select relname, relrowsecurity from pg_class where relnamespace='public'::regnamespace and relname in ${fresh.sql(BASELINE_TABLES)}`
      assert.equal(rls.length, BASELINE_TABLES.length)
      assert.ok(rls.every((row) => row.relrowsecurity), JSON.stringify(rls))
      const columns = await fresh.sql`select column_name, data_type, is_nullable from information_schema.columns
        where table_schema='public' and table_name='prospect_scorecards' and column_name in ${fresh.sql(STORY_COLUMNS)}`
      assert.equal(columns.length, 13)
      assert.ok(columns.every((column) => column.data_type === 'text' && column.is_nullable === 'YES'))
      assert.equal((await fresh.sql`select count(*)::int as n from information_schema.columns where table_schema='public' and table_name='prospect_scorecards'`)[0].n, 46)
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

    await suite.test('re-running the guarded 0001-0007 SQL by hand is a no-op, not an error', async () => {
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
  // data, with production's known drift from 0000 (RLS on, the 13 seeded
  // story columns, default-named constraints, an unmodelled table), gets the
  // baseline row and then only 0001-0007.
  const prod = await freshDatabase('sg_baseline_test')
  try {
    await simulateSupabaseRoles(prod.sql)
    for (const statement of await migrationStatements('0000_flowery_ultragirl')) await prod.sql.unsafe(statement)
    await prod.sql`insert into leads (name, email, source) values ('Existing lead', 'existing@example.test', 'assessment')`
    for (const table of BASELINE_TABLES) await prod.sql.unsafe(`alter table public.${table} enable row level security`)
    for (const column of STORY_COLUMNS) await prod.sql.unsafe(`alter table public.prospect_scorecards add column ${column} text`)
    for (const [table, production, drizzleName] of PRODUCTION_CONSTRAINTS) await prod.sql.unsafe(`alter table public.${table} rename constraint ${drizzleName} to ${production}`)
    await prod.sql.unsafe('create table public.scorecard_runs (id uuid primary key default gen_random_uuid(), note text)')
    await prod.sql.unsafe(`insert into public.scorecard_runs (note) values ('unmodelled production row')`)
    const [prospect] = await prod.sql`insert into prospects (name, niche, city) values ('Seeded prospect', 'roofing', 'Nowhere') returning id`
    await prod.sql`insert into prospect_scorecards (prospect_id, story_leak_1_title, fix_on_call) values (${prospect.id}, 'Seeded story leak', 'Seeded fix')`

    await suite.test('an application database without the baseline row is refused', async () => {
      const plan = await planMigrations(prod.sql)
      assert.equal(plan.ledger, 'missing')
      assert.match(plan.refusal ?? '', /baseline/)
      await assert.rejects(applyMigrations(prod.sql), /baseline/)
      assert.equal((await prod.sql`select to_regclass('public.platform_users') as t`)[0].t, null)
    })

    await suite.test('the baseline row makes the migrator apply only 0001-0007, once', async () => {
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

    await suite.test('0004 keeps the seeded story columns and the unmodelled table, keeps RLS on and renames the drifted constraints', async () => {
      const [card] = await prod.sql`select story_leak_1_title, fix_on_call from prospect_scorecards`
      assert.deepEqual({ ...card }, { story_leak_1_title: 'Seeded story leak', fix_on_call: 'Seeded fix' })
      assert.equal((await prod.sql`select count(*)::int as n from scorecard_runs`)[0].n, 1)
      const rls = await prod.sql`select relname from pg_class where relnamespace='public'::regnamespace and relname in ${prod.sql(BASELINE_TABLES)} and relrowsecurity`
      assert.equal(rls.length, BASELINE_TABLES.length)
      for (const [table, production, drizzleName] of PRODUCTION_CONSTRAINTS) {
        const names = (await prod.sql`select conname from pg_constraint where conrelid = ${'public.' + table}::regclass`).map((row) => row.conname)
        assert.ok(names.includes(drizzleName) && !names.includes(production), `${table}: ${names.join(', ')}`)
      }
      // The constraints still do their job after the rename.
      await assert.rejects(prod.sql`insert into tenants (name, slug) values ('A', 'dup'), ('B', 'dup')`, { code: '23505' })
    })

    await suite.test('the rollback script restores the pre-migration state and allows a clean reapply', async () => {
      await runScript(prod.name, 'docs/db/rollback-0001-0007.sql')
      for (const table of NEW_TABLES) assert.equal((await prod.sql`select to_regclass(${'public.' + table}) as t`)[0].t, null, table)
      const ledger = await prod.sql`select created_at from drizzle.__drizzle_migrations`
      assert.deepEqual(ledger.map((row) => Number(row.created_at)), [BASELINE_CREATED_AT])
      assert.equal((await prod.sql`select count(*)::int as n from leads`)[0].n, 1)
      // 0004's effects describe production's own state and are deliberately kept.
      assert.equal((await prod.sql`select story_leak_1_title from prospect_scorecards`)[0].story_leak_1_title, 'Seeded story leak')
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
      sentURL = message.loginUrl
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
    await suite.test('a member whose sign-in email is refused gets the same answer as an uninvited address', async () => {
      await sql`delete from platform_rate_limits`
      const uninvited = await requestLink('uninvited@example.test')
      const send = signInMail.send
      // The guard refuses (for example the one-per-minute cooldown): no
      // different status or body may reveal that the address is a member.
      signInMail.send = async () => { throw new Error('recipient_cooldown') }
      try {
        const member = await requestLink('owner@example.test')
        assert.equal(member.status, uninvited.status)
        assert.deepEqual(await member.json(), await uninvited.json())
      } finally {
        signInMail.send = send
      }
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
