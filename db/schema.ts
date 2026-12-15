import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  integer,
  boolean,
  jsonb,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import type { FirstTouchAttribution } from '@/lib/analytics/first-touch'

export const scraperJobs = pgTable('scraper_jobs', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  apifyRunId: text('apify_run_id').unique(),
  actorId: text('actor_id'),
  niche: text('niche').notNull(),
  city: text('city').notNull(),
  status: text('status').notNull().default('pending'),
  resultsCount: integer('results_count'),
  error: text('error'),
  completedAt: timestamp('completed_at', { withTimezone: true }),
})

export const prospects = pgTable('prospects', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  scraperJobId: uuid('scraper_job_id').references(() => scraperJobs.id),
  placeId: text('place_id').unique(),
  name: text('name').notNull(),
  niche: text('niche').notNull(),
  city: text('city').notNull(),
  address: text('address'),
  phone: text('phone'),
  email: text('email'),
  websiteUrl: text('website_url'),
  rating: numeric('rating', { precision: 2, scale: 1 }),
  reviewCount: integer('review_count'),
  yearsOnMap: integer('years_on_map'),

  // qualification signals
  pagespeedMobile: integer('pagespeed_mobile'),
  pagespeedDesktop: integer('pagespeed_desktop'),
  sslValid: boolean('ssl_valid'),
  hasWebsite: boolean('has_website'),
  qualificationScore: integer('qualification_score'),
  qualificationTier: text('qualification_tier'),

  // enrichment hooks
  standoutReviewQuote: text('standout_review_quote'),
  uniqueAngle: text('unique_angle'),

  status: text('status').notNull().default('sourced'),
})

// Client-facing Job Leak Scorecard (7 Job Leak + 5 Local Dominance dimensions).
// Only created for gold/silver qualified prospects when generating a scorecard.
// Matches the APT scorecard structure from lib/apt/scorecard.ts.
export const prospectScorecards = pgTable('prospect_scorecards', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  prospectId: uuid('prospect_id')
    .notNull()
    .unique()
    .references(() => prospects.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),

  // Overall scorecard results
  overallScore: integer('overall_score'), // 0-100 (jobLeakTotal + localTotal)
  recommendedSku: text('recommended_sku'), // 'Job Capture Launch' | 'Website Launch' | etc.
  skuPrice: text('sku_price'), // '$4,997' | '$1,997' | etc.
  primaryLeak: text('primary_leak'), // Human-readable primary issue

  // Job Leak dimensions (7 checks, max 70 points)
  jlSpeedFirstImpression: integer('jl_speed_first_impression'), // 0-10
  jlSpeedEvidence: text('jl_speed_evidence'),
  jlPhoneTapToCall: integer('jl_phone_tap_to_call'), // 0-10
  jlPhoneEvidence: text('jl_phone_evidence'),
  jlBookingFormCapture: integer('jl_booking_form_capture'), // 0-10
  jlBookingEvidence: text('jl_booking_evidence'),
  jlAfterHoursMissed: integer('jl_after_hours_missed'), // 0-10
  jlAfterHoursEvidence: text('jl_after_hours_evidence'),
  jlOfferCta: integer('jl_offer_cta'), // 0-10
  jlOfferEvidence: text('jl_offer_evidence'),
  jlOnSiteTrust: integer('jl_on_site_trust'), // 0-10
  jlOnSiteTrustEvidence: text('jl_on_site_trust_evidence'),
  jlFollowUpTracking: integer('jl_follow_up_tracking'), // 0-10
  jlFollowUpEvidence: text('jl_follow_up_evidence'),

  // Local Dominance dimensions (5 checks, max 30 points)
  ldMapsGbp: integer('ld_maps_gbp'), // 0-6
  ldMapsEvidence: text('ld_maps_evidence'),
  ldLocalPackKeywords: integer('ld_local_pack_keywords'), // 0-6
  ldLocalPackEvidence: text('ld_local_pack_evidence'),
  ldNapConsistency: integer('ld_nap_consistency'), // 0-6
  ldNapEvidence: text('ld_nap_evidence'),
  ldServiceGeoPages: integer('ld_service_geo_pages'), // 0-6
  ldServiceGeoEvidence: text('ld_service_geo_evidence'),
  ldReviewVolumeVsMarket: integer('ld_review_volume_vs_market'), // 0-6
  ldReviewEvidence: text('ld_review_evidence'),

  // Story-only prospect-facing fields (Path A)
  // These are what the owner reads — not operator evidence
  fixOnCall: text('fix_on_call'), // "What we fix on the call"
  
  // Leak 1 (story)
  storyLeak1Title: text('story_leak_1_title'),
  storyLeak1Observation: text('story_leak_1_observation'),
  storyLeak1JobCost: text('story_leak_1_job_cost'),
  storyLeak1Door: text('story_leak_1_door'), // 'Site' | 'Ghost' | 'Both'
  
  // Leak 2 (story)
  storyLeak2Title: text('story_leak_2_title'),
  storyLeak2Observation: text('story_leak_2_observation'),
  storyLeak2JobCost: text('story_leak_2_job_cost'),
  storyLeak2Door: text('story_leak_2_door'),
  
  // Leak 3 (story)
  storyLeak3Title: text('story_leak_3_title'),
  storyLeak3Observation: text('story_leak_3_observation'),
  storyLeak3JobCost: text('story_leak_3_job_cost'),
  storyLeak3Door: text('story_leak_3_door'),

  // Where jobs leave — site-measured timer chips (Path A)
  // Each timer has name (e.g. "Website"), num (e.g. "14s"), hint (e.g. "to paint")
  // When all nine are non-null/non-empty → render chips from DB
  // When ANY is null/empty → hide entire timer row (never fall back to mock placeholders)
  timer1Name: text('timer_1_name'),
  timer1Num: text('timer_1_num'),
  timer1Hint: text('timer_1_hint'),
  timer2Name: text('timer_2_name'),
  timer2Num: text('timer_2_num'),
  timer2Hint: text('timer_2_hint'),
  timer3Name: text('timer_3_name'),
  timer3Num: text('timer_3_num'),
  timer3Hint: text('timer_3_hint'),

  // Scorecard lifecycle
  // 'not_started' | 'in_progress' | 'completed' | 'delivered'
  status: text('status').notNull().default('not_started'),
})

