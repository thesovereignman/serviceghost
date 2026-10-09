import { z } from 'zod'

/**
 * Centralized environment-variable validation.
 *
 * Parsed once at module load. If any required var is missing or
 * malformed at runtime, the import throws — which crashes the server
 * startup or the first incoming request. That's the desired behavior:
 * fail loud and early, never silently substitute `undefined` for a
 * secret.
 *
 * Build-phase relaxation: during `next build` (detected via
 * `NEXT_PHASE === 'phase-production-build'` or an explicit
 * `SKIP_ENV_VALIDATION=1` opt-out), the schema is parsed in `.partial()`
 * mode so module evaluation succeeds even when the build container has
 * no secrets — e.g. Vercel Preview deploys where vars are scoped to
 * Production only. Runtime cold-start does NOT have `NEXT_PHASE` set
 * and re-runs the strict schema, so production functions still fail
 * loud if anything is missing.
 *
 * Anything client-visible must use `NEXT_PUBLIC_*` and be referenced
 * via this module so we still get a typed value.
 */

const Env = z.object({
  // --- Database ---------------------------------------------------------
  // Direct (session-mode) Postgres URL — used by `drizzle-kit` for
  // introspection/migrations. Transaction-mode poolers (e.g. Supabase
  // port 6543) break drizzle-kit, so this stays on the direct/session
  // endpoint (port 5432).
  DATABASE_URL: z.string().url(),
  // Optional pooled URL — preferred at runtime to avoid exhausting
  // Postgres connection limits under serverless burst. If unset,
  // `db/index.ts` falls back to DATABASE_URL.
  DATABASE_URL_POOLED: z.string().url().optional(),

  // --- Auth -------------------------------------------------------------
  APP_PASSWORD:   z.string().min(1, 'APP_PASSWORD must be set'),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 chars'),

  // --- Public app URL ---------------------------------------------------
  NEXT_PUBLIC_APP_URL: z.string().url(),
  // Launch Call booking URL (GHL)
  NEXT_PUBLIC_LAUNCH_CALL_URL: z.string().url().optional(),

  // --- Apify ------------------------------------------------------------
  APIFY_TOKEN:          z.string().min(1),
  APIFY_WEBHOOK_SECRET: z.string().min(16, 'APIFY_WEBHOOK_SECRET should be 16+ chars'),

  // --- CRM tenant provisioning -------------------------------------------
  // Optional. /api/crm-webhook returns 503 until this is set, so deploys
  // without a CRM connected expose nothing.
  CRM_WEBHOOK_SECRET: z.string().min(16, 'CRM_WEBHOOK_SECRET should be 16+ chars').optional(),

  // --- GoHighLevel sales location (Gold/Silver dial sync) ----------------
  // Private Integration Token + location id for SG **sales** GHL.
  // Writes are gated by GHL_SYNC_ENABLED=true.
  GHL_PIT_TOKEN: z.string().min(1).optional(),
  GHL_LOCATION_ID: z.string().min(1).optional(),
  GHL_SYNC_ENABLED: z.enum(['true', 'false']).optional(),

  // --- AI ---------------------------------------------------------------
  // Optional. lib/ai/generate.ts throws at call time when missing —
  // local dev typically skips AI scoring entirely. Anthropic keys
  // come in several formats (`sk-`, `sk-ant-`, etc.), so no shape check.
  ANTHROPIC_API_KEY: z.string().min(1).optional(),

  // --- Qualification ----------------------------------------------------
  // Optional. When unset, lib/pagespeed/index.ts skips scoring instead
  // of throwing — useful for local dev where you don't need real scores.
  PAGESPEED_API_KEY: z.string().min(1).optional(),

  // --- Cron auth + health-check gate -----------------------------------
  CRON_SECRET: z.string().min(16, 'CRON_SECRET should be 16+ chars'),

  // --- Lead notifications (all optional) --------------------------------
  // AWS SES credentials (preferred when set). Requires a verified domain
  // in SES. Account must be out of sandbox for production recipients, or
  // recipient emails must be individually verified.
  AWS_ACCESS_KEY_ID: z.string().min(1).optional(),
  AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  AWS_REGION: z.string().min(1).default('us-west-2'),
  SES_FROM_EMAIL: z.string().min(1).default('Service Ghost <scorecards@news.serviceghostmail.com>'),
  // Reply-To address for transactional emails (prospect replies land here).
  SES_REPLY_TO_EMAIL: z.string().email().default('hello@serviceghost.co'),
  // Resend fallback. When RESEND_API_KEY is unset and SES creds are also
  // missing, lead-form submissions still land in the leads table; the
  // email notification is skipped with a log line.
  RESEND_API_KEY: z.string().min(1).optional(),
  // Inbox that receives new-lead notifications.
  LEAD_NOTIFY_EMAIL: z.string().email().default('jason@coolestcompanyever.com'),
  // Sender identity for Resend fallback. Resend's shared onboarding domain
  // works without DNS setup; switch to a verified domain sender for deliverability.
  RESEND_FROM: z.string().min(1).default('Service Ghost <onboarding@resend.dev>'),

  // --- Analytics (optional) ---------------------------------------------
  // Client-visible PostHog project key. When unset, analytics no-ops.
  NEXT_PUBLIC_POSTHOG_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_POSTHOG_HOST: z.string().url().optional(),

  // --- Video / voice (optional) -----------------------------------------
  ELEVENLABS_API_KEY: z.string().min(1).optional(),

  // --- Scorecard 3.0 autoflow (OFF by default) --------------------------
  // Master switch. Anything other than the string "true" leaves the live
  // assessment form unchanged (lead + emails + GHL + PostHog only).
  SCORECARD_AUTOFLOW_ENABLED: z.enum(['true', 'false']).optional(),
  // DataForSEO Basic Auth. Read at job time; missing creds fail the job,
  // not the form. Never log these values.
  DATAFORSEO_LOGIN: z.string().min(1).optional(),
  DATAFORSEO_PASSWORD: z.string().min(1).optional(),
  // Per-lead spend cap in USD (string so empty env stays unset). Default $1.
  SCORECARD_COST_CAP_USD: z.string().optional(),
  // Serve the in-repo fixture at AUTOFLOW_FIXTURE_ID (local next start only).
  SCORECARD_AUTOFLOW_FIXTURE: z.enum(['true', 'false']).optional(),
  // Perplexity via DataForSEO. Default off; leave Not checked yet.
  SCORECARD_PERPLEXITY_ENABLED: z.enum(['true', 'false']).optional(),

  // --- Closing flow (OFF by default) ------------------------------------
  // Master switch. Only the string "true" turns on qualify, teaser lock,
  // CTA rewrite, and the HighLevel follow-up hook. Unset = live pages
  // stay byte-identical to the base branch.
  CLOSING_FLOW_ENABLED: z.enum(['true', 'false']).optional(),
  // Paywall / $97 unlock link. The link renders only when this AND
  // CLOSING_FLOW_ENABLED are both the string "true".
  SCORECARD_PAYWALL_ENABLED: z.enum(['true', 'false']).optional(),
  // Execute no-show / lost follow-up (email + setter task). Still requires
  // CLOSING_FLOW_ENABLED=true and VERCEL_ENV=production.
  CLOSING_FOLLOWUP_ENABLED: z.enum(['true', 'false']).optional(),
  CLOSING_WEBHOOK_SECRET: z.string().min(16).optional(),
  GHL_SETTER_USER_ID: z.string().min(1).optional(),
  GHL_QUALIFY_FIELD_KEYS: z.string().optional(),
  NEXT_PUBLIC_STRIPE_REPORT_LINK: z.string().url().optional(),
  NEXT_PUBLIC_STRIPE_CALL_LINK: z.string().url().optional(),

  // --- Vercel-provided (optional at build time) -------------------------
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

// Build-phase detection — accept either Next.js's auto-set NEXT_PHASE
// during `next build`, OR an explicit SKIP_ENV_VALIDATION=1 opt-out.
// Belt-and-suspenders: if Turbopack page-data workers don't inherit
// NEXT_PHASE, the opt-out keeps the build green. Set SKIP_ENV_VALIDATION=1
// in Vercel's project env (Production + Preview) if the auto-detect ever
// misses — runtime cold-start still revalidates strictly because the
// production serverless function does not set either of these.
// Vercel sets VERCEL=1 and CI=1 during `next build`. Page-data workers
 // sometimes omit NEXT_PHASE; treat Vercel CI builds as build-phase so a
 // fresh project without secrets can still compile. Runtime lambdas keep
 // VERCEL=1 but typically do not set CI=1, so strict validation still runs.
const isBuildPhase =
  process.env.NEXT_PHASE === 'phase-production-build' ||
  process.env.SKIP_ENV_VALIDATION === '1' ||
  (process.env.VERCEL === '1' && process.env.CI === '1')

function parseEnv(): z.infer<typeof Env> {
  // Treat empty strings as unset — zod's `.optional()` matches undefined,
  // but `process.env.X === ''` is common when a var is declared without
  // a value in .env files and would still fail `min(1)` checks.
  const source: Record<string, string | undefined> = {}
  for (const [k, v] of Object.entries(process.env)) {
    source[k] = v === '' ? undefined : v
  }

  // During `next build` "Collecting page data", server modules are
  // evaluated to extract route metadata — but the build container may
  // not have runtime secrets (e.g. Vercel Preview env where vars are
  // scoped to Production only, or any CI that only needs to compile).
  // Skip the strict required-fields check in this phase. Cold-start at
  // runtime (no NEXT_PHASE / no SKIP_ENV_VALIDATION) re-runs this code
  // with the strict schema and still fails loud if anything is missing.
  if (isBuildPhase) {
    const result = Env.partial().safeParse(source)
    if (!result.success) {
      // Even the relaxed parse failed — type errors, not presence ones.
      // Still throw because the code is wrong, not the env.
      const lines = result.error.issues.map(
        (i) => `  - ${i.path.join('.')}: ${i.message}`
      )
      throw new Error(
        `Invalid environment at build time (relaxed pass):\n${lines.join('\n')}`
      )
    }
    return result.data as z.infer<typeof Env>
  }

  const result = Env.safeParse(source)
  if (!result.success) {
    const lines = result.error.issues.map(
      (i) => `  - ${i.path.join('.')}: ${i.message}`
    )
    throw new Error(
      `Invalid environment variables:\n${lines.join('\n')}\n` +
      `See .env.example for the full list. Fix .env.local locally, or set the missing keys in your Vercel project.`
    )
  }
  return result.data
}

export const env = parseEnv()
