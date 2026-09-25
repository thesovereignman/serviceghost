import { defineConfig } from 'drizzle-kit'

// Drizzle-kit runs as a standalone Node script — it doesn't pick up Next.js
// env loading, so we load .env.local explicitly. process.loadEnvFile is
// stable in Node 21+.
try {
  process.loadEnvFile('.env.local')
} catch {
  // .env.local optional in CI / production
}

/**
 * `drizzle-kit push` and `drizzle-kit migrate` write to the database directly,
 * bypassing the guarded runner (scripts/db-migrate.ts: baseline check, no
 * 6543 pooler, lock/statement timeouts). Against production a push would also
 * drop the 7 tables db/schema.ts does not model. Both are refused unless the
 * target is a local database. Production migrates only through
 * `npm run db:migrate -- --dry-run|--apply` (docs/db/PRODUCTION-MIGRATION-RUNBOOK.md).
 */
function assertLocalTargetForWrites(url: string | undefined) {
  const command = process.argv.slice(2).find((arg) => !arg.startsWith('-'))
  if (command !== 'push' && command !== 'migrate') return
  let host = ''
  try {
    const parsed = new URL(url || '')
    host = parsed.searchParams.get('host') || parsed.hostname
  } catch {
    throw new Error(`drizzle-kit ${command}: DATABASE_URL is missing or not a URL.`)
  }
  const local = host === '' || host.startsWith('/') || ['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)
  if (!local) {
    throw new Error(`Refusing drizzle-kit ${command} against ${host}: only local databases. Use npm run db:migrate -- --dry-run (guarded runner) and docs/db/PRODUCTION-MIGRATION-RUNBOOK.md.`)
  }
}
assertLocalTargetForWrites(process.env.DATABASE_URL)

export default defineConfig({
  schema: './db/schema.ts',
  out: './db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
