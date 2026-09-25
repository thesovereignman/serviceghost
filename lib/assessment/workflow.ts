import 'server-only'
import { randomUUID } from 'node:crypto'
import { and, asc, desc, eq, inArray, or, sql } from 'drizzle-orm'
import { assessmentCases, assessmentEvents, assessmentJobs, assessmentOutbox } from '@/db/schema'
import { platformDb } from '@/lib/platform/database'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { assessmentLinks } from './access'
import { collectAssessmentEvidence } from './collector'
import { scoreAssessment } from './rubric'
import { sendAssessmentMail, type AssessmentMailInput, type AssessmentMailOutcome } from './mail'
import { EMAIL_UNVERIFIED_EVENT, OUTBOX_INTENT_CONFLICT, REMINDER_SCHEDULE_DAYS, resolvePendingAssessmentBookings, scheduleReminders } from './repository'
import { assessmentContactSyncEnabled, syncAssessmentContact } from './crm'
import type { WebsiteAssessment } from './types'

type Transaction = Parameters<Parameters<ReturnType<typeof platformDb>['transaction']>[0]>[0]
const time = sql`now()`

/** Expired collection is safely replayable; send attempts are not. */
export async function runNextAssessmentCollection(collect = collectAssessmentEvidence) {
  const claimed = await platformDb().transaction(async (tx) => {
    const [job] = await tx.select().from(assessmentJobs).where(and(eq(assessmentJobs.kind, 'collect'), or(
      and(eq(assessmentJobs.state, 'queued'), sql`${assessmentJobs.availableAt} <= now()`),
      and(eq(assessmentJobs.state, 'running'), sql`${assessmentJobs.leaseExpiresAt} <= now()`),
    ))).orderBy(asc(assessmentJobs.availableAt)).limit(1).for('update', { skipLocked: true })
    if (!job) return null
    if (job.attempts >= 3) {
      await tx.update(assessmentJobs).set({ state: 'failed', leaseToken: null, leaseExpiresAt: null, completedAt: time, errorCode: 'attempts_exhausted' }).where(eq(assessmentJobs.id, job.id))
      await tx.update(assessmentCases).set({ status: 'failed', updatedAt: time }).where(and(eq(assessmentCases.id, job.caseId), NOT_IN_REVIEW))
      return null
    }
    const leaseToken = randomUUID()
    await tx.update(assessmentJobs).set({ state: 'running', attempts: job.attempts + 1, leaseToken,
      leaseExpiresAt: sql`now() + interval '5 minutes'`, errorCode: null }).where(eq(assessmentJobs.id, job.id))
    const [assessment] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, job.caseId)).limit(1)
    // P17: a case in review (an operator hold, placed while the job waited) stays in review.
    await tx.update(assessmentCases).set({ status: 'collecting', updatedAt: time }).where(and(eq(assessmentCases.id, job.caseId), NOT_IN_REVIEW))
    return { job, assessment, leaseToken }
  })
  if (!claimed) return null
  try {
    const evidence = await collect(claimed.assessment.websiteUrl)
    const result = scoreAssessment(evidence)
    const homepage = evidence.pages[0]
    const evidenceReview = evidence.eligibility !== 'eligible' || !homepage || homepage.status === null || homepage.status >= 400 || Boolean(homepage.error)
    let needsReview = evidenceReview
    let held = false
    const completed = await platformDb().transaction(async (tx) => {
      // Same lock order as the operator actions: recipient, then case, then job.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + claimed.assessment.email}, 0))`)
      const [current] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, claimed.job.caseId)).for('update').limit(1)
      const [job] = await tx.select().from(assessmentJobs).where(and(eq(assessmentJobs.id, claimed.job.id),
        eq(assessmentJobs.state, 'running'), eq(assessmentJobs.leaseToken, claimed.leaseToken), sql`${assessmentJobs.leaseExpiresAt} > now()`)).for('update').limit(1)
      if (!job || !current) return false
      // P7: an address whose MX lookup failed at intake is reviewed before any automatic email.
      const [unverified] = await tx.select({ id: assessmentEvents.id }).from(assessmentEvents)
        .where(and(eq(assessmentEvents.caseId, job.caseId), eq(assessmentEvents.type, EMAIL_UNVERIFIED_EVENT))).limit(1)
      needsReview = evidenceReview || Boolean(unverified)
      // P17: completing the collection never lifts an operator hold, never
      // moves a booked (or later) case back to teaser_ready, and never queues
      // email automatically for either. The result is saved for the operator.
      held = await operatorHoldActive(tx, job.caseId)
      const booked = Boolean(current.bookedAt) || !PRE_BOOKING_STAGES.includes(current.stage)
      const status = held || needsReview ? 'review' : 'ready'
      await tx.update(assessmentCases).set({ publicResult: result, evidence, flags: evidence.limitations,
        status, stage: current.stage === 'requested' ? 'teaser_ready' : current.stage, updatedAt: time }).where(eq(assessmentCases.id, job.caseId))
      await tx.update(assessmentJobs).set({ state: 'succeeded', leaseToken: null, leaseExpiresAt: null, completedAt: time }).where(eq(assessmentJobs.id, job.id))
      const autoSend = status === 'ready' && !booked
      await tx.insert(assessmentEvents).values({ caseId: job.caseId, provider: 'worker', providerEventId: `collected:${job.id}:${claimed.leaseToken}`,
        type: status === 'review' ? 'review_required' : 'result_ready', occurredAt: time,
        details: { rubricVersion: result.rubricVersion, costCents: 0, ...(held ? { reason: 'operator_hold' } : {}), ...(status === 'ready' && booked ? { autoSend: false, reason: 'already_booked' } : {}) } })
      if (autoSend) {
        await tx.insert(assessmentOutbox).values({ caseId: job.caseId, kind: 'teaser' }).onConflictDoNothing(OUTBOX_INTENT_CONFLICT)
        if (claimed.assessment.reminderRequested) await tx.insert(assessmentOutbox).values({ caseId: job.caseId, kind: 'consent' }).onConflictDoNothing(OUTBOX_INTENT_CONFLICT)
      }
      return true
    })
    return { jobId: claimed.job.id, state: completed ? (needsReview || held ? 'review' : 'ready') : 'superseded' }
  } catch {
    await platformDb().transaction(async (tx) => {
      const [job] = await tx.select().from(assessmentJobs).where(and(eq(assessmentJobs.id, claimed.job.id), eq(assessmentJobs.state, 'running'),
        eq(assessmentJobs.leaseToken, claimed.leaseToken), sql`${assessmentJobs.leaseExpiresAt} > now()`)).for('update').limit(1)
      if (!job) return
      const failed = job.attempts >= 3
      await tx.update(assessmentJobs).set({ state: failed ? 'failed' : 'queued', leaseToken: null, leaseExpiresAt: null,
        errorCode: 'collection_failed', availableAt: sql`now() + interval '2 minutes'`, completedAt: failed ? time : null }).where(eq(assessmentJobs.id, job.id))
      await tx.update(assessmentCases).set({ status: failed ? 'failed' : 'queued', updatedAt: time }).where(and(eq(assessmentCases.id, job.caseId), NOT_IN_REVIEW))
    })
    return { jobId: claimed.job.id, state: 'collection_failed' }
  }
}

