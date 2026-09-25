import 'server-only'
import { randomUUID } from 'node:crypto'
import { and, desc, eq, inArray, isNotNull, or, sql } from 'drizzle-orm'
import { z, ZodError } from 'zod'
import { assessmentCases, assessmentEvents, assessmentJobs, assessmentOutbox, assessmentPlans, emailSends, leads, type Lead } from '@/db/schema'
import { platformDb } from '@/lib/platform/database'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { OFFER } from '@/lib/commerce/offer'
import { recipientHash } from '@/lib/email/hash'
import { insertMarketingOptOut, insertSuppression } from '@/lib/email/store'
import { checkIntakeEmail, INTAKE_EMAIL_MESSAGES, intakeEmailProblem, type IntakeEmailDeps } from '@/lib/intake/address'
import { IntakeLimitError, linkIntakeEvidence, reserveIntakeSlot } from '@/lib/intake/limits'
import { assessmentLinks, assessmentToken, tokenHash, withAssessmentOperator } from './access'
import { ELIGIBILITY_UNKNOWN_LIMITATION } from './evidence'
import { scoreAssessment } from './rubric'
import type { AssessmentEvidence, WebsiteAssessment } from './types'

type Transaction = Parameters<Parameters<ReturnType<typeof platformDb>['transaction']>[0]>[0]
const time = sql`now()`

/**
 * Outbox intent keys (B4). Every kind except 'plan' has one intent per case;
 * each released plan version gets its own intent, so a revised plan is emailed.
 * These targets match the partial unique indexes in migration 0002.
 */
export const OUTBOX_INTENT_CONFLICT = { target: [assessmentOutbox.caseId, assessmentOutbox.kind], where: sql`kind <> 'plan'` }
export const OUTBOX_PLAN_CONFLICT = { target: [assessmentOutbox.caseId, assessmentOutbox.planVersion], where: sql`kind = 'plan'` }
const stages = ['requested', 'teaser_ready', 'booked', 'attended', 'qualified', 'assessment_complete', 'plan_released', 'proposal', 'won', 'delivered', 'retained', 'lost', 'not_fit'] as const

/** C10: the answers to "Where is your business based?". */
export const ASSESSMENT_COUNTRIES = ['US', 'CA', 'other'] as const

