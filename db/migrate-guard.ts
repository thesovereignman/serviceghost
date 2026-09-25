/**
 * Guarded drizzle migration runner shared by scripts/db-migrate.ts and the
 * integration tests. Production has no drizzle ledger: it was built with
 * db:push and Supabase migrations. The ledger must first be baselined at
 * 0000_flowery_ultragirl (see docs/db/PRODUCTION-MIGRATION-RUNBOOK.md) so that
 * only 0001+ ever run there. This module refuses to run otherwise.
 */
import type { Sql } from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { readMigrationFiles } from 'drizzle-orm/migrator'

export const MIGRATIONS_FOLDER = './db/migrations'

/** Journal `when` of 0000_flowery_ultragirl, the production baseline. */
export const BASELINE_CREATED_AT = 1788417910130

/** Session limits for every migration connection (runbook): milliseconds. */
export const MIGRATION_SESSION = { lock_timeout: 5_000, statement_timeout: 60_000, application_name: 'sg-migrate' }

/** How PostgreSQL reports MIGRATION_SESSION through current_setting(). */
export const EXPECTED_SESSION_LIMITS = { lock_timeout: '5s', statement_timeout: '1min' } as const

/**
 * Sets the limits explicitly on the session and reads them back. Startup
 * parameters alone are not enough: a pooler (for example Supavisor's session
 * mode) may drop them silently, and then adding the foreign key to `leads`
 * could wait behind a long transaction while every lead insert queues behind
 * it. Use a single-connection client (max: 1) so the SETs apply to the
 * session that migrates.
 */
export async function enforceSessionLimits(sql: Sql) {
  await sql.unsafe(`SET lock_timeout = '${MIGRATION_SESSION.lock_timeout}ms'`)
  await sql.unsafe(`SET statement_timeout = '${MIGRATION_SESSION.statement_timeout}ms'`)
  const [limits] = await sql<{ lock_timeout: string; statement_timeout: string }[]>`
    select current_setting('lock_timeout') as lock_timeout, current_setting('statement_timeout') as statement_timeout`
  const ok = limits.lock_timeout === EXPECTED_SESSION_LIMITS.lock_timeout && limits.statement_timeout === EXPECTED_SESSION_LIMITS.statement_timeout
  return {
    lock_timeout: limits.lock_timeout,
    statement_timeout: limits.statement_timeout,
    problem: ok ? null : `Session limits did not take effect (lock_timeout=${limits.lock_timeout}, statement_timeout=${limits.statement_timeout}; expected ${EXPECTED_SESSION_LIMITS.lock_timeout} and ${EXPECTED_SESSION_LIMITS.statement_timeout}). Use the direct connection.`,
  }
}

export type MigrationPlan = {
  ledger: 'missing' | 'empty' | 'present'
  lastCreatedAt: number | null
  appDatabase: boolean
  pending: { tag: string; createdAt: number; hash: string }[]
  refusal: string | null
}

type JournalEntry = { idx: number; when: number; tag: string }

async function journal(folder: string): Promise<JournalEntry[]> {
  const { readFile } = await import('node:fs/promises')
  return (JSON.parse(await readFile(`${folder}/meta/_journal.json`, 'utf8')) as { entries: JournalEntry[] }).entries
}

/**
 * The drizzle migrator applies only files whose journal `when` is greater than
 * the newest ledger `created_at`. A migration rebased or appended with an older
 * `when` (for example one generated on another branch before 0003) would be
 * skipped silently forever, so the journal must be strictly increasing.
 */
export function journalOrderProblem(entries: JournalEntry[]): string | null {
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].idx !== i) return `Journal entry ${entries[i].tag} has idx ${entries[i].idx}, expected ${i}.`
    if (i > 0 && !(entries[i].when > entries[i - 1].when)) {
      return `Journal "when" must increase: ${entries[i].tag} (${entries[i].when}) is not after ${entries[i - 1].tag} (${entries[i - 1].when}). The migrator would skip it; regenerate it on top of the latest migration.`
    }
  }
  return null
}

/** Read-only: what would run, and whether running it is allowed. */
export async function planMigrations(sql: Sql, folder = MIGRATIONS_FOLDER): Promise<MigrationPlan> {
  const [{ ledger }] = await sql<{ ledger: string | null }[]>`select to_regclass('drizzle.__drizzle_migrations')::text as ledger`
  const [{ leads }] = await sql<{ leads: string | null }[]>`select to_regclass('public.leads')::text as leads`
  let lastCreatedAt: number | null = null
  let state: MigrationPlan['ledger'] = 'missing'
  if (ledger) {
    const rows = await sql<{ created_at: string }[]>`select created_at from drizzle.__drizzle_migrations order by created_at desc limit 1`
    state = rows.length ? 'present' : 'empty'
    lastCreatedAt = rows.length ? Number(rows[0].created_at) : null
  }
  const entries = await journal(folder)
  const files = readMigrationFiles({ migrationsFolder: folder })
  const pending = files
    .map((file, index) => ({ tag: entries[index].tag, createdAt: file.folderMillis, hash: file.hash }))
    .filter((file) => lastCreatedAt === null || lastCreatedAt < file.createdAt)
  const appDatabase = Boolean(leads)
  let refusal: string | null = journalOrderProblem(entries)
  if (!refusal && appDatabase && lastCreatedAt === null) {
    refusal = 'This database already has application tables but no drizzle baseline row. Insert the 0000 baseline row first (docs/db/PRODUCTION-MIGRATION-RUNBOOK.md, section 5).'
  } else if (!refusal && appDatabase && lastCreatedAt !== null && lastCreatedAt < BASELINE_CREATED_AT) {
    refusal = 'The ledger predates the 0000_flowery_ultragirl baseline. Investigate before migrating.'
  }
  return { ledger: state, lastCreatedAt, appDatabase, pending, refusal }
}

/** Applies pending migrations in one transaction, only if planMigrations allows it. */
export async function applyMigrations(sql: Sql, folder = MIGRATIONS_FOLDER): Promise<MigrationPlan> {
  const plan = await planMigrations(sql, folder)
  if (plan.refusal) throw new Error(plan.refusal)
  if (plan.pending.length) await migrate(drizzle(sql), { migrationsFolder: folder })
  return plan
}