export async function runNextAssessmentEmail(send: (input: AssessmentMailInput) => Promise<AssessmentMailOutcome> = sendAssessmentMail) {
  if (process.env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true') return null
  const calendarUrl = getAssessmentCalendarUrl()
  if (!calendarUrl) return null
  const claimed = await platformDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended('assessment-delivery-budget-v1', 0))`)
    // A crashed send: uncertain only if the guard reserved an email_sends row
    // for it (SES may have been called); otherwise nothing was sent: failed (P15).
    const expired = await tx.select({ id: assessmentOutbox.id, caseId: assessmentOutbox.caseId }).from(assessmentOutbox)
      .where(and(eq(assessmentOutbox.state, 'sending'), sql`${assessmentOutbox.leaseExpiresAt} <= now()`)).for('update', { skipLocked: true })
    for (const row of expired) {
      const attempted = await providerAttempted(tx, row.id)
      const state = attempted ? 'uncertain' : 'failed'
      const reason = attempted ? 'send_lease_expired' : 'send_lease_expired_before_provider'
      await tx.update(assessmentOutbox).set({ state, leaseToken: null, leaseExpiresAt: null, errorCode: reason }).where(eq(assessmentOutbox.id, row.id))
      await tx.insert(assessmentEvents).values({ caseId: row.caseId, provider: 'worker', providerEventId: `email-expired:${row.id}`,
        type: `email_${state}`, status: 'review', occurredAt: time, details: { outboxId: row.id, reason } }).onConflictDoNothing()
    }
    const [{ reserved }] = await tx.select({ reserved: sql<number>`count(*)::integer` }).from(assessmentOutbox)
      .where(and(sql`${assessmentOutbox.attemptedAt} >= date_trunc('day', now() at time zone 'UTC') at time zone 'UTC'`,
        inArray(assessmentOutbox.state, ['sending','accepted','delivered','uncertain'])))
    if (reserved >= 50) return null
    const [intent] = await tx.select().from(assessmentOutbox).where(and(eq(assessmentOutbox.state, 'queued'),
      sql`${assessmentOutbox.availableAt} <= now()`, ...(process.env.SG_ASSESSMENT_REMINDERS_ENABLED !== 'true'
        ? [inArray(assessmentOutbox.kind, ['teaser','consent','plan'])] : [])))
      // R4: requested mail (teaser, confirmation, plan) before reminders, however overdue they are.
      .orderBy(sql`${assessmentOutbox.kind} like 'reminder_%'`, asc(assessmentOutbox.availableAt)).limit(1).for('update', { skipLocked: true })
    if (!intent) return null
    if (intent.attempts >= 3) {
      await tx.update(assessmentOutbox).set({ state: 'failed', errorCode: 'attempts_exhausted' }).where(eq(assessmentOutbox.id, intent.id))
      return null
    }
    const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, intent.caseId)).limit(1)
    const leaseToken = randomUUID()
    await tx.update(assessmentOutbox).set({ state: 'sending', attempts: intent.attempts + 1, attemptedAt: time, leaseToken,
      leaseExpiresAt: sql`now() + interval '2 minutes'`, errorCode: null }).where(eq(assessmentOutbox.id, intent.id))
    return { intent, row, leaseToken }
  })
  if (!claimed) return null
  // Commit the send reservation BEFORE the provider call, then hold the same
  // recipient/case locks as suppression handlers for the bounded provider call.
  // A process crash leaves a durable 'sending' row; recovery quarantines it.
  return platformDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + claimed.row.email}, 0))`)
    const [current] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, claimed.row.id)).for('update').limit(1)
    const [intent] = await tx.select().from(assessmentOutbox).where(and(eq(assessmentOutbox.id, claimed.intent.id),
      eq(assessmentOutbox.state, 'sending'), eq(assessmentOutbox.leaseToken, claimed.leaseToken),
      sql`${assessmentOutbox.leaseExpiresAt} > now()`)).for('update').limit(1)
    if (!intent) return { outboxId: claimed.intent.id, state: 'superseded' }
    const [{ expired }] = await tx.select({ expired: sql<boolean>`${assessmentCases.tokenExpiresAt} <= now()` }).from(assessmentCases).where(eq(assessmentCases.id, current.id))
    const suppression = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(and(eq(assessmentCases.email, current.email),
      sql`${assessmentCases.suppressedAt} is not null`, inArray(assessmentCases.suppressionReason, ['unsubscribe','bounce','complaint','operator_suppression']))).limit(1)
    const reminderStopped = await tx.select({ id: assessmentCases.id }).from(assessmentCases).where(and(eq(assessmentCases.email, current.email),
      sql`(${assessmentCases.reminderStoppedAt} is not null or ${assessmentCases.bookedAt} is not null or ${assessmentCases.repliedAt} is not null)`)).limit(1)
    const reminder = intent.kind.startsWith('reminder_')
    // P16: the reviewed plan is an explicit operator release; the case status
    // (for example 'review' after a later hold) does not block it.
    const blocked = current.suppressedAt || suppression.length || expired || (intent.kind !== 'plan' && current.status !== 'ready') ||
      // C10: reminders are commercial, so only for a business recorded as being in the US.
      (reminder && (process.env.SG_ASSESSMENT_REMINDERS_ENABLED !== 'true' || !current.reminderConfirmedAt || reminderStopped.length || !current.ghlContactId || !current.ghlLocationId || current.country !== 'US')) ||
      (intent.kind === 'consent' && (current.reminderConfirmedAt || reminderStopped.length || !current.reminderRequested))
    if (blocked || process.env.SG_ASSESSMENT_EMAIL_ENABLED !== 'true') {
      await tx.update(assessmentOutbox).set({ state: 'cancelled', leaseToken: null, leaseExpiresAt: null, errorCode: 'eligibility_changed' }).where(eq(assessmentOutbox.id, intent.id))
      return { outboxId: intent.id, state: 'cancelled' }
    }
    // R4: a reminder more than a day past its slot (two or five days after the
    // teaser was accepted) is cancelled, not sent late: no burst after an
    // outage, a paused switch or a requeue.
    if (reminder && await reminderStale(tx, current.id, intent.kind)) {
      await tx.update(assessmentOutbox).set({ state: 'cancelled', leaseToken: null, leaseExpiresAt: null, errorCode: 'stale_reminder' }).where(eq(assessmentOutbox.id, intent.id))
      return { outboxId: intent.id, state: 'cancelled' }
    }
    let outcome: AssessmentMailOutcome
    try {
      outcome = await send({ outboxId: intent.id, caseId: current.id, kind: intent.kind as AssessmentMailInput['kind'],
        email: current.email, ...assessmentLinks(current.id), calendarUrl,
        report: current.publicResult as WebsiteAssessment | undefined,
        reminderConsent: Boolean(current.reminderConfirmedAt), country: current.country })
    } catch {
      // Uncertain only if the send reached the provider boundary (P15).
      outcome = await providerAttempted(tx, intent.id)
        ? { status: 'uncertain', error: 'provider_outcome_unknown' }
        : { status: 'failed', error: 'Not sent: the send failed before the provider was called' }
    }
    if (outcome.status === 'accepted') {
      await tx.update(assessmentOutbox).set({ state: 'accepted', providerMessageId: outcome.messageId, acceptedAt: time,
        leaseToken: null, leaseExpiresAt: null }).where(eq(assessmentOutbox.id, intent.id))
      if (intent.kind === 'teaser') {
        await tx.update(assessmentCases).set({ teaserAcceptedAt: time, updatedAt: time }).where(eq(assessmentCases.id, intent.caseId))
        await scheduleReminders(tx, intent.caseId)
      }
    } else if (outcome.status === 'blocked') {
      // Configuration, not this message (P15): queue it again without using an
      // attempt, so it goes out once the configuration is fixed. One review
      // event tells the operator what to fix.
      await tx.update(assessmentOutbox).set({ state: 'queued', attempts: Math.max(0, intent.attempts - 1), errorCode: outcome.error.slice(0, 300),
        availableAt: sql`now() + interval '15 minutes'`, leaseToken: null, leaseExpiresAt: null }).where(eq(assessmentOutbox.id, intent.id))
      await tx.insert(assessmentEvents).values({ caseId: current.id, provider: 'worker', providerEventId: `email-blocked:${intent.id}`,
        type: 'email_blocked', status: 'review', occurredAt: time, details: { outboxId: intent.id, reason: outcome.error.slice(0, 300) } }).onConflictDoNothing()
    } else {
      const state = outcome.status === 'retryable' ? (intent.attempts >= 3 ? 'failed' : 'queued') : outcome.status
      await tx.update(assessmentOutbox).set({ state, errorCode: outcome.error.slice(0, 300), availableAt: sql`now() + interval '5 minutes'`,
        leaseToken: null, leaseExpiresAt: null }).where(eq(assessmentOutbox.id, intent.id))
      if (['failed','uncertain'].includes(state)) await tx.insert(assessmentEvents).values({ caseId: current.id, provider: 'worker', providerEventId: `email:${intent.id}:${claimed.leaseToken}`,
        type: `email_${state}`, status: 'review', occurredAt: time, details: { outboxId: intent.id, reason: outcome.error.slice(0,300) } }).onConflictDoNothing()
    }
    return { outboxId: intent.id, state: outcome.status }
  })
}

