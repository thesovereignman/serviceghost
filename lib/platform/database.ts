import 'server-only'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from '@/db/schema'

// Lazy initialization keeps build-time imports free of credentials. Unlike the
// legacy DB module, the platform does not require unrelated scraper secrets.
let database: ReturnType<typeof createDatabase> | undefined
function createDatabase() {
  const connectionString = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL
  if (!connectionString || !/^postgres(?:ql)?:\/\//.test(connectionString)) {
    throw new Error('Platform database is not configured')
  }
  return drizzle(postgres(connectionString, { max: 2, prepare: false }), { schema })
}
export function platformDb() {
  return database ??= createDatabase()
}

/**
 * A separate small pool for the email guard store (lib/email/store.ts). The
 * assessment email worker calls the guard while it holds a platformDb()
 * transaction and the recipient lock; if the guard's queries needed a
 * platformDb() connection too, two overlapping sweeps could hold both
 * connections and wait on each other forever (PostgreSQL cannot see that
 * cycle). The guard's own queries never wait on a platform transaction.
 */
let emailDatabase: ReturnType<typeof createDatabase> | undefined
export function emailDb() {
  return emailDatabase ??= createDatabase()
}
