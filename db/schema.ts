import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  integer,
  boolean,
  jsonb,
  index,
  unique,
  uniqueIndex,
  check,
  bigint,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import type { TenantRole } from '@/lib/platform/errors'

// Every table declares .enableRLS() (no policies), matching production, where
// RLS is on for all public tables (migrations 0003 and 0004). The app connects
// as the table owner, which bypasses RLS; Supabase's anon/authenticated roles
// see nothing. Declaring it here also keeps drizzle-kit push from emitting
// DISABLE ROW LEVEL SECURITY.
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
}).enableRLS()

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
}).enableRLS()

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

  // Story-only prospect-facing fields (Path A). Added to production on
  // 2026-09-25 by Supabase migration story_only_leaks and seeded with live
  // copy; modelled here and in guarded migration 0004. Never drop them.
  fixOnCall: text('fix_on_call'), // "What we fix on the call"
  storyLeak1Title: text('story_leak_1_title'),
  storyLeak1Observation: text('story_leak_1_observation'),
  storyLeak1JobCost: text('story_leak_1_job_cost'),
  storyLeak1Door: text('story_leak_1_door'), // 'Site' | 'Ghost' | 'Both'
  storyLeak2Title: text('story_leak_2_title'),
  storyLeak2Observation: text('story_leak_2_observation'),
  storyLeak2JobCost: text('story_leak_2_job_cost'),
  storyLeak2Door: text('story_leak_2_door'),
  storyLeak3Title: text('story_leak_3_title'),
  storyLeak3Observation: text('story_leak_3_observation'),
  storyLeak3JobCost: text('story_leak_3_job_cost'),
  storyLeak3Door: text('story_leak_3_door'),

  // Scorecard lifecycle
  // 'not_started' | 'in_progress' | 'completed' | 'delivered'
  status: text('status').notNull().default('not_started'),
}).enableRLS()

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
}).enableRLS()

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
  // new → contacted → won | lost
  status: text('status').notNull().default('new'),
}).enableRLS()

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
}).enableRLS()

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
}).enableRLS()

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
}).enableRLS()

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
}).enableRLS()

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
}).enableRLS()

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
export type Tenant = typeof tenants.$inferSelect
export type NewTenant = typeof tenants.$inferInsert
export type LandingPage = typeof landingPages.$inferSelect
export type LandingPageSection = typeof landingPageSections.$inferSelect
export type AccountSignal = typeof accountSignals.$inferSelect
export type NewAccountSignal = typeof accountSignals.$inferInsert
export type WebhookDelivery = typeof webhookDeliveries.$inferSelect

// Private platform identity is separate from the legacy shared staff password.
// Every private-platform and assessment table has RLS enabled with no policies
// (migration 0003): Supabase's anon/authenticated roles can never read them.
// Better Auth adapter maps these exports explicitly; no public self-signup.
export const platformUsers = pgTable('platform_users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  twoFactorEnabled: boolean('two_factor_enabled').notNull().default(false),
}).enableRLS()

export const platformSessions = pgTable('platform_sessions', {
  id: text('id').primaryKey(),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => platformUsers.id, { onDelete: 'cascade' }),
}, (table) => [index('platform_sessions_user_idx').on(table.userId)]).enableRLS()

export const platformAccounts = pgTable('platform_accounts', {
  id: text('id').primaryKey(),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  userId: text('user_id').notNull().references(() => platformUsers.id, { onDelete: 'cascade' }),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('platform_accounts_user_idx').on(table.userId), unique('platform_accounts_provider_key').on(table.providerId, table.accountId)]).enableRLS()

export const platformVerifications = pgTable('platform_verifications', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('platform_verifications_identifier_idx').on(table.identifier)]).enableRLS()

export const platformTwoFactors = pgTable('platform_two_factors', {
  id: text('id').primaryKey(),
  secret: text('secret').notNull(),
  backupCodes: text('backup_codes').notNull(),
  userId: text('user_id').notNull().unique().references(() => platformUsers.id, { onDelete: 'cascade' }),
  verified: boolean('verified').notNull().default(true),
  failedVerificationCount: integer('failed_verification_count').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
}).enableRLS()

