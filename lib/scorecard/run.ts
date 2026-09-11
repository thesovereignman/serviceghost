import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { leads, scorecardRuns } from '@/db/schema'
import { env } from '@/lib/env'
import { captureServerEvent } from '@/lib/analytics/posthog-server'
import { collectHtmlEvidence } from './collect-html'
import { collectDataForSeoEvidence } from './collect-dataforseo'
import { getPagespeedScore } from '@/lib/pagespeed'
import { generateScorecardArtifacts } from './generate'
import { evaluateQualityGate, shouldHold } from './quality-gate'
import { sendScorecardTeaser, notifyScorecardHeld } from './send-teaser'
import type { ScorecardEvidence } from './types'

export async function enqueueScorecardRun(leadId: string): Promise<string | null> {
  const [run] = await db
    .insert(scorecardRuns)
    .values({ leadId, status: 'queued' })
    .returning({ id: scorecardRuns.id })

  return run?.id ?? null
}

async function collectEvidence(websiteUrl: string): Promise<ScorecardEvidence> {
  const [html, pagespeed, dataforseo] = await Promise.all([
    collectHtmlEvidence(websiteUrl),
    getPagespeedScore(websiteUrl),
    collectDataForSeoEvidence(websiteUrl),
  ])

  return {
    collectedAt: new Date().toISOString(),
    websiteUrl,
    html,
    pagespeed,
    dataforseo,
  }
}

export async function processScorecardRun(runId: string): Promise<void> {
  const [run] = await db.select().from(scorecardRuns).where(eq(scorecardRuns.id, runId)).limit(1)
  if (!run) {
    console.error('[scorecard] run not found', runId)
    return
  }

  if (run.status === 'sent') return

  const [lead] = await db.select().from(leads).where(eq(leads.id, run.leadId)).limit(1)
  if (!lead?.websiteUrl) {
    await db
      .update(scorecardRuns)
      .set({
        status: 'failed',
        error: 'Lead missing website URL',
        updatedAt: new Date(),
      })
      .where(eq(scorecardRuns.id, runId))
    return
  }

  await db
    .update(scorecardRuns)
    .set({ status: 'collecting', updatedAt: new Date() })
    .where(eq(scorecardRuns.id, runId))

  try {
    const evidence = await collectEvidence(lead.websiteUrl)
    const generation = await generateScorecardArtifacts(evidence, lead.name, lead.email)

    const autoSend = env.SCORECARD_AUTO_SEND === 'true'
    const hasPagespeed =
      evidence.pagespeed.mobile !== null || evidence.pagespeed.desktop !== null
    const qualityFlags = evaluateQualityGate(
      evidence.html,
      generation.leaks,
      hasPagespeed,
      autoSend
    )

    const hold = shouldHold(qualityFlags)
    const status = hold ? 'held' : 'drafted'

    await db
      .update(scorecardRuns)
      .set({
        status,
        evidence,
        scores: generation.scores,
        leaks: generation.leaks,
        recommendedSku: generation.recommendedSku,
        teaserHtml: generation.teaserHtml,
        pitchMd: generation.pitchMd,
        playbookMd: generation.playbookMd,
        qualityFlags,
        updatedAt: new Date(),
        error: null,
      })
      .where(eq(scorecardRuns.id, runId))

    try {
      await captureServerEvent(lead.email.toLowerCase(), 'scorecard_drafted', {
        run_id: runId,
        overall: generation.scores.overall,
        status,
      })
    } catch (err) {
      console.error('[scorecard] posthog drafted failed', err)
    }

    if (hold) {
      try {
        await captureServerEvent(lead.email.toLowerCase(), 'scorecard_held', {
          run_id: runId,
          reasons: qualityFlags.reasons.join('; '),
        })
      } catch (err) {
        console.error('[scorecard] posthog held failed', err)
      }
      await notifyScorecardHeld(lead, runId, qualityFlags.reasons)
      return
    }

    if (autoSend && !qualityFlags.autoSendBlocked) {
      await sendTeaserForRun(runId)
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[scorecard] process failed', runId, message)
    await db
      .update(scorecardRuns)
      .set({
        status: 'failed',
        error: message,
        updatedAt: new Date(),
      })
      .where(eq(scorecardRuns.id, runId))
  }
}

export async function sendTeaserForRun(runId: string): Promise<{ ok: boolean; error?: string }> {
  const [run] = await db.select().from(scorecardRuns).where(eq(scorecardRuns.id, runId)).limit(1)
  if (!run?.teaserHtml) return { ok: false, error: 'No teaser HTML' }

  const [lead] = await db.select().from(leads).where(eq(leads.id, run.leadId)).limit(1)
  if (!lead) return { ok: false, error: 'Lead not found' }

  const overall =
    typeof run.scores === 'object' &&
    run.scores !== null &&
    'overall' in (run.scores as Record<string, unknown>)
      ? Number((run.scores as { overall: number }).overall)
      : 0

  const result = await sendScorecardTeaser(lead, run.teaserHtml, overall)
  if (!result.ok) {
    await db
      .update(scorecardRuns)
      .set({
        status: 'failed',
        error: result.error,
        updatedAt: new Date(),
      })
      .where(eq(scorecardRuns.id, runId))
    return result
  }

  await db
    .update(scorecardRuns)
    .set({ status: 'sent', updatedAt: new Date() })
    .where(eq(scorecardRuns.id, runId))

  try {
    await captureServerEvent(lead.email.toLowerCase(), 'scorecard_sent', {
      run_id: runId,
      overall,
    })
  } catch (err) {
    console.error('[scorecard] posthog sent failed', err)
  }

  return { ok: true }
}

export async function holdScorecardRun(runId: string): Promise<void> {
  await db
    .update(scorecardRuns)
    .set({ status: 'held', updatedAt: new Date() })
    .where(eq(scorecardRuns.id, runId))
}

export async function retryScorecardRun(runId: string): Promise<void> {
  await db
    .update(scorecardRuns)
    .set({
      status: 'queued',
      error: null,
      updatedAt: new Date(),
    })
    .where(eq(scorecardRuns.id, runId))
  await processScorecardRun(runId)
}

/** CLI / dry-run without DB */
export async function runScorecardDryRun(
  websiteUrl: string,
  ownerName = 'Owner',
  ownerEmail = 'owner@example.com'
) {
  const evidence = await collectEvidence(websiteUrl)
  const generation = await generateScorecardArtifacts(evidence, ownerName, ownerEmail)
  const autoSend = env.SCORECARD_AUTO_SEND === 'true'
  const hasPagespeed =
    evidence.pagespeed.mobile !== null || evidence.pagespeed.desktop !== null
  const qualityFlags = evaluateQualityGate(
    evidence.html,
    generation.leaks,
    hasPagespeed,
    autoSend
  )

  return { evidence, generation, qualityFlags }
}
