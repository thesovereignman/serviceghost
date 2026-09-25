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
  let refusal: string | null = null
  if (appDatabase && lastCreatedAt === null) {
    refusal = 'This database already has application tables but no drizzle baseline row. Insert the 0000 baseline row first (docs/db/PRODUCTION-MIGRATION-RUNBOOK.md, section 5).'
  } else if (appDatabase && lastCreatedAt !== null && lastCreatedAt < BASELINE_CREATED_AT) {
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