/** R4: how long after its slot a reminder may still go out. */
export const REMINDER_STALE_AFTER_HOURS = 24

async function reminderStale(tx: Transaction, caseId: string, kind: string): Promise<boolean> {
  const days = REMINDER_SCHEDULE_DAYS[kind as keyof typeof REMINDER_SCHEDULE_DAYS]
  if (days === undefined) return true
  const [row] = await tx.select({ stale: sql<boolean>`${assessmentCases.teaserAcceptedAt} is null or ${assessmentCases.teaserAcceptedAt} + make_interval(days => ${days}, hours => ${REMINDER_STALE_AFTER_HOURS}) < now()` })
    .from(assessmentCases).where(eq(assessmentCases.id, caseId)).limit(1)
  return row?.stale !== false
}

/** Stages before a booking; anything later means the owner has already moved on (P17). */
export const PRE_BOOKING_STAGES: readonly string[] = ['requested', 'teaser_ready']
const NOT_IN_REVIEW = sql`${assessmentCases.status} <> 'review'`

/**
 * P17: an operator hold is active from a 'hold' (or a "not eligible"
 * decision) until the next 'approve_result'. Retrying collection does not
 * lift it.
 */
export async function operatorHoldActive(tx: Transaction, caseId: string): Promise<boolean> {
  const [latest] = await tx.select({ type: assessmentEvents.type }).from(assessmentEvents).where(and(eq(assessmentEvents.caseId, caseId), eq(assessmentEvents.provider, 'operator'),
    or(inArray(assessmentEvents.type, ['hold', 'approve_result']), and(eq(assessmentEvents.type, 'set_eligibility'), sql`${assessmentEvents.details}->>'eligibility' = 'ineligible'`))))
    .orderBy(desc(assessmentEvents.receivedAt), desc(assessmentEvents.id)).limit(1)
  return Boolean(latest && latest.type !== 'approve_result')
}

