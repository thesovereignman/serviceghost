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