export const platformRateLimits = pgTable('platform_rate_limits', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  count: integer('count').notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
}).enableRLS()

// A configured authenticator is not session assurance. Grants expire and are
// destroyed when either the session or enrolled factor is removed/replaced.
export const platformMfaGrants = pgTable('platform_mfa_grants', {
  sessionId: text('session_id').primaryKey().references(() => platformSessions.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => platformUsers.id, { onDelete: 'cascade' }),
  factorId: text('factor_id').notNull().references(() => platformTwoFactors.id, { onDelete: 'cascade' }),
  verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, (table) => [index('platform_mfa_grants_user_idx').on(table.userId)]).enableRLS()

export const tenantMemberships = pgTable('tenant_memberships', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  userId: text('user_id').notNull().references(() => platformUsers.id),
  role: text('role').$type<TenantRole>().notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('tenant_memberships_tenant_user_key').on(table.tenantId, table.userId),
  index('tenant_memberships_user_idx').on(table.userId),
  check('tenant_memberships_role_check', sql`${table.role} in ('owner', 'member', 'sg_operator')`),
]).enableRLS()

export type PlatformUser = typeof platformUsers.$inferSelect
export type TenantMembership = typeof tenantMemberships.$inferSelect

// ---------------------------------------------------------------------------
// Business Leak Scorecard → free Growth Assessment funnel (1ae2369).
// Public intake writes a lead plus a case; a cron-driven worker collects
// public website evidence, and an outbox sends transactional email. Plans are
// written and released by an MFA-verified operator (platform_users).
// ---------------------------------------------------------------------------

export const assessmentCases = pgTable('assessment_cases', {
  id: uuid('id').primaryKey().defaultRandom(),
  requestKey: uuid('request_key').notNull().unique(),
  leadId: uuid('lead_id').notNull().references(() => leads.id),
  email: text('email').notNull(),
  name: text('name').notNull(),
  businessName: text('business_name'),
  websiteUrl: text('website_url').notNull(),
  resultTokenHash: text('result_token_hash').notNull().unique(),
  previewTokenHash: text('preview_token_hash').unique(),
  consentTokenHash: text('consent_token_hash').notNull().unique(),
  unsubscribeTokenHash: text('unsubscribe_token_hash').notNull().unique(),
  tokenExpiresAt: timestamp('token_expires_at', { withTimezone: true }).notNull(),
  status: text('status').notNull().default('queued'),
  stage: text('stage').notNull().default('requested'),
  reminderRequested: boolean('reminder_requested').notNull().default(false),
  reminderConfirmedAt: timestamp('reminder_confirmed_at', { withTimezone: true }),
  reminderStoppedAt: timestamp('reminder_stopped_at', { withTimezone: true }),
  consentVersion: text('consent_version').notNull().default('assessment-reminders-v1'),
  /**
   * Where the owner says the business is: 'US', 'CA' or 'other' (C10). Only
   * 'US' may receive commercial mail (the teaser's booking CTA, reminders);
   * null on cases created before the question existed.
   */
  country: text('country'),
  suppressedAt: timestamp('suppressed_at', { withTimezone: true }),
  suppressionReason: text('suppression_reason'),
  bookedAt: timestamp('booked_at', { withTimezone: true }),
  attendedAt: timestamp('attended_at', { withTimezone: true }),
  proposalAt: timestamp('proposal_at', { withTimezone: true }),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  retainedAt: timestamp('retained_at', { withTimezone: true }),
  repliedAt: timestamp('replied_at', { withTimezone: true }),
  teaserAcceptedAt: timestamp('teaser_accepted_at', { withTimezone: true }),
  ghlContactId: text('ghl_contact_id'),
  ghlLocationId: text('ghl_location_id'),
  appointmentId: text('appointment_id'),
  publicResult: jsonb('public_result'),
  evidence: jsonb('evidence'),
  flags: jsonb('flags').$type<string[]>().notNull().default([]),
  questionnaire: jsonb('questionnaire').$type<Record<string, string>>(),
  attribution: jsonb('attribution').$type<Record<string, string>>(),
  costCents: integer('cost_cents').notNull().default(0),
  cashCollectedCents: integer('cash_collected_cents').notNull().default(0),
  fulfillmentCostCents: integer('fulfillment_cost_cents').notNull().default(0),
  acquisitionCostCents: integer('acquisition_cost_cents').notNull().default(0),
  operatorMinutes: integer('operator_minutes').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('assessment_cases_email_date_idx').on(t.email, t.createdAt),
  index('assessment_cases_stage_idx').on(t.stage, t.createdAt),
  index('assessment_cases_ghl_idx').on(t.ghlLocationId, t.ghlContactId),
  check('assessment_cases_status_check', sql`${t.status} in ('queued','collecting','ready','review','failed')`),
  check('assessment_cases_stage_check', sql`${t.stage} in ('requested','teaser_ready','booked','attended','qualified','assessment_complete','plan_released','proposal','won','delivered','retained','lost','not_fit')`),
  check('assessment_cases_cost_check', sql`${t.costCents} >= 0 and ${t.operatorMinutes} >= 0 and ${t.cashCollectedCents} >= 0 and ${t.fulfillmentCostCents} >= 0 and ${t.acquisitionCostCents} >= 0`),
  check('assessment_cases_consent_check', sql`${t.reminderConfirmedAt} is null or ${t.reminderRequested} = true`),
  check('assessment_cases_country_check', sql`${t.country} is null or ${t.country} in ('US','CA','other')`),
]).enableRLS()