export const assessmentIntakeSchema = z.object({
  requestKey: z.string().uuid(),
  website: z.string().trim().min(3).max(300).transform((value, context) => {
    let url: URL
    try { url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`) } catch {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a public business website' }); return z.NEVER
    }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port ||
      !/^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i.test(url.hostname) || url.hostname.includes('..')) {
      context.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a public business website' }); return z.NEVER
    }
    return `${url.protocol}//${url.hostname.toLowerCase()}`
  }),
  name: z.string().trim().min(1).max(120),
  // P7 at collection: syntax, role addresses, disposable domains (the MX
  // lookup runs in createAssessment, which can wait on DNS).
  email: z.string().trim().max(200).transform((value) => value.toLowerCase()).superRefine((value, context) => {
    const problem = intakeEmailProblem(value)
    if (problem) context.addIssue({ code: z.ZodIssueCode.custom, message: INTAKE_EMAIL_MESSAGES[problem] })
  }),
  businessName: z.string().trim().max(200).optional(),
  /**
   * C10: where the business is. Only 'US' may receive commercial mail (the
   * teaser's booking CTA and the reminders); 'CA' and 'other' get the
   * scorecard alone.
   */
  country: z.enum(ASSESSMENT_COUNTRIES, { errorMap: () => ({ message: 'Choose where your business is based.' }) }),
  reminderConsent: z.boolean().default(false),
  attribution: z.record(z.string().max(500)).optional(),
})

export interface CreateAssessmentOptions extends IntakeEmailDeps {
  /** The keyed client-IP hash (lib/intake/client-ip.ts); null or absent skips the per-IP cap. */
  ipHash?: string | null
  /** P4: which form the request came from (for example 'durable:hero'). */
  form?: string
}

/**
 * P4: the version of the request wording the durable form shows ("By
 * requesting the scorecard, you ask Service Ghost to email your results and
 * assessment logistics."). Recorded with every request; bump it whenever the
 * form's promise about email changes.
 */
export const SCORECARD_REQUEST_WORDING_VERSION = 'scorecard-request-v1'

/**
 * The durable intake. Besides its own budgets (100 a day, five per website
 * domain, three per recipient, one per recipient and website), it applies
 * the shared intake limits (lib/intake/limits.ts: per IP, per registrable
 * recipient domain) and the P7 address checks. A recipient domain without MX
 * is refused; a failed MX lookup keeps the request but marks the case
 * 'email_unverified', so collection puts it in review instead of sending the
 * teaser automatically.
 */
export async function createAssessment(input: unknown, options: CreateAssessmentOptions = {}) {
  const data = assessmentIntakeSchema.parse(input)
  const address = await checkIntakeEmail(data.email, options)
  if (!address.ok) throw new ZodError([{ code: z.ZodIssueCode.custom, path: ['email'], message: address.message }])
  const domain = new URL(data.website).hostname.replace(/^www\./, '')
  const id = randomUUID()
  const resultTokenHash = tokenHash(assessmentToken(id, 'result'))!
  const previewTokenHash = tokenHash(assessmentToken(id, 'preview'))!
  const consentTokenHash = tokenHash(assessmentToken(id, 'consent'))!
  const unsubscribeTokenHash = tokenHash(assessmentToken(id, 'unsubscribe'))!
  const { row, lead } = await platformDb().transaction(async (tx): Promise<{ row: typeof assessmentCases.$inferSelect; lead: Lead | null }> => {
    // The global lock makes all domain/recipient/global budget checks atomic.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('assessment-intake-v1', 0))`)
    const [existing] = await tx.select().from(assessmentCases).where(eq(assessmentCases.requestKey, data.requestKey)).limit(1)
    if (existing) {
      if (existing.email !== data.email || existing.websiteUrl !== data.website) throw new Error('Request already used')
      return { row: existing, lead: null }
    }
    const [duplicate] = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(and(
      eq(assessmentCases.email, data.email), sql`regexp_replace(${assessmentCases.websiteUrl}, '^https?://(www[.])?', '') = ${domain}`,
      sql`${assessmentCases.createdAt} > now() - interval '1 day'`)).limit(1)
    // Never disclose an earlier private token based solely on public email/domain knowledge.
    if (duplicate) throw new Error('Please use the private result link already issued for this website')
    const [{ total }] = await tx.select({ total: sql<number>`count(*)::integer` }).from(assessmentCases)
      .where(sql`${assessmentCases.createdAt} > now() - interval '1 day'`)
    const [{ domainTotal }] = await tx.select({ domainTotal: sql<number>`count(*)::integer` }).from(assessmentCases)
      .where(and(sql`regexp_replace(${assessmentCases.websiteUrl}, '^https?://(www[.])?', '') = ${domain}`, sql`${assessmentCases.createdAt} > now() - interval '1 day'`))
    if (total >= 100 || domainTotal >= 5) throw new Error('Please use your existing result or try again tomorrow')
    const [{ count }] = await tx.select({ count: sql<number>`count(*)::integer` }).from(assessmentCases)
      .where(and(eq(assessmentCases.email, data.email), sql`${assessmentCases.createdAt} > now() - interval '1 day'`))
    if (count >= 3) throw new Error('Please use your existing result or try again tomorrow')
    const slot = await reserveIntakeSlot({ surface: 'assessment', ipHash: options.ipHash ?? null, recipient: data.email, dedupeRecipient: false }, tx)
    if (slot.outcome === 'refused') throw new IntakeLimitError(slot.reason)
    // C10: reminders are commercial, so only a US business may ask for them.
    const reminderRequested = data.reminderConsent && data.country === 'US'
    const [lead] = await tx.insert(leads).values({ name: data.name, email: data.email, websiteUrl: data.website,
      businessName: data.businessName || null, source: 'assessment', notes: `${OFFER.scorecard.publicName} request` }).returning()
    const [created] = await tx.insert(assessmentCases).values({ id, requestKey: data.requestKey, leadId: lead.id,
      email: data.email, name: data.name, businessName: data.businessName || null, websiteUrl: data.website,
      resultTokenHash, previewTokenHash, consentTokenHash, unsubscribeTokenHash, tokenExpiresAt: sql`now() + interval '90 days'`,
      reminderRequested, country: data.country, attribution: data.attribution }).returning()
    await tx.insert(assessmentJobs).values([{ caseId: id }, { caseId: id, kind: 'crm' }])
    // P4 consent evidence: source, time (occurredAt), form, request wording
    // version and the keyed IP hash, with the intake attempt tied to the case.
    await linkIntakeEvidence(tx, slot.attemptId, id, SCORECARD_REQUEST_WORDING_VERSION)
    await tx.insert(assessmentEvents).values({ caseId: id, provider: 'app', providerEventId: `intake:${data.requestKey}`,
      type: 'requested', occurredAt: time, details: {
        reminderRequested, consentVersion: created.consentVersion, country: data.country,
        form: options.form ?? null, wordingVersion: SCORECARD_REQUEST_WORDING_VERSION, ipHash: options.ipHash ?? null,
      } })
    if (address.mx === 'unverified') {
      // P7: review, not accept. runNextAssessmentCollection holds the case for an operator.
      await tx.insert(assessmentEvents).values({ caseId: id, provider: 'app', providerEventId: `email-unverified:${id}`,
        type: EMAIL_UNVERIFIED_EVENT, occurredAt: time, details: { reason: 'mx_lookup_failed' } })
    }
    return { row: created, lead }
  })
  // `lead` is set only when this call created the case, so a replayed request
  // never alerts twice. Callers notify after the transaction has committed.
  return { id: row.id, email: row.email, website: row.websiteUrl, resultUrl: assessmentLinks(row.id).previewUrl, lead }
}

/** Marks a case whose address could not be MX-verified at intake (P7). */
export const EMAIL_UNVERIFIED_EVENT = 'email_unverified'

export async function getAssessmentByToken(token: string) {
  const hash = tokenHash(token)
  if (!hash) return null
  const [row] = await platformDb().select().from(assessmentCases).where(and(or(eq(assessmentCases.resultTokenHash, hash), eq(assessmentCases.previewTokenHash, hash)),
    sql`${assessmentCases.tokenExpiresAt} > now()`)).limit(1)
  if (!row) return null
  const ownerAccess = row.resultTokenHash === hash
  const [plan] = await platformDb().select().from(assessmentPlans).where(and(eq(assessmentPlans.caseId, row.id),
    isNotNull(assessmentPlans.releasedAt))).orderBy(desc(assessmentPlans.version)).limit(1)
  // Deliberately return neither evidence, contact email, token hashes nor unreleased plans.
  return { id: row.id, ownerAccess, websiteUrl: row.websiteUrl, businessName: row.businessName, status: row.status,
    publicResult: row.status === 'ready' ? row.publicResult as WebsiteAssessment | null : null,
    questionnaire: ownerAccess ? row.questionnaire : null, actionPlan: ownerAccess ? plan?.content ?? null : null, releasedAt: ownerAccess ? plan?.releasedAt ?? null : null,
    calendarUrl: getAssessmentCalendarUrl(), reminderConsent: ownerAccess && Boolean(row.reminderConfirmedAt && !row.suppressedAt && !row.reminderStoppedAt),
    reminderRequested: ownerAccess && row.reminderRequested, bookedAt: ownerAccess ? row.bookedAt : null, stage: ownerAccess ? row.stage : row.status === 'ready' ? 'teaser_ready' : 'requested' }
}

export const questionnaireSchema = z.object({
  priority: z.string().trim().min(1).max(2000), inquirySource: z.string().trim().max(2000),
  inquiryVolume: z.string().trim().max(2000), responseProcess: z.string().trim().max(2000),
  constraint: z.string().trim().max(2000), decisionMaker: z.string().trim().max(2000),
}).strict()

export async function saveAssessmentQuestionnaire(token: string, answers: unknown) {
  const parsed = questionnaireSchema.parse(answers)
  const hash = tokenHash(token)
  if (!hash) throw new Error('Link unavailable')
  return platformDb().transaction(async (tx) => {
    const [row] = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(and(eq(assessmentCases.resultTokenHash, hash),
      sql`${assessmentCases.tokenExpiresAt} > now()`)).for('update').limit(1)
    if (!row) throw new Error('Link unavailable')
    await tx.update(assessmentCases).set({ questionnaire: parsed, updatedAt: time }).where(eq(assessmentCases.id, row.id))
    await tx.insert(assessmentEvents).values({ caseId: row.id, provider: 'app', providerEventId: randomUUID(),
      type: 'questionnaire_saved', occurredAt: time, details: {} })
  })
}

export async function confirmAssessmentReminders(token: string) {
  const hash = tokenHash(token)
  if (!hash) throw new Error('Link unavailable')
  return platformDb().transaction(async (tx) => {
    const [row] = await tx.select().from(assessmentCases).where(and(eq(assessmentCases.consentTokenHash, hash),
      sql`${assessmentCases.tokenExpiresAt} > now()`)).for('update').limit(1)
    if (!row || !row.reminderRequested) throw new Error('Link unavailable')
    if (row.suppressedAt || row.bookedAt || row.repliedAt || row.reminderStoppedAt) return { confirmed: false }
    if (!row.reminderConfirmedAt) {
      await tx.update(assessmentCases).set({ reminderConfirmedAt: time, updatedAt: time }).where(eq(assessmentCases.id, row.id))
      await tx.insert(assessmentEvents).values({ caseId: row.id, provider: 'app', providerEventId: `consent:${row.id}`,
        type: 'reminders_confirmed', occurredAt: time, details: { consentVersion: row.consentVersion } }).onConflictDoNothing()
    }
    await scheduleReminders(tx, row.id)
    return { confirmed: true }
  })
}

/**
 * An unsubscribe from this case's link, applied at once (U5), in one of two
 * scopes (lib/email/unsubscribe.ts):
 * - 'all' ("stop all email from Service Ghost"): every case for the address
 *   is suppressed, queued mail is cancelled and the brand-wide suppression
 *   list blocks every campaign.
 * - 'reminders' (the RFC 8058 one-click header on reminders, or the page's
 *   "only stop reminders"): reminders and the reminder confirmation stop for
 *   every case for the address, and a marketing-only opt-out blocks
 *   news-stream mail brand-wide. The requested scorecard and the reviewed
 *   plan still go out (R1). Hard bounces and complaints block everything
 *   (suppressCase, from SES events).
 */
export async function unsubscribeAssessment(token: string, scope: 'all' | 'reminders', source: 'one_click' | 'unsubscribe_link' = 'unsubscribe_link') {
  const hash = tokenHash(token)
  if (!hash) throw new Error('Link unavailable')
  return platformDb().transaction(async (tx) => {
    const [lookup] = await tx.select({ email: assessmentCases.email }).from(assessmentCases).where(eq(assessmentCases.unsubscribeTokenHash, hash)).limit(1)
    if (!lookup) throw new Error('Link unavailable')
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + lookup.email}, 0))`)
    const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.unsubscribeTokenHash, hash)).for('update').limit(1)
    if (!row) throw new Error('Link unavailable')
    if (scope === 'all') {
      await suppressCase(tx, row.id, 'unsubscribe')
      await tx.insert(assessmentEvents).values({ caseId: row.id, provider: 'app', providerEventId: `unsubscribe:${row.id}`,
        type: 'unsubscribe', occurredAt: time, details: { scope, source } }).onConflictDoNothing()
      return { scope }
    }
    await stopReminders(tx, row.email, 'reminders_unsubscribed')
    await insertMarketingOptOut(tx, { recipientHash: recipientHash(row.email), source, campaignId: 'sg-business-leak-reminders-v1' })
    await tx.insert(assessmentEvents).values({ caseId: row.id, provider: 'app', providerEventId: `reminders-stopped:${row.id}`,
      type: 'reminders_stopped', occurredAt: time, details: { scope, source } }).onConflictDoNothing()
    return { scope }
  })
}

/** Reminders and the reminder confirmation stop for every case of this address; nothing else changes. */
async function stopReminders(tx: Transaction, email: string, reason: string) {
  await tx.update(assessmentCases).set({ reminderStoppedAt: sql`coalesce(${assessmentCases.reminderStoppedAt}, now())`, updatedAt: time }).where(eq(assessmentCases.email, email))
  await tx.update(assessmentOutbox).set({ state: 'cancelled', leaseToken: null, leaseExpiresAt: null, errorCode: reason })
    .where(and(inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, email))),
      eq(assessmentOutbox.state, 'queued'), inArray(assessmentOutbox.kind, ['consent', 'reminder_2', 'reminder_5'])))
}

/** Reminders go out this many days after the teaser was accepted. */
export const REMINDER_SCHEDULE_DAYS = { reminder_2: 2, reminder_5: 5 } as const

export async function scheduleReminders(tx: Transaction, caseId: string) {
  const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, caseId)).limit(1)
  if (!row?.reminderConfirmedAt || !row.teaserAcceptedAt || row.suppressedAt || row.bookedAt || row.repliedAt || row.reminderStoppedAt) return
  for (const [kind, days] of Object.entries(REMINDER_SCHEDULE_DAYS)) {
    // Missed deadlines are not caught up in a burst after late confirmation.
    await tx.execute(sql`insert into assessment_outbox (case_id, kind, available_at)
      select ${caseId}::uuid, ${kind}, teaser_accepted_at + make_interval(days => ${days}) from assessment_cases
      where id = ${caseId}::uuid and teaser_accepted_at + make_interval(days => ${days}) > now()
      on conflict (case_id, kind) where kind <> 'plan' do nothing`)
  }
}

const BRAND_SUPPRESSION = {
  unsubscribe: { reason: 'unsubscribe', source: 'unsubscribe_link' },
  bounce: { reason: 'bounce', source: 'ses_event' },
  complaint: { reason: 'complaint', source: 'ses_event' },
  operator_suppression: { reason: 'operator', source: 'operator' },
} as const

async function suppressCase(tx: Transaction, caseId: string, reason: keyof typeof BRAND_SUPPRESSION) {
  const [row] = await tx.select({ email: assessmentCases.email }).from(assessmentCases).where(eq(assessmentCases.id, caseId)).limit(1)
  await tx.update(assessmentCases).set({ suppressedAt: time, suppressionReason: reason, updatedAt: time }).where(eq(assessmentCases.email, row.email))
  // Brand-wide: the guard refuses this address for every Service Ghost
  // campaign, not only this funnel (docs/email/SES-RULES.md U5-U8).
  await insertSuppression(tx, { recipientHash: recipientHash(row.email), ...BRAND_SUPPRESSION[reason], campaignId: 'sg-business-leak-v1' })
  await tx.update(assessmentOutbox).set({ state: 'cancelled', leaseToken: null, leaseExpiresAt: null, errorCode: reason })
    .where(and(inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, row.email))), eq(assessmentOutbox.state, 'queued')))
}

export type VerifiedAssessmentEvent = {
  provider: 'ghl' | 'ses' | 'reply'; eventId: string;
  type: 'booking' | 'booking_cancelled' | 'reply' | 'unsubscribe' | 'bounce' | 'complaint' | 'delivery';
  occurredAt: string; locationId?: string; calendarId?: string; contactId?: string;
  caseId?: string; outboxId?: string; messageId?: string; appointmentId?: string; metadata?: Record<string, unknown>;
}

/** Internal boundary: ONLY a provider signature-verified adapter may invoke this function. */
export async function consumeVerifiedAssessmentEvent(event: VerifiedAssessmentEvent) {
  if (!event.eventId || !Number.isFinite(Date.parse(event.occurredAt))) throw new Error('Invalid event')
  return platformDb().transaction(async (tx) => {
    let [log] = await tx.insert(assessmentEvents).values({ provider: event.provider, providerEventId: event.eventId,
      type: event.type, occurredAt: new Date(event.occurredAt), status: 'review', details: {
        ...(event.metadata ?? {}), messageId: event.messageId, locationId: event.locationId, contactId: event.contactId,
        calendarId: event.calendarId, appointmentId: event.appointmentId, outboxId: event.outboxId, caseId: event.caseId,
      } }).onConflictDoNothing().returning({ id: assessmentEvents.id, status: assessmentEvents.status })
    if (!log) {
      [log] = await tx.select({ id: assessmentEvents.id, status: assessmentEvents.status }).from(assessmentEvents)
        .where(and(eq(assessmentEvents.provider, event.provider), eq(assessmentEvents.providerEventId, event.eventId))).limit(1)
      if (!log || log.status !== 'review') return { status: 'duplicate' as const }
      // Retry correlation only. Unresolved verified events must not be silently
      // acknowledged by the queue merely because their ID was seen previously.
    }
    let matches: { id: string }[] = []
    if (event.provider === 'ghl') {
      if (event.locationId && event.contactId && event.locationId === process.env.SG_ASSESSMENT_GHL_LOCATION_ID &&
        (!event.type.startsWith('booking') || (event.calendarId && event.calendarId === process.env.SG_ASSESSMENT_GHL_CALENDAR_ID))) {
        matches = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(and(
          eq(assessmentCases.ghlLocationId, event.locationId), eq(assessmentCases.ghlContactId, event.contactId),
          ...(event.caseId ? [eq(assessmentCases.id, event.caseId)] : [])))
      }
    } else if (event.provider === 'ses' && event.outboxId && event.messageId) {
      matches = await tx.select({ id: assessmentOutbox.caseId }).from(assessmentOutbox)
        .where(and(eq(assessmentOutbox.id, event.outboxId), ...(event.caseId ? [eq(assessmentOutbox.caseId, event.caseId)] : [])))
    } else if (event.messageId) {
      matches = await tx.select({ id: assessmentOutbox.caseId }).from(assessmentOutbox)
        .where(and(eq(assessmentOutbox.providerMessageId, event.messageId), ...(event.caseId ? [eq(assessmentOutbox.caseId, event.caseId)] : [])))
    } else if (event.provider === 'reply' && event.caseId) {
      // The reply adapter verifies the signed recipient token before supplying a case ID.
      matches = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.id, event.caseId))
    }
    if (matches.length !== 1) {
      // Attribution can be ambiguous without making another reminder appropriate.
      // A verified GHL appointment stops reminders for all already mapped recipients.
      if (matches.length > 1 && event.provider === 'ghl' && event.type.startsWith('booking')) {
        const recipients = await tx.select({ email: assessmentCases.email }).from(assessmentCases).where(and(
          inArray(assessmentCases.id, matches.map((match) => match.id)), sql`${assessmentCases.createdAt} <= ${event.occurredAt}::timestamptz`))
        for (const email of [...new Set(recipients.map((r) => r.email))].sort()) {
          await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + email}, 0))`)
          await tx.update(assessmentCases).set({ reminderStoppedAt: time, updatedAt: time }).where(eq(assessmentCases.email, email))
          await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: 'ambiguous_booking' }).where(and(
            inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, email))),
            eq(assessmentOutbox.state, 'queued'), inArray(assessmentOutbox.kind, ['consent','reminder_2','reminder_5'])))
        }
      }
      return { status: 'review' as const }
    }
    const caseId = matches[0].id
    const [lookup] = await tx.select({ email: assessmentCases.email }).from(assessmentCases).where(eq(assessmentCases.id, caseId)).limit(1)
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + lookup.email}, 0))`)
    const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, caseId)).for('update').limit(1)
    const [latestEvent] = await tx.select({ status: assessmentEvents.status }).from(assessmentEvents).where(eq(assessmentEvents.id, log.id)).limit(1)
    if (latestEvent.status !== 'review') return { status: 'duplicate' as const }
    if (new Date(event.occurredAt) < row.createdAt) {
      await tx.update(assessmentEvents).set({ caseId, status: 'ignored' }).where(eq(assessmentEvents.id, log.id))
      return { status: 'ignored' as const }
    }
    if (event.provider === 'ses' && event.outboxId && event.messageId) {
      const [intent] = await tx.select().from(assessmentOutbox).where(eq(assessmentOutbox.id, event.outboxId)).for('update').limit(1)
      if (intent.providerMessageId && intent.providerMessageId !== event.messageId) return { status: 'review' as const }
      if (!intent.providerMessageId) await tx.update(assessmentOutbox).set({ providerMessageId: event.messageId }).where(eq(assessmentOutbox.id, intent.id))
    }
    if (event.type === 'booking') {
      await tx.update(assessmentCases).set({ bookedAt: new Date(event.occurredAt), appointmentId: event.appointmentId,
        stage: inArrayStageAfterBooking(row.stage) ? row.stage : 'booked', updatedAt: time }).where(eq(assessmentCases.id, caseId))
    } else if (event.type === 'reply') {
      await tx.update(assessmentCases).set({ repliedAt: new Date(event.occurredAt), updatedAt: time }).where(eq(assessmentCases.id, caseId))
    } else if (['unsubscribe', 'bounce', 'complaint'].includes(event.type)) {
      await suppressCase(tx, caseId, event.type as 'unsubscribe' | 'bounce' | 'complaint')
    } else if (event.type === 'delivery' && event.messageId) {
      const [delivered] = await tx.update(assessmentOutbox).set({ deliveredAt: new Date(event.occurredAt), state: 'delivered',
        acceptedAt: sql`coalesce(${assessmentOutbox.acceptedAt}, ${event.occurredAt}::timestamptz)`, leaseToken: null, leaseExpiresAt: null })
        .where(and(eq(assessmentOutbox.providerMessageId, event.messageId), inArray(assessmentOutbox.state, ['sending','accepted', 'uncertain', 'delivered']))).returning()
      if (delivered?.kind === 'teaser' && !row.teaserAcceptedAt) {
        await tx.update(assessmentCases).set({ teaserAcceptedAt: new Date(event.occurredAt), updatedAt: time }).where(eq(assessmentCases.id, caseId))
        await scheduleReminders(tx, caseId)
      }
      if (delivered) await tx.update(assessmentEvents).set({ status: 'processed' }).where(and(eq(assessmentEvents.caseId, caseId),
        eq(assessmentEvents.provider, 'worker'), eq(assessmentEvents.status, 'review'),
        sql`${assessmentEvents.details}->>'outboxId' = ${delivered.id}`))
    }
    if (event.type === 'booking' || event.type === 'reply' || event.type === 'booking_cancelled') {
      await tx.update(assessmentCases).set({ reminderStoppedAt: time, updatedAt: time }).where(eq(assessmentCases.email, row.email))
      await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: event.type })
        .where(and(inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, row.email))), eq(assessmentOutbox.state, 'queued'), inArray(assessmentOutbox.kind, ['reminder_2', 'reminder_5', 'consent'])))
    }
    await tx.update(assessmentEvents).set({ caseId, status: 'processed' }).where(eq(assessmentEvents.id, log.id))
    return { status: 'processed' as const, caseId }
  })
}

function inArrayStageAfterBooking(stage: string) {
  return ['attended','qualified','assessment_complete','plan_released','proposal','won','delivered','retained','lost','not_fit'].includes(stage)
}

export async function listOperatorAssessments() {
  return withAssessmentOperator(async (tx) => tx.select().from(assessmentCases).orderBy(desc(assessmentCases.createdAt)).limit(200))
}

export async function listOperatorAssessmentEventReviews() {
  return withAssessmentOperator(async (tx) => tx.select().from(assessmentEvents).where(eq(assessmentEvents.status, 'review')).orderBy(desc(assessmentEvents.receivedAt)).limit(100))
}

/** Called only after durable CRM matching, under the recipient/case lock. */
export async function resolvePendingAssessmentBookings(tx: Transaction, caseId: string) {
  const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, caseId)).limit(1)
  if (!row?.ghlContactId || row.ghlLocationId !== process.env.SG_ASSESSMENT_GHL_LOCATION_ID) return 0
  const matches = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(and(eq(assessmentCases.ghlContactId, row.ghlContactId), eq(assessmentCases.ghlLocationId, row.ghlLocationId)))
  const pending = await tx.select().from(assessmentEvents).where(and(eq(assessmentEvents.provider, 'ghl'), eq(assessmentEvents.status, 'review'),
    sql`${assessmentEvents.details}->>'contactId' = ${row.ghlContactId}`, sql`${assessmentEvents.details}->>'locationId' = ${row.ghlLocationId}`)).for('update')
  let resolved = 0
  for (const event of pending) {
    if (!['booking','booking_cancelled'].includes(event.type) || event.details.calendarId !== process.env.SG_ASSESSMENT_GHL_CALENDAR_ID || (event.details.caseId && event.details.caseId !== row.id)) continue
    if (event.occurredAt < row.createdAt) {
      await tx.update(assessmentEvents).set({ caseId, status: 'ignored' }).where(eq(assessmentEvents.id, event.id))
      continue
    }
    if (matches.length !== 1) {
      await tx.update(assessmentCases).set({ reminderStoppedAt: time, updatedAt: time }).where(eq(assessmentCases.email, row.email))
      await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: 'ambiguous_booking' }).where(and(
        inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, row.email))),
        eq(assessmentOutbox.state, 'queued'), inArray(assessmentOutbox.kind, ['consent','reminder_2','reminder_5'])))
      continue
    }
    if (event.type === 'booking') await tx.update(assessmentCases).set({ bookedAt: event.occurredAt,
      appointmentId: typeof event.details.appointmentId === 'string' ? event.details.appointmentId : null,
      stage: inArrayStageAfterBooking(row.stage) ? row.stage : 'booked', updatedAt: time }).where(eq(assessmentCases.id, caseId))
    await tx.update(assessmentCases).set({ reminderStoppedAt: time, updatedAt: time }).where(eq(assessmentCases.email, row.email))
    await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: event.type }).where(and(
      inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, row.email))),
      eq(assessmentOutbox.state, 'queued'), inArray(assessmentOutbox.kind, ['consent','reminder_2','reminder_5'])))
    await tx.update(assessmentEvents).set({ caseId, status: 'processed' }).where(eq(assessmentEvents.id, event.id))
    resolved++
  }
  return resolved
}

export async function getOperatorAssessment(id: string) {
  z.string().uuid().parse(id)
  return withAssessmentOperator(async (tx) => {
    const [assessment] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, id)).limit(1)
    if (!assessment) return null
    const events = await tx.select().from(assessmentEvents).where(eq(assessmentEvents.caseId, id)).orderBy(desc(assessmentEvents.receivedAt)).limit(100)
    const jobs = await tx.select().from(assessmentJobs).where(eq(assessmentJobs.caseId, id))
    const outbox = await tx.select().from(assessmentOutbox).where(eq(assessmentOutbox.caseId, id))
    const plans = await tx.select().from(assessmentPlans).where(eq(assessmentPlans.caseId, id)).orderBy(desc(assessmentPlans.version))
    return { case: assessment, events, jobs, outbox, plans }
  })
}

export const assessmentPlanSchema = z.object({
  summary: z.string().trim().min(1).max(3000),
  actions: z.array(z.object({ title: z.string().trim().min(1).max(300), owner: z.string().trim().min(1).max(200),
    effortEstimate: z.string().trim().min(1).max(500),
    dueDay: z.number().int().min(1).max(30), successMeasure: z.string().trim().min(1).max(1000),
    evidence: z.string().trim().min(1).max(2000), tradeoff: z.string().trim().min(1).max(1000) }).strict()).min(1).max(3),
  assumptions: z.array(z.string().trim().max(500)).max(10),
}).strict()
export type AssessmentPlan = z.infer<typeof assessmentPlanSchema>

export const operatorActionSchema = z.object({ caseId: z.string().uuid(), action: z.enum(['stage','record_time','record_economics','save_plan','release_plan','hold','approve_result','link_contact','save_questionnaire','resolve_events','retry_collection','suppress','set_eligibility','requeue_email']),
    stage: z.enum(stages).optional(), minutes: z.number().int().min(1).max(480).optional(),
    costCents: z.number().int().min(0).max(2147483647).optional(), cashCollectedCents: z.number().int().min(0).max(2147483647).optional(),
    fulfillmentCostCents: z.number().int().min(0).max(2147483647).optional(), acquisitionCostCents: z.number().int().min(0).max(2147483647).optional(),
    plan: assessmentPlanSchema.optional(), expectedVersion: z.number().int().positive().optional(), note: z.string().trim().max(2000).optional(),
    contactId: z.string().min(1).max(200).optional(), locationId: z.string().min(1).max(200).optional(), answers: questionnaireSchema.optional(),
    eligibility: z.enum(['eligible', 'ineligible']).optional(), outboxId: z.string().uuid().optional(),
  }).strict()

/** The operator's actions, run inside withAssessmentOperator (MFA-verified sg_operator membership). */
export async function operatorAssessmentAction(input: unknown) {
  const data = operatorActionSchema.parse(input)
  return withAssessmentOperator((tx, actor) => applyOperatorAssessmentAction(tx, actor, data))
}

/**
 * The body of operatorAssessmentAction, for a transaction whose actor was
 * already verified. Exported for the integration tests; application code
 * calls operatorAssessmentAction.
 */
export async function applyOperatorAssessmentAction(tx: Transaction, actor: { userId: string }, input: z.infer<typeof operatorActionSchema>) {
  const data = operatorActionSchema.parse(input)
  const [lookup] = await tx.select({ email: assessmentCases.email }).from(assessmentCases).where(eq(assessmentCases.id, data.caseId)).limit(1)
  if (!lookup) throw new Error('Assessment unavailable')
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + lookup.email}, 0))`)
  const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, data.caseId)).for('update').limit(1)
  if (!row) throw new Error('Assessment unavailable')
  let scored: { before: ReturnType<typeof summarizeScore>; after: ReturnType<typeof summarizeScore> } | null = null
  let requeued: Record<string, unknown> | null = null
  if (data.action === 'save_questionnaire') {
    if (!data.answers) throw new Error('Owner answers required')
    await tx.update(assessmentCases).set({ questionnaire: data.answers, updatedAt: time }).where(eq(assessmentCases.id, row.id))
  } else if (data.action === 'stage') {
    if (!data.stage || data.stage === 'plan_released') throw new Error('Use the reviewed plan release action')
    if (!data.note) throw new Error('Stage evidence note required')
    if (data.stage === 'won' && row.cashCollectedCents === 0) throw new Error('Record actual cash collected before marking paid')
    if (['delivered','retained'].includes(data.stage) && !row.paidAt) throw new Error('Record paid work before delivery or retention')
    await tx.update(assessmentCases).set({ stage: data.stage,
      ...(data.stage === 'booked' && !row.bookedAt ? { bookedAt: time } : {}),
      ...(['attended','assessment_complete'].includes(data.stage) && !row.attendedAt ? { attendedAt: time } : {}),
      ...(data.stage === 'proposal' && !row.proposalAt ? { proposalAt: time } : {}),
      ...(data.stage === 'won' && !row.paidAt ? { paidAt: time } : {}),
      ...(data.stage === 'delivered' && !row.deliveredAt ? { deliveredAt: time } : {}),
      ...(data.stage === 'retained' && !row.retainedAt ? { retainedAt: time } : {}), updatedAt: time }).where(eq(assessmentCases.id, row.id))
    if (!['requested','teaser_ready'].includes(data.stage)) {
      await tx.update(assessmentCases).set({ reminderStoppedAt: time }).where(eq(assessmentCases.email, row.email))
      await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: 'stage_changed' })
        .where(and(inArray(assessmentOutbox.caseId, tx.select({ id: assessmentCases.id }).from(assessmentCases).where(eq(assessmentCases.email, row.email))), eq(assessmentOutbox.state, 'queued'), inArray(assessmentOutbox.kind, ['consent','reminder_2','reminder_5'])))
    }
  } else if (data.action === 'record_time') {
    if (!data.minutes) throw new Error('Minutes required')
    await tx.update(assessmentCases).set({ operatorMinutes: sql`${assessmentCases.operatorMinutes} + ${data.minutes}`, updatedAt: time }).where(eq(assessmentCases.id, row.id))
  } else if (data.action === 'record_economics') {
    if (!data.note || [data.costCents, data.cashCollectedCents, data.fulfillmentCostCents, data.acquisitionCostCents].every((value) => value === undefined)) throw new Error('Recorded totals and source note required')
    await tx.update(assessmentCases).set({ costCents: data.costCents, cashCollectedCents: data.cashCollectedCents,
      fulfillmentCostCents: data.fulfillmentCostCents, acquisitionCostCents: data.acquisitionCostCents, updatedAt: time }).where(eq(assessmentCases.id, row.id))
  } else if (data.action === 'save_plan') {
    if (!data.plan) throw new Error('Plan required')
    const [previous] = await tx.select().from(assessmentPlans).where(eq(assessmentPlans.caseId, row.id)).orderBy(desc(assessmentPlans.version)).limit(1)
    await tx.insert(assessmentPlans).values({ caseId: row.id, version: (previous?.version ?? 0) + 1, content: data.plan, createdBy: actor.userId })
  } else if (data.action === 'release_plan') {
    if (!data.expectedVersion || !data.note) throw new Error('Review version and note required')
    if (!row.questionnaire) throw new Error('Owner questionnaire required before plan release')
    const [plan] = await tx.select().from(assessmentPlans).where(eq(assessmentPlans.caseId, row.id)).orderBy(desc(assessmentPlans.version)).limit(1)
    if (!plan || plan.version !== data.expectedVersion) throw new Error('Plan changed; review the latest version')
    assessmentPlanSchema.parse(plan.content)
    if (!plan.releasedAt) {
      await tx.update(assessmentPlans).set({ reviewedBy: actor.userId, releasedAt: time }).where(eq(assessmentPlans.id, plan.id))
      await tx.insert(assessmentOutbox).values({ caseId: row.id, kind: 'plan', planVersion: plan.version }).onConflictDoNothing(OUTBOX_PLAN_CONFLICT)
      await tx.update(assessmentCases).set({ stage: 'plan_released', updatedAt: time }).where(eq(assessmentCases.id, row.id))
    }
  } else if (data.action === 'hold') {
    if (!data.note) throw new Error('Review note required')
    await tx.update(assessmentCases).set({ status: 'review', updatedAt: time }).where(eq(assessmentCases.id, row.id))
    await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: 'operator_hold' }).where(and(eq(assessmentOutbox.caseId, row.id), eq(assessmentOutbox.state, 'queued')))
  } else if (data.action === 'suppress') {
    if (!data.note) throw new Error('Suppression reason required')
    await suppressCase(tx, row.id, 'operator_suppression')
  } else if (data.action === 'retry_collection') {
    if (!data.note || !['review','failed'].includes(row.status)) throw new Error('Only a reviewed exception can be retried, with a note')
    const [job] = await tx.select().from(assessmentJobs).where(and(eq(assessmentJobs.caseId, row.id), eq(assessmentJobs.kind, 'collect'))).for('update').limit(1)
    if (!job || job.state === 'running') throw new Error('Collection is already running')
    await tx.update(assessmentJobs).set({ state: 'queued', attempts: 0, availableAt: time, completedAt: null, errorCode: null }).where(eq(assessmentJobs.id, job.id))
    await tx.update(assessmentCases).set({ status: 'queued', updatedAt: time }).where(eq(assessmentCases.id, row.id))
  } else if (data.action === 'approve_result') {
    // P16: approval lifts the hold and restores what it paused: the status,
    // the stage (only a case still at 'requested' moves on to 'teaser_ready';
    // a booked or later stage is kept) and every email the hold or a "not
    // eligible" decision cancelled (teaser, reminder confirmation, plan). The
    // send-time checks still decide whether each one goes out.
    if (!data.note || !row.publicResult) throw new Error('Existing result and review note required')
    await tx.update(assessmentCases).set({ status: 'ready', ...(row.stage === 'requested' ? { stage: 'teaser_ready' } : {}), updatedAt: time }).where(eq(assessmentCases.id, row.id))
    await tx.insert(assessmentOutbox).values({ caseId: row.id, kind: 'teaser' }).onConflictDoNothing(OUTBOX_INTENT_CONFLICT)
    await tx.update(assessmentOutbox).set({ state: 'queued', errorCode: null, availableAt: time, leaseToken: null, leaseExpiresAt: null })
      .where(and(eq(assessmentOutbox.caseId, row.id), eq(assessmentOutbox.state, 'cancelled'), inArray(assessmentOutbox.errorCode, ['operator_hold', 'operator_ineligible'])))
  } else if (data.action === 'link_contact') {
    if (!data.contactId || !data.locationId || data.locationId !== process.env.SG_ASSESSMENT_GHL_LOCATION_ID) throw new Error('Verified sales location required')
    await tx.update(assessmentCases).set({ ghlContactId: data.contactId, ghlLocationId: data.locationId, updatedAt: time }).where(eq(assessmentCases.id, row.id))
    await tx.update(assessmentJobs).set({ state: 'succeeded', leaseToken: null, leaseExpiresAt: null, completedAt: time, errorCode: 'operator_verified_mapping' }).where(and(eq(assessmentJobs.caseId, row.id), eq(assessmentJobs.kind, 'crm')))
    await tx.update(assessmentEvents).set({ status: 'processed' }).where(and(eq(assessmentEvents.caseId, row.id), eq(assessmentEvents.provider, 'worker'), inArray(assessmentEvents.type, ['crm_uncertain','crm_failed'])))
    await resolvePendingAssessmentBookings(tx, row.id)
  } else if (data.action === 'resolve_events') {
    await resolvePendingAssessmentBookings(tx, row.id)
  } else if (data.action === 'set_eligibility') {
    // P13: the operator decides whether the site is a supported local
    // business, and the saved evidence is scored again. Nothing is sent: an
    // eligible case in review still needs approve_result, and an ineligible
    // one is held with its queued email cancelled.
    if (!data.note || !data.eligibility) throw new Error('Eligibility decision and review note required')
    if (!row.evidence) throw new Error('No collected evidence to score yet')
    const saved = row.evidence as AssessmentEvidence
    const evidence: AssessmentEvidence = { ...saved, eligibility: data.eligibility,
      limitations: [...saved.limitations.filter((item) => item !== ELIGIBILITY_UNKNOWN_LIMITATION && item !== OPERATOR_ELIGIBILITY_LIMITATION), OPERATOR_ELIGIBILITY_LIMITATION] }
    const result = scoreAssessment(evidence)
    await tx.update(assessmentCases).set({ evidence, publicResult: result, flags: evidence.limitations,
      ...(data.eligibility === 'ineligible' ? { status: 'review' } : {}), updatedAt: time }).where(eq(assessmentCases.id, row.id))
    if (data.eligibility === 'ineligible') await tx.update(assessmentOutbox).set({ state: 'cancelled', errorCode: 'operator_ineligible' })
      .where(and(eq(assessmentOutbox.caseId, row.id), eq(assessmentOutbox.state, 'queued')))
    scored = { before: summarizeScore(row.publicResult), after: summarizeScore(result) }
  } else if (data.action === 'requeue_email') {
    // P15: an uncertain, failed or cancelled email goes back to the queue with
    // fresh attempts. The send-time checks (suppression, eligibility, caps,
    // guard) still apply. An email SES is known to have accepted is never requeued.
    if (!data.note || !data.outboxId) throw new Error('Email and review note required')
    const [intent] = await tx.select().from(assessmentOutbox).where(and(eq(assessmentOutbox.id, data.outboxId), eq(assessmentOutbox.caseId, row.id))).for('update').limit(1)
    if (!intent) throw new Error('Email unavailable')
    if (!REQUEUEABLE_STATES.includes(intent.state)) throw new Error('Only an uncertain, failed or cancelled email can be requeued')
    if (row.suppressedAt) throw new Error('This address stopped email, bounced or complained; the email cannot be requeued')
    const [accepted] = await tx.select({ id: emailSends.id }).from(emailSends).where(and(eq(emailSends.objectId, intent.id), eq(emailSends.status, 'accepted'))).limit(1)
    if (intent.providerMessageId || accepted) throw new Error('SES accepted this email, so it was sent; it is not requeued')
    // An attempt that may have reached SES (a 'reserved' or 'uncertain' send in
    // the last 24 hours) holds the guard's one-send-per-outbox-row cooldown.
    // Requeuing it for now would only fail again as object_cooldown, so it is
    // queued for when that cooldown ends: SES may already have sent it.
    const [cooldown] = await tx.select({ until: sql<Date | null>`max(${emailSends.sentAt}) + interval '24 hours'` }).from(emailSends)
      .where(and(eq(emailSends.objectId, intent.id), inArray(emailSends.status, ['reserved', 'uncertain']), sql`${emailSends.sentAt} > now() - interval '24 hours'`))
    const waitUntil = cooldown?.until ? new Date(cooldown.until) : null
    await tx.update(assessmentOutbox).set({ state: 'queued', attempts: 0, availableAt: waitUntil ?? time, errorCode: null, leaseToken: null, leaseExpiresAt: null })
      .where(eq(assessmentOutbox.id, intent.id))
    await tx.update(assessmentEvents).set({ status: 'processed' }).where(and(eq(assessmentEvents.caseId, row.id), eq(assessmentEvents.provider, 'worker'),
      eq(assessmentEvents.status, 'review'), sql`${assessmentEvents.details}->>'outboxId' = ${intent.id}`))
    requeued = { outboxId: intent.id, kind: intent.kind, previousState: intent.state, previousError: intent.errorCode, previousAttempts: intent.attempts,
      ...(waitUntil ? { waitsForCooldownUntil: waitUntil.toISOString() } : {}) }
  }
  await tx.insert(assessmentEvents).values({ caseId: row.id, provider: 'operator', providerEventId: randomUUID(),
    type: data.action, actorId: actor.userId, occurredAt: time,
    details: { note: data.note, stage: data.stage, minutes: data.minutes, version: data.expectedVersion,
      contactId: data.contactId, locationId: data.locationId, eligibility: data.eligibility, ...(scored ? { score: scored } : {}), ...(requeued ? { requeued } : {}),
      ...(data.action === 'record_economics' ? { before: { costCents: row.costCents, cashCollectedCents: row.cashCollectedCents, fulfillmentCostCents: row.fulfillmentCostCents, acquisitionCostCents: row.acquisitionCostCents },
        after: { costCents: data.costCents ?? row.costCents, cashCollectedCents: data.cashCollectedCents ?? row.cashCollectedCents, fulfillmentCostCents: data.fulfillmentCostCents ?? row.fulfillmentCostCents, acquisitionCostCents: data.acquisitionCostCents ?? row.acquisitionCostCents } } : {}) } })
  return { ok: true as const }
}

/** Outbox states an operator may requeue (P15). */
export const REQUEUEABLE_STATES: readonly string[] = ['uncertain', 'failed', 'cancelled']
const OPERATOR_ELIGIBILITY_LIMITATION = 'Eligibility was set by an operator after review; the saved evidence was scored again.'

function summarizeScore(result: unknown) {
  const value = result as WebsiteAssessment | null
  return value?.coverage ? { score: value.score, assessed: value.coverage.assessed } : null
}
