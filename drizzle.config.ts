import { defineConfig } from 'drizzle-kit'

// Drizzle-kit runs as a standalone Node script — it doesn't pick up Next.js
// env loading, so we load .env.local explicitly. process.loadEnvFile is
// stable in Node 21+.
try {
  process.loadEnvFile('.env.local')
} catch {
  // .env.local optional in CI / production
}

export default defineConfig({
  schema: './db/schema.ts',
  out: './db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
