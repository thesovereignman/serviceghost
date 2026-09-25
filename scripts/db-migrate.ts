/**
 * Apply pending drizzle migrations with the runbook's safety limits.
 *
 *   MIGRATION_DATABASE_URL='postgres://…:5432/postgres?sslmode=require' npx tsx scripts/db-migrate.ts --dry-run
 *   MIGRATION_DATABASE_URL='postgres://…:5432/postgres?sslmode=require' npx tsx scripts/db-migrate.ts --apply
 *
 * - Uses a single session with lock_timeout=5s and statement_timeout=60s, set
 *   explicitly with SET and read back; refuses if they did not take effect.
 * - Refuses a journal whose "when" values are not strictly increasing.
 * - Refuses the Supabase transaction pooler (port 6543).
 * - Refuses an application database without the 0000 baseline row, so 0000
 *   can never be replayed onto production.
 * - Never reads .env files; the URL must be passed explicitly. For a local
 *   Unix-socket rehearsal use MIGRATION_DATABASE_URL=postgres:///<db> with
 *   PGHOST=<socket dir> and PGPORT=<port> exported.
 * See docs/db/PRODUCTION-MIGRATION-RUNBOOK.md.
 */
import postgres from 'postgres'
import { MIGRATION_SESSION, applyMigrations, enforceSessionLimits, planMigrations } from '../db/migrate-guard'

async function main() {
  const mode = process.argv.includes('--apply') ? 'apply' : process.argv.includes('--dry-run') ? 'dry-run' : null
  if (!mode) throw new Error('Pass --dry-run or --apply')
  const url = process.env.MIGRATION_DATABASE_URL
  if (!url) throw new Error('Set MIGRATION_DATABASE_URL to the direct (port 5432) connection string')
  if (new URL(url).port === '6543') throw new Error('Refusing the transaction pooler (port 6543); use the direct or session connection on 5432')
  const sql = postgres(url, { max: 1, prepare: false, connection: MIGRATION_SESSION, onnotice: () => {} })
  try {
    const [{ database, role }] = await sql<{ database: string; role: string }[]>`select current_database() as database, current_user as role`
    const sessionLimits = await enforceSessionLimits(sql)
    const plan = await planMigrations(sql)
    console.log(JSON.stringify({ database, role, sessionLimits, ...plan, mode }, null, 2))
    if (plan.refusal) throw new Error(plan.refusal)
    if (sessionLimits.problem) throw new Error(sessionLimits.problem)
    if (mode === 'dry-run') return
    await applyMigrations(sql)
    const after = await sql`select id, hash, created_at from drizzle.__drizzle_migrations order by created_at`
    console.log(JSON.stringify({ applied: plan.pending.map((m) => m.tag), ledger: after }, null, 2))
  } finally {
    await sql.end()
  }
}

main().catch((error) => {
  // Never print the connection string; name the failure only.
  const e = error as { message?: string; code?: string }
  console.error(`Migration aborted: ${e?.message || e?.code || 'unknown error'}`)
  process.exitCode = 1
})