export const aiOutputs = pgTable('ai_outputs', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  prospectId: uuid('prospect_id')
    .notNull()
    .unique()
    .references(() => prospects.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  model: text('model').notNull(),
  diagnosis: text('diagnosis'),
  siteBrief: text('site_brief'),
  coldMessage: text('cold_message'),
  coldSubject: text('cold_subject'),
  followUp1: text('follow_up_1'),
  followUp2: text('follow_up_2'),
  userEdited: boolean('user_edited').default(false),
  userEdits: jsonb('user_edits'),
})

// Inbound marketing leads from the public site (scorecard, contact,
// redesign experiment). Worked from /dashboard/leads — this is the CRM.
export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  websiteUrl: text('website_url'),
  businessName: text('business_name'),
  businessType: text('business_type'),
  notes: text('notes'),
  // 'assessment' | 'scorecard' | 'contact' | 'waitlist' | 'capacity-claim' | 'redesign' (parked)
  // | 'roof-estimate' | 'roof-estimate-contractor' (Ideabrowser lab)
  source: text('source').notNull().default('redesign'),
  // new → contacted → won | lost, or spam (stored, never emailed or sent to GHL)
  status: text('status').notNull().default('new'),
  // First-touch UTMs / click ids. Staged migration 0004 — do not apply until Jason says yes.
  attribution: jsonb('attribution').$type<FirstTouchAttribution>(),
  // Set when the visitor clicks the double opt-in link. Migration 0006.
  emailConfirmedAt: timestamp('email_confirmed_at', { withTimezone: true }),
  // Current unused confirm-token id. Cleared when the link is used.
  emailOptInJti: text('email_opt_in_jti'),
  emailOptInDeliveryId: text('email_opt_in_delivery_id'),
  // "Scorecard is on the way" receipt, sent only after confirm if the teaser is not ready.
  emailReceiptSentAt: timestamp('email_receipt_sent_at', { withTimezone: true }),
})

// Per-IP and per-email caps for public lead forms. Migration form-rate-limits-and-spam-outbox.sql.
export const formRateLimits = pgTable('sg_form_rate_limits', {
  key: text('key').primaryKey(),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull(),
  attempts: integer('attempts').notNull(),
})


// Addresses we must not email again: unsubscribes, hard bounces, SES suppression hits.
export const emailSuppressions = pgTable('email_suppressions', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  email: text('email').notNull().unique(),
  // hard_bounce | unsubscribe | complaint | ses_suppression
  reason: text('reason').notNull(),
  detail: text('detail'),
})

