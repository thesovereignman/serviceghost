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
  foreignKey,
  check,
  bigint,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'
import type { DecisionBrief, DecisionReview, DecisionStatus, TenantRole } from '@/lib/platform/decisions'
import type { BusinessFoundation } from '@/lib/platform/business-foundation'
import type { OpportunitySnapshot } from '@/lib/platform/opportunity-snapshot'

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
  // | 'namecrawl-audit'
  source: text('source').notNull().default('redesign'),
  // new → contacted → won | lost
  status: text('status').notNull().default('new'),
})

// Job Leak Scorecard pipeline — one run per inbound assessment lead.
export const scorecardRuns = pgTable('scorecard_runs', {
  id: uuid('id').primaryKey().default(sql`gen_random_uuid()`),
  leadId: uuid('lead_id')
    .notNull()
    .references(() => leads.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  // queued → collecting → drafted → sent | held | failed
  status: text('status').notNull().default('queued'),
  evidence: jsonb('evidence'),
  scores: jsonb('scores'),
  leaks: jsonb('leaks'),
  recommendedSku: text('recommended_sku'),
  teaserHtml: text('teaser_html'),
  pitchMd: text('pitch_md'),
  playbookMd: text('playbook_md'),
  qualityFlags: jsonb('quality_flags'),
  error: text('error'),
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
export type AiOutput = typeof aiOutputs.$inferSelect
export type NewAiOutput = typeof aiOutputs.$inferInsert
export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
export type ScorecardRun = typeof scorecardRuns.$inferSelect
export type NewScorecardRun = typeof scorecardRuns.$inferInsert
export type Tenant = typeof tenants.$inferSelect
export type NewTenant = typeof tenants.$inferInsert
export type LandingPage = typeof landingPages.$inferSelect
export type LandingPageSection = typeof landingPageSections.$inferSelect
export type AccountSignal = typeof accountSignals.$inferSelect
export type NewAccountSignal = typeof accountSignals.$inferInsert
export type WebhookDelivery = typeof webhookDeliveries.$inferSelect

// Private platform identity is separate from the legacy shared staff password.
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
})

export const platformSessions = pgTable('platform_sessions', {
  id: text('id').primaryKey(),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  userId: text('user_id').notNull().references(() => platformUsers.id, { onDelete: 'cascade' }),
}, (table) => [index('platform_sessions_user_idx').on(table.userId)])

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
}, (table) => [index('platform_accounts_user_idx').on(table.userId), unique('platform_accounts_provider_key').on(table.providerId, table.accountId)])

export const platformVerifications = pgTable('platform_verifications', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index('platform_verifications_identifier_idx').on(table.identifier)])

export const platformTwoFactors = pgTable('platform_two_factors', {
  id: text('id').primaryKey(),
  secret: text('secret').notNull(),
  backupCodes: text('backup_codes').notNull(),
  userId: text('user_id').notNull().unique().references(() => platformUsers.id, { onDelete: 'cascade' }),
  verified: boolean('verified').notNull().default(true),
  failedVerificationCount: integer('failed_verification_count').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
})

export const platformRateLimits = pgTable('platform_rate_limits', {
  id: text('id').primaryKey(),
  key: text('key').notNull().unique(),
  count: integer('count').notNull(),
  lastRequest: bigint('last_request', { mode: 'number' }).notNull(),
})

// A configured authenticator is not session assurance. Grants expire and are
// destroyed when either the session or enrolled factor is removed/replaced.
export const platformMfaGrants = pgTable('platform_mfa_grants', {
  sessionId: text('session_id').primaryKey().references(() => platformSessions.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => platformUsers.id, { onDelete: 'cascade' }),
  factorId: text('factor_id').notNull().references(() => platformTwoFactors.id, { onDelete: 'cascade' }),
  verifiedAt: timestamp('verified_at', { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
}, (table) => [index('platform_mfa_grants_user_idx').on(table.userId)])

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
])

export const commercialDecisions = pgTable('commercial_decisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  version: integer('version').notNull().default(1),
  status: text('status').$type<DecisionStatus>().notNull().default('draft'),
  createdBy: text('created_by').notNull().references(() => platformUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('commercial_decisions_tenant_id_key').on(table.tenantId, table.id),
  index('commercial_decisions_tenant_status_idx').on(table.tenantId, table.status),
  check('commercial_decisions_version_check', sql`${table.version} > 0`),
  check('commercial_decisions_status_check', sql`${table.status} in ('draft', 'in_review', 'approved', 'running', 'reviewed', 'rejected', 'cancelled')`),
])

