import { readFile } from 'node:fs/promises'
import postgres from 'postgres'

// Each production release opts into only its own additive migrations.
const applyCampaignTracking = process.env.SG_APPLY_CAMPAIGN_MIGRATIONS === '1'
const applyWebsiteForms = process.env.SG_APPLY_GROWTHOS_FORM_MIGRATION === '1'
if (process.env.VERCEL_ENV !== 'production' || (!applyCampaignTracking && !applyWebsiteForms)) {
  process.exit(0)
}
const projectId = 'prj_2aKaMyHBLmuyMEyPoNxcg0SqPK71'
const projectRef = 'veiaffbeobrgpzrnggbq'
const connection = process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL
if (!connection) throw new Error('Missing production campaign database')
const url = new URL(connection)
const belongsToProject = url.hostname === `db.${projectRef}.supabase.co` ||
  (url.hostname.endsWith('.pooler.supabase.com') && url.username.endsWith(`.${projectRef}`))
if (!belongsToProject || (process.env.VERCEL_PROJECT_ID && process.env.VERCEL_PROJECT_ID !== projectId)) {
  throw new Error('Campaign migrations require the Service Ghost production database')
}
const migrations = applyCampaignTracking ? [
  { file: 'campaign-ghl-bookings.sql', tables: ['sg_booking_context', 'sg_booking_state'] },
  { file: 'campaign-stripe-revenue.sql', tables: ['sg_checkout_attribution', 'sg_stripe_sync', 'sg_stripe_delivered', 'sg_stripe_payment_context', 'sg_stripe_pending'] },
] : []
if (applyWebsiteForms) {
  migrations.push({ file: 'growthos-website-forms.sql', tables: ['sg_growthos_form_outbox'] })
}
const sql = postgres(connection, { max: 1, prepare: false, connect_timeout: 20, onnotice() {} })
try {
  const [schema] = await sql`
    SELECT to_regclass('public.scorecard_v3_reports') IS NOT NULL
      AND to_regclass('public.scraper_jobs') IS NOT NULL
      AND EXISTS (SELECT FROM information_schema.columns WHERE table_schema = 'public'
        AND table_name = 'leads' AND column_name = 'attribution') AS expected
  `
  if (!schema.expected) throw new Error('Expected Service Ghost schema and attribution column are required')

  for (const migration of migrations) {
    const path = new URL(`../db/migrations/${migration.file}`, import.meta.url)
    await sql.unsafe(await readFile(path, 'utf8')).simple()
    const tables = await sql`
      SELECT c.relname, c.relrowsecurity,
        has_table_privilege(current_user, c.oid, 'SELECT') AND
        has_table_privilege(current_user, c.oid, 'INSERT') AS backend_access,
        EXISTS (SELECT FROM pg_roles r WHERE r.rolname IN ('anon', 'authenticated')
          AND (has_table_privilege(r.oid, c.oid, 'SELECT') OR
               has_table_privilege(r.oid, c.oid, 'INSERT') OR
               has_table_privilege(r.oid, c.oid, 'TRUNCATE'))) AS frontend_access
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relname IN ${sql(migration.tables)}
    `
    if (tables.length !== migration.tables.length ||
        tables.some(table => !table.relrowsecurity || !table.backend_access || table.frontend_access)) {
      throw new Error('Campaign table access verification failed')
    }
    if (migration.file === 'growthos-website-forms.sql') {
      const [trigger] = await sql`
        SELECT EXISTS (
          SELECT FROM pg_trigger
          WHERE tgrelid = 'public.leads'::regclass
            AND tgname = 'sg_queue_growthos_website_lead'
            AND tgfoid = to_regprocedure('public.sg_queue_growthos_website_lead()')
            AND tgenabled IN ('O', 'A') AND NOT tgisinternal
        ) AS active
      `
      if (!trigger.active) throw new Error('Website form delivery trigger verification failed')
      console.log('GrowthOS website form migration verified: private outbox and active lead trigger')
    } else {
      console.log(`Campaign tracking migration verified: ${migration.file} (${tables.length} private tables)`)
    }
  }
} catch (error) {
  // PostgreSQL errors can include connection or record details. Keep build output scoped.
  const code = typeof error.code === 'string' ? error.code : 'verification'
  throw new Error(`Campaign database migration failed (${code})`)
} finally {
  await sql.end({ timeout: 5 })
}
