import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'
import { env } from '@/lib/env'

// Prevent multiple connections in development (Next.js hot reload)
declare global {
  var _pgClient: ReturnType<typeof postgres> | undefined
}

// Prefer the pooled URL (e.g. Supabase transaction-mode pgbouncer on
// port 6543) when available — keeps Postgres connection count flat
// under serverless burst. Fall back to the direct/session URL so the
// dev experience and any deploy without the pooled var still works.
const connectionString = env.DATABASE_URL_POOLED ?? env.DATABASE_URL

const client = global._pgClient ?? postgres(connectionString, { max: 1 })
if (env.NODE_ENV !== 'production') global._pgClient = client

export const db = drizzle(client, { schema })
