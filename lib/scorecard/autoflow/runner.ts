import { after } from 'next/server'
import { and, eq, inArray, isNull, lt, or } from 'drizzle-orm'
import { db } from '@/db'
import { leads, scorecardV3Reports } from '@/db/schema'
import { env } from '@/lib/env'
import { buildTeaserEmailSentProperties, normalizeEmail } from '@/lib/analytics/events'
import { trackServer } from '@/lib/analytics/posthog-server'
import { sendScorecardTeaserEmail } from '@/lib/leads/notify'
import { addTags, isGhlSyncEnabled, upsertContact } from '@/lib/ghl/client'
import { BOOK_URL } from './constants'
import { isScorecardAutoflowEnabled, hasDataForSeoCreds } from './enabled'
import { runV3Pipeline } from './pipeline'
import { renderV3Html } from './html'
import { buildTeaser } from './teaser'
import type { V3ReportPayload } from './types'

const STALE_RUNNING_MS = 15 * 60 * 1000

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

  await runScorecardJob(lead.id)
}

export async function runScorecardJob(leadId: string): Promise<{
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
  if (existing?.status === 'running' && existing.startedAt) {
    const age = Date.now() - new Date(existing.startedAt).getTime()
    if (age < STALE_RUNNING_MS) {
      return { success: false, error: 'Job already running', skipped: true }
    }
  }

  const staleBefore = new Date(Date.now() - STALE_RUNNING_MS)
  const claimed = await db
    .update(scorecardV3Reports)
    .set({ status: 'running', startedAt: new Date(), error: null, updatedAt: new Date() })
    .where(
      and(
        eq(scorecardV3Reports.leadId, leadId),
        or(
          inArray(scorecardV3Reports.status, ['queued', 'failed']),
          and(
            eq(scorecardV3Reports.status, 'running'),
            or(isNull(scorecardV3Reports.startedAt), lt(scorecardV3Reports.startedAt, staleBefore))
          )
        )
      )
    )
    .returning({ id: scorecardV3Reports.id })

  if (!claimed.length) {
    try {
      await db.insert(scorecardV3Reports).values({
        id: leadId,
        leadId,
        status: 'running',
        startedAt: new Date(),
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

  try {
    const payload = await runV3Pipeline({
      leadId,
      website,
      contactName: lead.name,
    })
    const html = renderV3Html(payload)
    const teaser = buildTeaser(payload, env.NEXT_PUBLIC_APP_URL ?? 'https://serviceghost.ai')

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

    await deliverTeaser(lead, payload, teaser.teaserPath)
    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    console.error('[scorecard-autoflow] job failed', { leadId, error: message })
    await markFailed(leadId, message)
    return { success: false, error: message }
  }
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

async function deliverTeaser(
  lead: { id: string; name: string; email: string; websiteUrl: string | null },
  payload: V3ReportPayload,
  teaserPath: string
): Promise<void> {
  const appUrl = env.NEXT_PUBLIC_APP_URL || 'https://serviceghost.ai'
  try {
    const sent = await sendScorecardTeaserEmail({
      email: lead.email,
      name: lead.name,
      businessName: payload.businessName,
      website: payload.websiteLabel,
      score: payload.result.scores.total,
      verdict: payload.verdict,
      findings: payload.findings.slice(0, 3).map((f) => f.title),
      teaserUrl: `${appUrl.replace(/\/$/, '')}${teaserPath}`,
      leadId: lead.id,
    })
    if (sent.success) {
      await db
        .update(scorecardV3Reports)
        .set({ teaserEmailSentAt: new Date(), updatedAt: new Date() })
        .where(eq(scorecardV3Reports.leadId, lead.id))
      try {
        await trackServer(
          normalizeEmail(lead.email),
          'teaser_email_sent',
          buildTeaserEmailSentProperties({
            leadId: lead.id,
            domain: payload.websiteLabel,
            trade: payload.trade,
            score: payload.result.scores.total,
            reportCostUsd: payload.costUsd,
          })
        )
      } catch (phErr) {
        console.error('[scorecard-autoflow] teaser_email_sent failed (non-blocking)', {
          leadId: lead.id,
          error: phErr instanceof Error ? phErr.message : 'unknown',
        })
      }
    }
  } catch (err) {
    console.error('[scorecard-autoflow] teaser email failed (non-blocking)', {
      leadId: lead.id,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }

  if (!isGhlSyncEnabled()) return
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
}

export async function drainQueuedJobs(limit = 2): Promise<{ ran: number; errors: string[] }> {
  if (!isScorecardAutoflowEnabled()) return { ran: 0, errors: [] }
  const errors: string[] = []
  let ran = 0
  try {
    const queued = await db
      .select({ leadId: scorecardV3Reports.leadId, status: scorecardV3Reports.status, startedAt: scorecardV3Reports.startedAt })
      .from(scorecardV3Reports)

    const due = queued
      .filter((j) => {
        if (j.status === 'queued') return true
        if (j.status === 'running' && j.startedAt && Date.now() - new Date(j.startedAt).getTime() > STALE_RUNNING_MS) {
          return true
        }
        return false
      })
      .slice(0, limit)

    for (const job of due) {
      const result = await runScorecardJob(job.leadId)
      ran += 1
      if (!result.success && !result.skipped && result.error) errors.push(result.error)
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'drain failed')
  }
  return { ran, errors }
}
