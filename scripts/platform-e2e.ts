import { randomBytes, randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'

async function main() {
  const socket = process.env.SG_TEST_PG_SOCKET
  if (!socket || !/^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/.test(socket)) {
    throw new Error('Set SG_TEST_PG_SOCKET to the private socket of a disposable sg-platform-pg PostgreSQL instance')
  }
  const database = `sg_platform_e2e_${randomUUID().replaceAll('-', '')}`
  const admin = postgres({ host: socket, port: 55439, database: 'postgres', max: 1 })
  try { await admin`create database ${admin(database)}` } finally { await admin.end() }
  const sql = postgres({ host: socket, port: 55439, database, max: 1 })
  try {
    await migrate(drizzle(sql), { migrationsFolder: './db/migrations' })
    await sql`insert into tenants (id, name, slug, status, report_visibility) values
      ('11111111-1111-4111-8111-111111111111', 'Synthetic A — browser test only', 'browser-test-a', 'active', 'hidden'),
      ('22222222-2222-4222-8222-222222222222', 'Synthetic B — browser test only', 'browser-test-b', 'active', 'hidden')`
    await sql`insert into platform_users (id, name, email, email_verified) values
      ('e2e-owner', 'Synthetic owner', 'owner@example.test', true),
      ('e2e-member', 'Synthetic member', 'member@example.test', true),
      ('e2e-operator', 'Synthetic operator', 'operator@example.test', true)`
    await sql`insert into tenant_memberships (tenant_id, user_id, role) values
      ('11111111-1111-4111-8111-111111111111', 'e2e-owner', 'owner'),
      ('11111111-1111-4111-8111-111111111111', 'e2e-member', 'member'),
      ('11111111-1111-4111-8111-111111111111', 'e2e-operator', 'sg_operator')`
  } finally { await sql.end() }
  // Never inherit real product credentials into the browser-test server.
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: 'development',
    PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR,
    SG_TEST_PG_SOCKET: socket, SG_TEST_DATABASE_NAME: database,
    PGHOST: socket, PGPORT: '55439', DATABASE_URL: `postgres:///${database}`, DATABASE_URL_POOLED: '',
    SG_PLATFORM_ENABLED: 'true', SG_PLATFORM_URL: 'http://localhost:3137', SG_AUTH_SECRET: randomUUID() + randomUUID(),
    SG_CREDENTIAL_KEYS: JSON.stringify({ activeKeyId: 'synthetic', keys: { synthetic: randomBytes(32).toString('base64') } }),
    NEXT_PUBLIC_APP_URL: 'http://localhost:3137', APP_PASSWORD: randomUUID(), SESSION_SECRET: randomUUID() + randomUUID(),
    APIFY_TOKEN: 'synthetic-not-used', APIFY_WEBHOOK_SECRET: randomUUID(), CRON_SECRET: randomUUID(),
    RESEND_API_KEY: '', SG_AUTH_EMAIL_FROM: '', GHL_PIT_TOKEN: '', GHL_LOCATION_ID: '', GHL_SYNC_ENABLED: 'false',
    ANTHROPIC_API_KEY: '', DATAFORSEO_LOGIN: '', DATAFORSEO_PASSWORD: '', CRM_WEBHOOK_SECRET: '',
    NEXT_PUBLIC_POSTHOG_KEY: '', NEXT_TELEMETRY_DISABLED: '1',
  }
  const child = spawn(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--config=playwright.platform.config.ts', ...process.argv.slice(2)], { env, stdio: 'inherit' })
  const code = await new Promise<number>((resolve, reject) => { child.once('error', reject); child.once('exit', (exitCode) => resolve(exitCode ?? 1)) })
  process.exitCode = code
}
main().catch((error) => { console.error(error instanceof Error ? error.message : 'Browser test setup failed'); process.exitCode = 1 })
