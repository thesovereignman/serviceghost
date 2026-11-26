import { after } from 'next/server'
import { and, eq, gte, inArray, isNull, lt, or, sql } from 'drizzle-orm'
import { db } from '@/db'
import { leads, scorecardV3Reports } from '@/db/schema'
import { env } from '@/lib/env'
import { sendScorecardConfirmation, sendScorecardTeaserEmail } from '@/lib/leads/notify'
import { leadEmailConfirmed, markReceiptSent } from '@/lib/email/lead-consent'
import { syncMarketingLeadToGhl } from '@/lib/ghl'
import { addTags, isGhlSyncEnabled, upsertContact } from '@/lib/ghl/client'
import { syncScorecardToGhl } from '@/lib/ghl/sync-scorecard'
import { BOOK_URL } from './constants'
import { isScorecardAutoflowEnabled, hasDataForSeoCreds } from './enabled'
import { runV3Pipeline } from './pipeline'
import { renderV3Html } from './html'
import { buildTeaser } from './teaser'
import {
  ATTEMPT_CAP_ERROR,
  MAX_AUTOMATIC_ATTEMPTS,
  STALE_RUNNING_MS,
  shouldAutoRetry,
  shouldMarkFailedAtCap,
} from './jobs'
import { isPullCache, type PullCache } from './pulls'
import type { V3ReportPayload } from './types'

export function enqueueScorecardAutoflow(lead: {
  id: string
  name: string
  email: string
  websiteUrl: string | null
}): void {
  if (!isScorecardAutoflowEnabled()) return
  after(() => {
    void runQueuedJob(lead).catch((err) => {
      console.error('[scorecard-autoflow] background job failed (non-blocking)', {
        leadId: lead.id,
        error: err instanceof Error ? err.message : 'unknown',
      })
    })
  })
}