// Scorecard 3.0 autoflow reports (one per assessment lead). Staged migration
// 0002_scorecard_v3_autoflow.sql is NOT applied until Jason says yes.
export const scorecardV3Reports = pgTable('scorecard_v3_reports', {
  id: uuid('id').primaryKey(),
  leadId: uuid('lead_id')
    .notNull()
    .unique()
    .references(() => leads.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  // queued | running | ready | failed
  status: text('status').notNull().default('queued'),
  // Automatic drain attempts. Default 0. Incremented on claim. Cap is 2.
  attempts: integer('attempts').notNull().default(0),
  startedAt: timestamp('started_at', { withTimezone: true }),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  error: text('error'),
  costUsd: numeric('cost_usd'),
  costLog: jsonb('cost_log'),
  payload: jsonb('payload'),
  html: text('html'),
  teaser: jsonb('teaser'),
  teaserEmailSentAt: timestamp('teaser_email_sent_at', { withTimezone: true }),
  unlockedAt: timestamp('unlocked_at', { withTimezone: true }),
  version: text('version').notNull().default('3.0'),
})

// ---------------------------------------------------------------------------
// Multi-tenant platform (Phase 1 of the ServiceGhost blueprint)
//
// Each customer gets a tenant record resolved by subdomain slug
// (bowen.serviceghost.dev → slug 'bowen'). The CRM owns commercial
// identity (crm_account_id); this app owns presentation + product state.
// ---------------------------------------------------------------------------

export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  name: text('name').notNull(),
  // Subdomain slug — unique, lowercase, generated by lib/tenants/slug.ts
  slug: text('slug').notNull().unique(),
  crmAccountId: text('crm_account_id').unique(),
  // lead → active → paused | churn_risk | archived
  status: text('status').notNull().default('lead'),
  primaryDomain: text('primary_domain'),
  // 'public' (anyone with the subdomain) | 'hidden' (404 outside dashboard)
  reportVisibility: text('report_visibility').notNull().default('public'),
  healthScore: integer('health_score'),
  lastSyncedAt: timestamp('last_synced_at', { withTimezone: true }),
})

// Database-driven landing pages — composable sections, no hardcoded
// per-customer pages. One draft/published page per tenant for now.
export const landingPages = pgTable('landing_pages', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id),
  version: integer('version').notNull().default(1),
  // draft | published
  status: text('status').notNull().default('published'),
  publishedAt: timestamp('published_at', { withTimezone: true }),
})

export const landingPageSections = pgTable('landing_page_sections', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  landingPageId: uuid('landing_page_id')
    .notNull()
    .references(() => landingPages.id),
  // hero | snapshot | recommendations | cta — renderer in app/t/[slug]
  kind: text('kind').notNull(),
  position: integer('position').notNull().default(0),
  // Section-shaped payload; renderer validates per kind and skips
  // anything malformed rather than crashing the page.
  content: jsonb('content').notNull(),
})

// Explainable account signals — the intelligence layer's write target.
// Generated by /api/signals/run (cron) and rendered on tenant pages
// and the internal dashboard.
export const accountSignals = pgTable('account_signals', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  detectedAt: timestamp('detected_at', { withTimezone: true }).defaultNow().notNull(),
  tenantId: uuid('tenant_id')
    .notNull()
    .references(() => tenants.id),
  // machine key, e.g. 'sync_stale', 'lead_stage_stalled'
  signalType: text('signal_type').notNull(),
  // performance | account_health | opportunity | risk
  signalCategory: text('signal_category').notNull(),
  // info | warning | critical
  severity: text('severity').notNull().default('info'),
  headline: text('headline').notNull(),
  explanation: text('explanation'),
  recommendedAction: text('recommended_action'),
  // open → resolved | dismissed
  status: text('status').notNull().default('open'),
  resolvedAt: timestamp('resolved_at', { withTimezone: true }),
})

// Raw inbound CRM webhook log — every delivery lands here before
// processing so failures are inspectable and replayable.
export const webhookDeliveries = pgTable('webhook_deliveries', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow().notNull(),
  source: text('source').notNull().default('crm'),
  eventType: text('event_type'),
  payload: jsonb('payload').notNull(),
  // processed | failed | ignored
  status: text('status').notNull().default('processed'),
  error: text('error'),
  tenantId: uuid('tenant_id').references(() => tenants.id),
})

export type ScraperJob = typeof scraperJobs.$inferSelect
export type NewScraperJob = typeof scraperJobs.$inferInsert
export type Prospect = typeof prospects.$inferSelect
export type NewProspect = typeof prospects.$inferInsert
export type ProspectScorecard = typeof prospectScorecards.$inferSelect
export type NewProspectScorecard = typeof prospectScorecards.$inferInsert
export type AiOutput = typeof aiOutputs.$inferSelect
export type NewAiOutput = typeof aiOutputs.$inferInsert
export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
export type EmailSuppression = typeof emailSuppressions.$inferSelect
export type ScorecardV3Report = typeof scorecardV3Reports.$inferSelect
export type NewScorecardV3Report = typeof scorecardV3Reports.$inferInsert
export type Tenant = typeof tenants.$inferSelect
export type NewTenant = typeof tenants.$inferInsert
export type LandingPage = typeof landingPages.$inferSelect
export type LandingPageSection = typeof landingPageSections.$inferSelect
export type AccountSignal = typeof accountSignals.$inferSelect
export type NewAccountSignal = typeof accountSignals.$inferInsert
export type WebhookDelivery = typeof webhookDeliveries.$inferSelect