// Append-only through the repository: editing always inserts a new version.
export const decisionRevisions = pgTable('decision_revisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  decisionId: uuid('decision_id').notNull(),
  version: integer('version').notNull(),
  brief: jsonb('brief').$type<DecisionBrief>().notNull(),
  foundationVersion: integer('foundation_version'),
  // The stored retrieval this revision's generated evidence row was derived from.
  evidenceSnapshotId: uuid('evidence_snapshot_id'),
  contentHash: text('content_hash').notNull(),
  createdBy: text('created_by').notNull().references(() => platformUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('decision_revisions_tenant_decision_version_key').on(table.tenantId, table.decisionId, table.version),
  foreignKey({ columns: [table.tenantId, table.foundationVersion], foreignColumns: [foundationConfirmations.tenantId, foundationConfirmations.version], name: 'decision_revisions_confirmed_context_fk' }),
  foreignKey({ columns: [table.tenantId, table.evidenceSnapshotId], foreignColumns: [opportunitySnapshots.tenantId, opportunitySnapshots.id], name: 'decision_revisions_evidence_snapshot_fk' }),
  foreignKey({ columns: [table.tenantId, table.decisionId], foreignColumns: [commercialDecisions.tenantId, commercialDecisions.id], name: 'decision_revisions_scoped_decision_fk' }),
  check('decision_revisions_version_check', sql`${table.version} > 0`),
])

export const decisionEvents = pgTable('decision_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  decisionId: uuid('decision_id').notNull(),
  version: integer('version').notNull(),
  actorId: text('actor_id').notNull().references(() => platformUsers.id),
  kind: text('kind').notNull(),
  contentHash: text('content_hash').notNull(),
  note: text('note'),
  review: jsonb('review').$type<DecisionReview>(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  foreignKey({ columns: [table.tenantId, table.decisionId, table.version], foreignColumns: [decisionRevisions.tenantId, decisionRevisions.decisionId, decisionRevisions.version], name: 'decision_events_scoped_revision_fk' }),
  index('decision_events_tenant_decision_idx').on(table.tenantId, table.decisionId, table.createdAt),
])

// Immutable context revisions; confirmations apply to exactly one fingerprint.
export const businessFoundations = pgTable('business_foundations', {
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  version: integer('version').notNull(),
  content: jsonb('content').$type<BusinessFoundation>().notNull(),
  contentHash: text('content_hash').notNull(),
  createdBy: text('created_by').notNull().references(() => platformUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('business_foundations_tenant_version_key').on(table.tenantId, table.version),
  check('business_foundations_version_check', sql`${table.version} > 0`),
])

export const foundationConfirmations = pgTable('foundation_confirmations', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  version: integer('version').notNull(),
  contentHash: text('content_hash').notNull(),
  confirmedBy: text('confirmed_by').notNull().references(() => platformUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('foundation_confirmations_tenant_version_key').on(table.tenantId, table.version),
  foreignKey({ columns: [table.tenantId, table.version], foreignColumns: [businessFoundations.tenantId, businessFoundations.version], name: 'foundation_confirmations_scoped_version_fk' }),
])

export const customerConnections = pgTable('customer_connections', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull().references(() => tenants.id),
  provider: text('provider').notNull().default('ghl'),
  locationId: text('location_id').notNull(),
  version: integer('version').notNull().default(1),
  state: text('state').$type<'authorized' | 'revoked'>().notNull(),
  encryptedToken: text('encrypted_token'),
  authorizedBy: text('authorized_by').notNull().references(() => platformUsers.id),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('customer_connections_tenant_provider_key').on(table.tenantId, table.provider),
  unique('customer_connections_tenant_id_key').on(table.tenantId, table.id),
  check('customer_connections_provider_check', sql`${table.provider} = 'ghl'`),
  check('customer_connections_version_check', sql`${table.version} > 0`),
  check('customer_connections_state_check', sql`(${table.state} = 'authorized' and ${table.encryptedToken} is not null) or (${table.state} = 'revoked' and ${table.encryptedToken} is null)`),
])