async function runQueuedJob(lead: {
  id: string
  name: string
  email: string
  websiteUrl: string | null
}): Promise<void> {
  console.log('[scorecard-autoflow] job starting', { leadId: lead.id })
  try {
    await db
      .insert(scorecardV3Reports)
      .values({
        id: lead.id,
        leadId: lead.id,
        status: 'queued',
      })
      .onConflictDoNothing()
  } catch (err) {
    console.error('[scorecard-autoflow] could not insert job row (migration not applied?)', {
      leadId: lead.id,
      error: err instanceof Error ? err.message : 'unknown',
    })
    return
  }

  try {
    const result = await runScorecardJob(lead.id)
    if (result.success) {
      console.log('[scorecard-autoflow] job finished successfully', { leadId: lead.id })
    } else if (result.skipped) {
      console.log('[scorecard-autoflow] job skipped', { leadId: lead.id, reason: result.error })
    } else {
      console.error('[scorecard-autoflow] job failed', { leadId: lead.id, error: result.error })
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    console.error('[scorecard-autoflow] job threw exception', { leadId: lead.id, error: message })
    try {
      await markFailed(lead.id, message)
    } catch (markErr) {
      console.error('[scorecard-autoflow] failed to mark job as failed', {
        leadId: lead.id,
        error: markErr instanceof Error ? markErr.message : 'unknown',
      })
    }
  }
}

export async function runScorecardJob(
  leadId: string,
  opts: { manual?: boolean } = {}
): Promise<{
  success: boolean
  error?: string
  skipped?: boolean
}> {
  if (!isScorecardAutoflowEnabled()) {
    return { success: false, error: 'SCORECARD_AUTOFLOW_ENABLED is not true' }
  }

  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1)
  if (!lead) return { success: false, error: 'Lead not found' }

  const [existing] = await db
    .select()
    .from(scorecardV3Reports)
    .where(eq(scorecardV3Reports.leadId, leadId))
    .limit(1)

  if (existing?.status === 'ready' && existing.html) {
    return { success: true, skipped: true }
  }

  const attempts = existing?.attempts ?? 0
  const jobRow = {
    status: existing?.status ?? 'queued',
    startedAt: existing?.startedAt ?? null,
    attempts,
  }

  if (!opts.manual && existing && shouldMarkFailedAtCap(jobRow)) {
    console.error('[scorecard-autoflow] attempt cap reached', {
      leadId,
      attempts,
      reason: ATTEMPT_CAP_ERROR,
    })
    await markFailed(leadId, ATTEMPT_CAP_ERROR)
    return { success: false, error: ATTEMPT_CAP_ERROR }
  }

  if (!opts.manual && existing && existing.status === 'running' && existing.startedAt) {
    const age = Date.now() - new Date(existing.startedAt).getTime()
    if (age < STALE_RUNNING_MS) {
      return { success: false, error: 'Job already running', skipped: true }
    }
  }

  if (!opts.manual && existing && !shouldAutoRetry(jobRow) && existing.status !== 'failed') {
    if (attempts >= MAX_AUTOMATIC_ATTEMPTS) {
      console.error('[scorecard-autoflow] attempt cap reached', {
        leadId,
        attempts,
        reason: ATTEMPT_CAP_ERROR,
      })
      await markFailed(leadId, ATTEMPT_CAP_ERROR)
      return { success: false, error: ATTEMPT_CAP_ERROR }
    }
  }

  const staleBefore = new Date(Date.now() - STALE_RUNNING_MS)
  const claimFilter = opts.manual
    ? and(
        eq(scorecardV3Reports.leadId, leadId),
        or(
          inArray(scorecardV3Reports.status, ['queued', 'failed']),
          and(
            eq(scorecardV3Reports.status, 'running'),
            or(isNull(scorecardV3Reports.startedAt), lt(scorecardV3Reports.startedAt, staleBefore))
          )
        )
      )
    : and(
        eq(scorecardV3Reports.leadId, leadId),
        lt(scorecardV3Reports.attempts, MAX_AUTOMATIC_ATTEMPTS),
        or(
          inArray(scorecardV3Reports.status, ['queued', 'failed']),
          and(
            eq(scorecardV3Reports.status, 'running'),
            or(isNull(scorecardV3Reports.startedAt), lt(scorecardV3Reports.startedAt, staleBefore))
          )
        )
      )

  const claimed = await db
    .update(scorecardV3Reports)
    .set({
      status: 'running',
      startedAt: new Date(),
      error: null,
      updatedAt: new Date(),
      attempts: sql`${scorecardV3Reports.attempts} + 1`,
    })
    .where(claimFilter)
    .returning({ id: scorecardV3Reports.id, attempts: scorecardV3Reports.attempts })

  if (!claimed.length) {
    try {
      await db.insert(scorecardV3Reports).values({
        id: leadId,
        leadId,
        status: 'running',
        startedAt: new Date(),
        attempts: 1,
      })
    } catch {
      return { success: false, error: 'Could not claim job' }
    }
  }

  const website = lead.websiteUrl || ''
  if (!website) {
    await markFailed(leadId, 'Lead has no website URL')
    return { success: false, error: 'Lead has no website URL' }
  }

  if (!hasDataForSeoCreds()) {
    await markFailed(leadId, 'DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD are not set')
    return { success: false, error: 'DataForSEO credentials not configured' }
  }

  const priorPulls = readPulls(existing?.payload)

  try {
    const payload = await runV3Pipeline({
      leadId,
      website,
      contactName: lead.name,
      pulls: priorPulls,
      onPullsUpdate: async (pulls) => {
        await db
          .update(scorecardV3Reports)
          .set({ payload: { pulls }, updatedAt: new Date() })
          .where(eq(scorecardV3Reports.leadId, leadId))
      },
    })
    const html = renderV3Html(payload)
    const teaser = buildTeaser(payload)

    await db
      .update(scorecardV3Reports)
      .set({
        status: 'ready',
        completedAt: new Date(),
        updatedAt: new Date(),
        costUsd: String(payload.costUsd),
        costLog: payload.costLog,
        payload,
        html,
        teaser,
        error: null,
      })
      .where(eq(scorecardV3Reports.leadId, leadId))

    if (await leadEmailConfirmed(lead.id)) {
      try {
        const urls = scorecardPublicUrls(lead.id, teaser.teaserPath)
        const built = await syncScorecardToGhl({
          email: lead.email,
          name: lead.name,
          website: lead.websiteUrl ?? payload.website,
          teaserUrl: urls.teaserUrl,
          fullUrl: urls.fullUrl,
          score: payload.result.scores.total,
          topLeak: payload.verdict || payload.findings[0]?.title,
          trade: payload.trade,
          date: payload.generatedAt || payload.capturedAt,
          stripeLink: urls.stripeLink,
          stage: 'built',
        })
        if (!built.synced) {
          console.log('[ghl-scorecard-sync] built skipped', { leadId: lead.id, reason: built.reason })
        }
      } catch (err) {
        console.error('[ghl-scorecard-sync] built failed (non-blocking)', {
          leadId: lead.id,
          error: err instanceof Error ? err.message : 'unknown',
        })
      }
    } else {
      console.log('[ghl-scorecard-sync] built held until email is confirmed', { leadId: lead.id })
    }

    after(() => {
      void deliverTeaser(lead, payload, teaser.teaserPath).catch((err) => {
        console.error('[scorecard-autoflow] teaser delivery failed (background)', {
          leadId: lead.id,
          error: err instanceof Error ? err.message : 'unknown',
        })
      })
    })
    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    console.error('[scorecard-autoflow] job failed', { leadId, error: message })
    await markFailed(leadId, message)
    return { success: false, error: message }
  }
}