export const assessmentJobs = pgTable('assessment_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id').notNull().references(() => assessmentCases.id),
  kind: text('kind').notNull().default('collect'),
  state: text('state').notNull().default('queued'),
  attempts: integer('attempts').notNull().default(0),
  availableAt: timestamp('available_at', { withTimezone: true }).notNull().defaultNow(),
  leaseToken: uuid('lease_token'),
  leaseExpiresAt: timestamp('lease_expires_at', { withTimezone: true }),
  errorCode: text('error_code'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
}, (t) => [
  unique('assessment_jobs_case_kind_key').on(t.caseId, t.kind),
  index('assessment_jobs_claim_idx').on(t.state, t.availableAt),
  check('assessment_jobs_kind_check', sql`${t.kind} in ('collect','crm')`),
  check('assessment_jobs_state_check', sql`${t.state} in ('queued','running','succeeded','failed','uncertain')`),
  check('assessment_jobs_attempts_check', sql`${t.attempts} between 0 and 3`),
  check('assessment_jobs_lease_check', sql`(${t.state} = 'running' and ${t.leaseToken} is not null and ${t.leaseExpiresAt} is not null) or (${t.state} <> 'running' and ${t.leaseToken} is null and ${t.leaseExpiresAt} is null)`),
]).enableRLS()

export const assessmentOutbox = pgTable('assessment_outbox', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id').notNull().references(() => assessmentCases.id),
  kind: text('kind').notNull(),
  state: text('state').notNull().default('queued'),
  attempts: integer('attempts').notNull().default(0),
  availableAt: timestamp('available_at', { withTimezone: true }).notNull().defaultNow(),
  leaseToken: uuid('lease_token'),
  leaseExpiresAt: timestamp('lease_expires_at', { withTimezone: true }),
  providerMessageId: text('provider_message_id').unique(),
  attemptedAt: timestamp('attempted_at', { withTimezone: true }),
  errorCode: text('error_code'),
  planVersion: integer('plan_version'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  acceptedAt: timestamp('accepted_at', { withTimezone: true }),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
}, (t) => [
  // One intent per case and kind, except plans: every released plan version
  // gets its own email intent (B4). ON CONFLICT targets in
  // lib/assessment/repository.ts (OUTBOX_*_CONFLICT) match these predicates.
  uniqueIndex('assessment_outbox_intent_key').on(t.caseId, t.kind).where(sql`${t.kind} <> 'plan'`),
  uniqueIndex('assessment_outbox_plan_version_key').on(t.caseId, t.planVersion).where(sql`${t.kind} = 'plan'`),
  index('assessment_outbox_claim_idx').on(t.state, t.availableAt),
  check('assessment_outbox_plan_version_check', sql`(${t.kind} = 'plan') = (${t.planVersion} is not null)`),
  check('assessment_outbox_kind_check', sql`${t.kind} in ('teaser','consent','reminder_2','reminder_5','plan')`),
  check('assessment_outbox_state_check', sql`${t.state} in ('queued','sending','accepted','delivered','failed','uncertain','cancelled')`),
  check('assessment_outbox_attempts_check', sql`${t.attempts} between 0 and 3`),
  check('assessment_outbox_lease_check', sql`(${t.state} = 'sending' and ${t.leaseToken} is not null and ${t.leaseExpiresAt} is not null) or (${t.state} <> 'sending' and ${t.leaseToken} is null and ${t.leaseExpiresAt} is null)`),
]).enableRLS()