/**
 * P15: did this outbox row's current attempt reach the provider boundary?
 * The guard commits an email_sends 'reserved' row before it calls SES
 * (lib/email/guard.ts step 6), so without one, SES was never called and the
 * attempt is failed, not uncertain.
 */
async function providerAttempted(tx: Transaction, outboxId: string): Promise<boolean> {
  const rows = await tx.execute(sql`select 1 from email_sends s join assessment_outbox o on o.id = ${outboxId}::uuid
    where s.object_id = o.id::text and s.campaign_id in ('sg-business-leak-v1', 'sg-business-leak-reminders-v1')
      and s.status in ('reserved', 'accepted', 'uncertain') and s.sent_at >= coalesce(o.attempted_at, '-infinity'::timestamptz) limit 1`)
  return rows.length > 0
}

/** A committed provider-attempt boundary prevents an unknown upsert being retried. */
export async function runNextAssessmentContactSync(sync = syncAssessmentContact) {
  if (!assessmentContactSyncEnabled()) return null
  const claimed = await platformDb().transaction(async (tx) => {
    const expired = await tx.update(assessmentJobs).set({ state: 'uncertain', leaseToken: null, leaseExpiresAt: null, errorCode: 'crm_lease_expired' })
      .where(and(eq(assessmentJobs.kind, 'crm'), eq(assessmentJobs.state, 'running'), sql`${assessmentJobs.leaseExpiresAt} <= now()`)).returning({ id: assessmentJobs.id, caseId: assessmentJobs.caseId })
    for (const row of expired) await tx.insert(assessmentEvents).values({ caseId: row.caseId, provider: 'worker', providerEventId: `crm-expired:${row.id}`,
      type: 'crm_uncertain', status: 'review', occurredAt: time, details: { jobId: row.id, reason: 'crm_lease_expired' } }).onConflictDoNothing()
    const [job] = await tx.select().from(assessmentJobs).where(and(eq(assessmentJobs.kind, 'crm'), eq(assessmentJobs.state, 'queued'),
      sql`${assessmentJobs.availableAt} <= now()`)).orderBy(asc(assessmentJobs.availableAt)).limit(1).for('update', { skipLocked: true })
    if (!job) return null
    const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, job.caseId)).limit(1)
    if (row.ghlContactId) {
      await tx.update(assessmentJobs).set({ state: 'succeeded', completedAt: time }).where(eq(assessmentJobs.id, job.id))
      return null
    }
    const leaseToken = randomUUID()
    await tx.update(assessmentJobs).set({ state: 'running', attempts: job.attempts + 1, leaseToken,
      leaseExpiresAt: sql`now() + interval '2 minutes'` }).where(eq(assessmentJobs.id, job.id))
    return { job, row, leaseToken }
  })
  if (!claimed) return null
  let outcome: Awaited<ReturnType<typeof syncAssessmentContact>>
  try { outcome = await sync({ caseId: claimed.row.id, email: claimed.row.email, name: claimed.row.name }) }
  catch { outcome = { status: 'uncertain', error: 'Contact sync acceptance unknown' } }
  return platformDb().transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${'assessment-recipient:' + claimed.row.email}, 0))`)
    const [row] = await tx.select().from(assessmentCases).where(eq(assessmentCases.id, claimed.row.id)).for('update').limit(1)
    const [job] = await tx.select().from(assessmentJobs).where(and(eq(assessmentJobs.id, claimed.job.id), eq(assessmentJobs.state, 'running'), eq(assessmentJobs.leaseToken, claimed.leaseToken))).for('update').limit(1)
    if (!job) return { jobId: claimed.job.id, state: 'superseded' }
    const matched = outcome.status === 'matched' && outcome.locationId === process.env.SG_ASSESSMENT_GHL_LOCATION_ID
    if (matched && outcome.status === 'matched' && !row.ghlContactId) {
      await tx.update(assessmentCases).set({ ghlContactId: outcome.contactId, ghlLocationId: outcome.locationId, updatedAt: time }).where(eq(assessmentCases.id, row.id))
      await resolvePendingAssessmentBookings(tx, row.id)
    }
    const state = matched ? 'succeeded' : outcome.status === 'unavailable' ? 'queued' : outcome.status === 'failed' ? 'failed' : 'uncertain'
    await tx.update(assessmentJobs).set({ state, attempts: outcome.status === 'unavailable' ? job.attempts - 1 : job.attempts,
      leaseToken: null, leaseExpiresAt: null, availableAt: sql`now() + interval '5 minutes'`, completedAt: state === 'queued' ? null : time,
      errorCode: outcome.status === 'matched' ? (matched ? null : 'location_mismatch') : outcome.error.slice(0,300) }).where(eq(assessmentJobs.id, job.id))
    await tx.insert(assessmentEvents).values({ caseId: row.id, provider: 'worker', providerEventId: `crm:${job.id}:${claimed.leaseToken}`,
      type: `crm_${state}`, status: ['failed','uncertain'].includes(state) ? 'review' : 'processed', occurredAt: time, details: {} })
    return { jobId: job.id, state }
  })
}