function readPulls(payload: unknown): PullCache {
  if (!payload || typeof payload !== 'object') return {}
  const pulls = (payload as { pulls?: unknown }).pulls
  return isPullCache(pulls) ? pulls : {}
}

async function markFailed(leadId: string, error: string): Promise<void> {
  try {
    await db
      .update(scorecardV3Reports)
      .set({ status: 'failed', completedAt: new Date(), updatedAt: new Date(), error })
      .where(eq(scorecardV3Reports.leadId, leadId))
  } catch (err) {
    console.error('[scorecard-autoflow] failed to mark job failed', err)
  }
}

function isPreviewDeploy(): boolean {
  return process.env.VERCEL_ENV === 'preview'
}

function scorecardPublicUrls(leadId: string, teaserPath: string) {
  const appUrl = (env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai').replace(/\/$/, '')
  return {
    teaserUrl: `${appUrl}${teaserPath.startsWith('/') ? teaserPath : `/${teaserPath}`}`,
    fullUrl: `${appUrl}/scorecard/${leadId}/v3`,
    stripeLink: `${appUrl}/api/scorecard/unlock?id=${leadId}`,
  }
}

/** Called after generation and by the retry sweep; exported for delivery regression tests. */
export async function deliverTeaser(
  lead: { id: string; name: string; email: string; websiteUrl: string | null },
  payload: V3ReportPayload,
  teaserPath: string
): Promise<boolean> {
  const [existing] = await db
    .select({ teaserEmailSentAt: scorecardV3Reports.teaserEmailSentAt })
    .from(scorecardV3Reports)
    .where(eq(scorecardV3Reports.leadId, lead.id))
    .limit(1)

  if (existing?.teaserEmailSentAt) {
    console.log('[scorecard-autoflow] teaser email already sent', { leadId: lead.id })
    return false
  }

  if (!(await leadEmailConfirmed(lead.id))) {
    console.log('[scorecard-autoflow] teaser held until email is confirmed', { leadId: lead.id })
    return false
  }

  const preview = isPreviewDeploy()
  const appUrl = env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai'

  if (preview) {
    console.log('[scorecard-autoflow] preview mode - would send teaser email', {
      leadId: lead.id,
    })
    await db
      .update(scorecardV3Reports)
      .set({ teaserEmailSentAt: new Date(), updatedAt: new Date() })
      .where(and(eq(scorecardV3Reports.leadId, lead.id), isNull(scorecardV3Reports.teaserEmailSentAt)))
    return true
  }

  try {
    const sent = await sendScorecardTeaserEmail({
      email: lead.email,
      name: lead.name,
      businessName: payload.businessName,
      website: payload.websiteLabel,
      score: payload.result.scores.total,
      verdict: payload.verdict,
      leaks: payload.findings.slice(0, 3).map((f) => ({
        title: f.title,
        comparison: f.fact,
      })),
      teaserUrl: `${appUrl.replace(/\/$/, '')}${teaserPath}`,
      fullReportUrl: `${appUrl.replace(/\/$/, '')}/scorecard/${lead.id}/v3#unlock`,
      leadId: lead.id,
    })
    if (!sent.success) throw new Error('Scorecard teaser email was not sent')
    await db
      .update(scorecardV3Reports)
      .set({ teaserEmailSentAt: new Date(), updatedAt: new Date() })
      .where(and(eq(scorecardV3Reports.leadId, lead.id), isNull(scorecardV3Reports.teaserEmailSentAt)))
    try {
      const urls = scorecardPublicUrls(lead.id, teaserPath)
      const sent = await syncScorecardToGhl({
        email: lead.email,
        name: lead.name,
        website: lead.websiteUrl ?? payload.website,
        teaserUrl: urls.teaserUrl,
        stage: 'sent',
      })
      if (!sent.synced) {
        console.log('[ghl-scorecard-sync] sent skipped', { leadId: lead.id, reason: sent.reason })
      }
    } catch (err) {
      console.error('[ghl-scorecard-sync] sent failed (non-blocking)', {
        leadId: lead.id,
        error: err instanceof Error ? err.message : 'unknown',
      })
    }
  } catch (err) {
    console.error('[scorecard-autoflow] teaser email failed (non-blocking)', {
      leadId: lead.id,
      error: err instanceof Error ? err.message : 'unknown',
    })
    throw err
  }

  if (!isGhlSyncEnabled()) return true
  try {
    const contact = await upsertContact({
      name: lead.name,
      email: lead.email,
      website: lead.websiteUrl ?? undefined,
      companyName: payload.businessName,
      customFields: [
        { key: 'hub_lead_id', fieldValue: lead.id },
        { key: 'sg_scorecard_score', fieldValue: String(payload.result.scores.total) },
        { key: 'sg_scorecard_grade', fieldValue: payload.result.scores.grade },
        { key: 'sg_scorecard_primary_leak', fieldValue: payload.verdict.slice(0, 255) },
        { key: 'sg_scorecard_finding_1', fieldValue: payload.findings[0]?.title ?? '' },
        { key: 'sg_scorecard_finding_2', fieldValue: payload.findings[1]?.title ?? '' },
        { key: 'sg_scorecard_finding_3', fieldValue: payload.findings[2]?.title ?? '' },
        { key: 'sg_booking_link', fieldValue: BOOK_URL },
      ],
    })
    if (contact?.id) await addTags(contact.id, ['sg-scorecard-teaser-ready'])
  } catch (err) {
    console.error('[scorecard-autoflow] GHL teaser sync failed (non-blocking)', {
      leadId: lead.id,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }
  return true
}

/** After a confirm click: marketing list, then the teaser or a short receipt. Never before confirm. */
export async function releaseConfirmedScorecard(leadId: string): Promise<void> {
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1)
  if (!lead?.emailConfirmedAt) return

  try {
    const ghl = await syncMarketingLeadToGhl(lead)
    if (!ghl.synced) {
      console.log('[ghl-lead-sync] confirmed skipped', { leadId, reason: ghl.reason })
    }
  } catch {
    console.error('[email] marketing sync after confirm failed', { leadId })
  }

  const [report] = await db
    .select({
      status: scorecardV3Reports.status,
      payload: scorecardV3Reports.payload,
      teaser: scorecardV3Reports.teaser,
      teaserEmailSentAt: scorecardV3Reports.teaserEmailSentAt,
    })
    .from(scorecardV3Reports)
    .where(eq(scorecardV3Reports.leadId, leadId))
    .limit(1)

  if (report?.teaserEmailSentAt) return
  const payload = report?.payload as V3ReportPayload | null
  const teaser = report?.teaser as { teaserPath?: string } | null
  if (report?.status === 'ready' && payload && teaser?.teaserPath) {
    try {
      const urls = scorecardPublicUrls(leadId, teaser.teaserPath)
      await syncScorecardToGhl({
        email: lead.email,
        name: lead.name,
        website: lead.websiteUrl ?? payload.website,
        teaserUrl: urls.teaserUrl,
        fullUrl: urls.fullUrl,
        score: payload.result.scores.total,
        topLeak: payload.verdict || payload.findings[0]?.title,
        trade: payload.trade,
        date: payload.generatedAt || payload.capturedAt,
        stripeLink: urls.stripeLink,
        stage: 'built',
      })
    } catch {
      console.error('[ghl-scorecard-sync] built after confirm failed', { leadId })
    }
    await deliverTeaser(lead, payload, teaser.teaserPath)
    return
  }

  if (lead.emailReceiptSentAt) return
  const website = (lead.websiteUrl ?? '').replace(/^https?:\/\//i, '').replace(/\/$/, '') || 'your site'
  const sent = await sendScorecardConfirmation({
    email: lead.email,
    name: lead.name,
    website,
    leadId: lead.id,
  })
  if (sent) await markReceiptSent(lead.id)
}

export async function drainQueuedJobs(limit = 2): Promise<{ ran: number; errors: string[]; emailsSent: number }> {
  if (!isScorecardAutoflowEnabled()) return { ran: 0, errors: [], emailsSent: 0 }
  const errors: string[] = []
  let ran = 0
  let emailsSent = 0
  try {
    const staleBefore = new Date(Date.now() - STALE_RUNNING_MS)

    const capped = await db
      .update(scorecardV3Reports)
      .set({
        status: 'failed',
        completedAt: new Date(),
        updatedAt: new Date(),
        error: ATTEMPT_CAP_ERROR,
      })
      .where(
        and(
          eq(scorecardV3Reports.status, 'running'),
          or(isNull(scorecardV3Reports.startedAt), lt(scorecardV3Reports.startedAt, staleBefore)),
          gte(scorecardV3Reports.attempts, MAX_AUTOMATIC_ATTEMPTS)
        )
      )
      .returning({ leadId: scorecardV3Reports.leadId, attempts: scorecardV3Reports.attempts })

    for (const row of capped) {
      console.error('[scorecard-autoflow] attempt cap reached', {
        leadId: row.leadId,
        attempts: row.attempts,
        reason: ATTEMPT_CAP_ERROR,
      })
    }

    const readyWithoutEmail = await db
      .select({
        leadId: scorecardV3Reports.leadId,
        payload: scorecardV3Reports.payload,
        teaser: scorecardV3Reports.teaser,
      })
      .from(scorecardV3Reports)
      .innerJoin(leads, eq(leads.id, scorecardV3Reports.leadId))
      .where(
        and(
          eq(scorecardV3Reports.status, 'ready'),
          isNull(scorecardV3Reports.teaserEmailSentAt)
        )
      )
      .limit(limit)

    for (const row of readyWithoutEmail) {
      try {
        const [lead] = await db.select().from(leads).where(eq(leads.id, row.leadId)).limit(1)
        if (!lead) continue
        const payload = row.payload as V3ReportPayload | null
        const teaser = row.teaser as { teaserPath: string } | null
        if (!payload || !teaser?.teaserPath) continue
        if (await deliverTeaser(lead, payload, teaser.teaserPath)) emailsSent += 1
      } catch (err) {
        console.error('[scorecard-autoflow] sweep teaser delivery failed', {
          leadId: row.leadId,
          error: err instanceof Error ? err.message : 'unknown',
        })
      }
    }

    const due = await db
      .select({
        leadId: scorecardV3Reports.leadId,
        status: scorecardV3Reports.status,
        startedAt: scorecardV3Reports.startedAt,
        attempts: scorecardV3Reports.attempts,
      })
      .from(scorecardV3Reports)
      .where(
        and(
          inArray(scorecardV3Reports.status, ['queued', 'running']),
          lt(scorecardV3Reports.attempts, MAX_AUTOMATIC_ATTEMPTS),
          or(
            eq(scorecardV3Reports.status, 'queued'),
            and(
              eq(scorecardV3Reports.status, 'running'),
              or(isNull(scorecardV3Reports.startedAt), lt(scorecardV3Reports.startedAt, staleBefore))
            )
          )
        )
      )
      .limit(limit)

    for (const job of due) {
      const result = await runScorecardJob(job.leadId)
      ran += 1
      if (!result.success && !result.skipped && result.error) errors.push(result.error)
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'drain failed')
  }
  return { ran, errors, emailsSent }
}