export const connectionEvents = pgTable('connection_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  connectionId: uuid('connection_id').notNull(),
  version: integer('version').notNull(),
  kind: text('kind').$type<'authorized' | 'revoked'>().notNull(),
  actorId: text('actor_id').notNull().references(() => platformUsers.id),
  locationId: text('location_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  unique('connection_events_connection_version_key').on(table.connectionId, table.version),
  foreignKey({ columns: [table.tenantId, table.connectionId], foreignColumns: [customerConnections.tenantId, customerConnections.id], name: 'connection_events_scoped_connection_fk' }),
  check('connection_events_kind_check', sql`${table.kind} in ('authorized', 'revoked')`),
])

export const opportunitySyncJobs = pgTable('opportunity_sync_jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  connectionId: uuid('connection_id').notNull(),
  connectionVersion: integer('connection_version').notNull(),
  requestKey: uuid('request_key').notNull(),
  requestedBy: text('requested_by').notNull().references(() => platformUsers.id),
  state: text('state').$type<'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'>().notNull().default('queued'),
  attempts: integer('attempts').notNull().default(0),
  availableAt: timestamp('available_at', { withTimezone: true }).notNull().defaultNow(),
  leaseToken: uuid('lease_token'),
  leaseExpiresAt: timestamp('lease_expires_at', { withTimezone: true }),
  errorCode: text('error_code'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
}, (table) => [
  unique('opportunity_sync_jobs_request_key').on(table.tenantId, table.requestKey),
  unique('opportunity_sync_jobs_tenant_id_key').on(table.tenantId, table.id),
  index('opportunity_sync_jobs_poll_idx').on(table.state, table.availableAt),
  foreignKey({ columns: [table.tenantId, table.connectionId], foreignColumns: [customerConnections.tenantId, customerConnections.id], name: 'opportunity_sync_jobs_scoped_connection_fk' }),
  check('opportunity_sync_jobs_state_check', sql`${table.state} in ('queued', 'running', 'succeeded', 'failed', 'cancelled')`),
  check('opportunity_sync_jobs_attempts_check', sql`${table.attempts} >= 0 and ${table.attempts} <= 3`),
  check('opportunity_sync_jobs_version_check', sql`${table.connectionVersion} > 0`),
  check('opportunity_sync_jobs_lease_check', sql`(${table.state} = 'running' and ${table.leaseToken} is not null and ${table.leaseExpiresAt} is not null) or (${table.state} <> 'running' and ${table.leaseToken} is null and ${table.leaseExpiresAt} is null)`),
])

export const opportunitySnapshots = pgTable('opportunity_snapshots', {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: uuid('tenant_id').notNull(),
  jobId: uuid('job_id').notNull().unique(),
  connectionVersion: integer('connection_version').notNull(),
  snapshot: jsonb('snapshot').$type<OpportunitySnapshot>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  // Lets a decision revision cite a retrieval with a tenant-scoped foreign key.
  unique('opportunity_snapshots_tenant_id_key').on(table.tenantId, table.id),
  foreignKey({ columns: [table.tenantId, table.jobId], foreignColumns: [opportunitySyncJobs.tenantId, opportunitySyncJobs.id], name: 'opportunity_snapshots_scoped_job_fk' }),
  index('opportunity_snapshots_tenant_created_idx').on(table.tenantId, table.createdAt),
])

// The sales assessment funnel is additive: historical leads and scorecards remain intact.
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
])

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
])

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
  unique('assessment_outbox_intent_key').on(t.caseId, t.kind),
  index('assessment_outbox_claim_idx').on(t.state, t.availableAt),
  check('assessment_outbox_kind_check', sql`${t.kind} in ('teaser','consent','reminder_2','reminder_5','plan')`),
  check('assessment_outbox_state_check', sql`${t.state} in ('queued','sending','accepted','delivered','failed','uncertain','cancelled')`),
  check('assessment_outbox_attempts_check', sql`${t.attempts} between 0 and 3`),
  check('assessment_outbox_lease_check', sql`(${t.state} = 'sending' and ${t.leaseToken} is not null and ${t.leaseExpiresAt} is not null) or (${t.state} <> 'sending' and ${t.leaseToken} is null and ${t.leaseExpiresAt} is null)`),
])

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
])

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
])

export type AssessmentCase = typeof assessmentCases.$inferSelect
export type AssessmentOutbox = typeof assessmentOutbox.$inferSelect