export const assessmentEvents = pgTable('assessment_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id').references(() => assessmentCases.id),
  provider: text('provider').notNull(),
  providerEventId: text('provider_event_id').notNull(),
  type: text('type').notNull(),
  status: text('status').notNull().default('processed'),
  actorId: text('actor_id'),
  details: jsonb('details').$type<Record<string, unknown>>().notNull().default({}),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique('assessment_events_provider_key').on(t.provider, t.providerEventId),
  index('assessment_events_case_idx').on(t.caseId, t.receivedAt),
  check('assessment_events_status_check', sql`${t.status} in ('processed','review','ignored')`),
]).enableRLS()

export const assessmentPlans = pgTable('assessment_plans', {
  id: uuid('id').primaryKey().defaultRandom(),
  caseId: uuid('case_id').notNull().references(() => assessmentCases.id),
  version: integer('version').notNull(),
  content: jsonb('content').notNull(),
  createdBy: text('created_by').notNull().references(() => platformUsers.id),
  reviewedBy: text('reviewed_by').references(() => platformUsers.id),
  releasedAt: timestamp('released_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique('assessment_plans_case_version_key').on(t.caseId, t.version),
  check('assessment_plans_version_check', sql`${t.version} > 0`),
  check('assessment_plans_release_check', sql`${t.releasedAt} is null or ${t.reviewedBy} is not null`),
]).enableRLS()

export type AssessmentCase = typeof assessmentCases.$inferSelect
export type AssessmentOutbox = typeof assessmentOutbox.$inferSelect

// ---------------------------------------------------------------------------
// Email send log and brand-wide suppression list (docs/email/SES-RULES.md F7,
// U6-U8). lib/email/guard.ts reserves a row before every guarded send and
// records the SES MessageId; the SES event consumer writes hard bounces and
// complaints, and unsubscribe links write unsubscribes, to email_suppressions.
// Addresses are never stored: only keyed HMAC-SHA256 hashes (lib/email/hash.ts, SG_EMAIL_HASH_SECRET).
// ---------------------------------------------------------------------------

export const emailSends = pgTable('email_sends', {
  id: uuid('id').primaryKey().defaultRandom(),
  campaignId: text('campaign_id').notNull(),
  stream: text('stream').notNull(),
  messageKind: text('message_kind').notNull(),
  /** Lead, case, outbox, user or prospect id the send is about. */
  objectId: text('object_id').notNull(),
  recipientHash: text('recipient_hash').notNull(),
  domainHash: text('domain_hash').notNull(),
  status: text('status').notNull().default('reserved'),
  messageId: text('message_id').unique(),
  error: text('error'),
  sentAt: timestamp('sent_at', { withTimezone: true }).notNull().defaultNow(),
  acceptedAt: timestamp('accepted_at', { withTimezone: true }),
  lastEvent: text('last_event'),
  lastEventAt: timestamp('last_event_at', { withTimezone: true }),
}, (t) => [
  index('email_sends_sent_at_idx').on(t.sentAt),
  index('email_sends_recipient_idx').on(t.recipientHash, t.sentAt),
  index('email_sends_domain_idx').on(t.domainHash, t.sentAt),
  index('email_sends_object_idx').on(t.campaignId, t.objectId, t.sentAt),
  check('email_sends_stream_check', sql`${t.stream} in ('tx','news','internal')`),
  check('email_sends_status_check', sql`${t.status} in ('reserved','accepted','failed','uncertain')`),
  check('email_sends_accepted_check', sql`${t.status} <> 'accepted' or ${t.messageId} is not null`),
]).enableRLS()

export const emailSuppressions = pgTable('email_suppressions', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipientHash: text('recipient_hash').notNull(),
  reason: text('reason').notNull(),
  source: text('source').notNull(),
  campaignId: text('campaign_id'),
  messageId: text('message_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique('email_suppressions_recipient_reason_key').on(t.recipientHash, t.reason),
  check('email_suppressions_reason_check', sql`${t.reason} in ('bounce','complaint','unsubscribe','operator')`),
  check('email_suppressions_source_check', sql`${t.source} in ('ses_event','unsubscribe_link','operator')`),
]).enableRLS()

export type EmailSend = typeof emailSends.$inferSelect
export type EmailSuppression = typeof emailSuppressions.$inferSelect

// ---------------------------------------------------------------------------
// Marketing opt-outs and public-form intake limits (migration 0006,
// docs/email/SES-RULES.md U2, U5, P6, P7, P19 and R1).
// ---------------------------------------------------------------------------

/**
 * A recipient who stopped reminders and other marketing (news stream) only.
 * Unlike email_suppressions it never blocks mail the person asked for: the
 * scorecard, the reviewed plan, a sign-in link (R1). "Stop all", hard bounces
 * and complaints stay in email_suppressions and block everything. Keyed by
 * recipient hash (lib/email/hash.ts); no address is stored.
 */
export const emailMarketingOptOuts = pgTable('email_marketing_opt_outs', {
  id: uuid('id').primaryKey().defaultRandom(),
  recipientHash: text('recipient_hash').notNull(),
  /** 'one_click' (RFC 8058 POST), 'unsubscribe_link' (the preference page) or 'operator'. */
  source: text('source').notNull(),
  campaignId: text('campaign_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  unique('email_marketing_opt_outs_recipient_key').on(t.recipientHash),
  check('email_marketing_opt_outs_source_check', sql`${t.source} in ('one_click','unsubscribe_link','operator')`),
]).enableRLS()

/**
 * One row per accepted public-form submission that can trigger email
 * (lib/intake/limits.ts): the per-IP daily cap, the per-recipient 24-hour
 * dedupe and the per-registrable-domain daily cap. Only keyed hashes are
 * stored, never an address or an IP, and rows older than two days are pruned.
 */
export const intakeAttempts = pgTable('intake_attempts', {
  id: uuid('id').primaryKey().defaultRandom(),
  /**
   * 'legacy_form' (main's /assessment and hero forms), 'assessment' (the
   * durable intake), or one of the other public lead forms that alert staff.
   */
  surface: text('surface').notNull(),
  /**
   * 'accepted', 'duplicate' (same recipient on the same surface within 24
   * hours) or 'refused_no_mx' (the domain cannot receive mail; still counts
   * toward the per-IP cap).
   */
  outcome: text('outcome').notNull(),
  /** null when the client IP did not come from a trusted platform header. */
  ipHash: text('ip_hash'),
  recipientHash: text('recipient_hash').notNull(),
  /** Hash of the recipient's registrable domain (example.co.uk for a@mail.example.co.uk). */
  recipientDomainHash: text('recipient_domain_hash').notNull(),
  /**
   * P4 consent evidence on the legacy form: the lead this submission created
   * and the version of the request wording the person saw. Rows with an
   * object id are kept with the lead; the others are pruned after two days.
   */
  objectId: text('object_id'),
  wordingVersion: text('wording_version'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('intake_attempts_created_idx').on(t.createdAt),
  index('intake_attempts_ip_idx').on(t.ipHash, t.createdAt),
  index('intake_attempts_recipient_idx').on(t.recipientHash, t.createdAt),
  index('intake_attempts_domain_idx').on(t.recipientDomainHash, t.createdAt),
  index('intake_attempts_object_idx').on(t.objectId),
  check('intake_attempts_surface_check', sql`${t.surface} in ('legacy_form','assessment','contact','waitlist','redesign','roof_estimate')`),
  check('intake_attempts_outcome_check', sql`${t.outcome} in ('accepted','duplicate','refused_no_mx')`),
]).enableRLS()

export type EmailMarketingOptOut = typeof emailMarketingOptOuts.$inferSelect
export type IntakeAttempt = typeof intakeAttempts.$inferSelect
