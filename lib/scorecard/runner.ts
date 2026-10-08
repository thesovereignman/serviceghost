/**
 * Automatic Scorecard Runner — Orchestrates v2 Pipeline for Assessment Leads
 * 
 * Kicks off when an assessment form is submitted (if SCORECARD_AUTOFLOW_ENABLED=true).
 * Runs the full v2 pipeline with DataForSEO, generates a teaser, syncs to GHL.
 * 
 * Cost tracking: DataForSEO calls are metered; runner caps per-lead spend and logs costs.
 */

import { db } from '@/db'
import { leads } from '@/db/schema'
import { eq } from 'drizzle-orm'
import type { UltimateScorecardResult } from './types'
import { buildTeaser, formatTeaserForGHL } from './teaser'
import { upsertContact, addTags, isGhlSyncEnabled } from '@/lib/ghl/client'
import { env } from '@/lib/env'

interface RunScorecardJobParams {
  leadId: string
  website: string
  city?: string
  trade?: string
}

interface RunResult {
  success: boolean
  error?: string
  result?: UltimateScorecardResult
}

/**
 * Check if the auto-scorecard flow is enabled
 */
export function isAutoScorecardEnabled(): boolean {
  return env.SCORECARD_AUTOFLOW_ENABLED === 'true'
}

/**
 * Check if DataForSEO credentials are configured
 */
export function hasDataForSEOCreds(): boolean {
  return Boolean(env.DATAFORSEO_LOGIN && env.DATAFORSEO_PASSWORD)
}

/**
 * Run the scorecard pipeline for a lead (idempotent, safe to retry)
 */
export async function runScorecardJob(params: RunScorecardJobParams): Promise<RunResult> {
  const { leadId, website, city, trade } = params

  // Check if already completed or running
  const [lead] = await db
    .select()
    .from(leads)
    .where(eq(leads.id, leadId))
    .limit(1)

  if (!lead) {
    return { success: false, error: 'Lead not found' }
  }

  if (lead.scorecardJobStatus === 'ready') {
    console.log(`[scorecard-runner] Lead ${leadId} already has completed scorecard`)
    return { success: true, result: lead.scorecardV2Result as UltimateScorecardResult }
  }

  if (lead.scorecardJobStatus === 'running') {
    console.log(`[scorecard-runner] Lead ${leadId} scorecard job already running`)
    return { success: false, error: 'Job already running' }
  }

  // Mark as running
  await db
    .update(leads)
    .set({
      scorecardJobStatus: 'running',
      scorecardJobStartedAt: new Date(),
      scorecardJobError: null,
    })
    .where(eq(leads.id, leadId))

  try {
    // Check if DataForSEO is available
    if (!hasDataForSEOCreds()) {
      throw new Error(
        'DataForSEO credentials not configured (DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD). ' +
        'Set them in Vercel env to enable live scorecard generation.'
      )
    }

    // TODO: Run the actual v2 pipeline here
    // For now, we'll throw an error to indicate this needs DataForSEO
    // In the real implementation, we would:
    // 1. Call DataForSEO APIs (Maps, GBP, Reviews, AI Overview, etc.)
    // 2. Parse responses with lib/scorecard/parsers/*
    // 3. Score with lib/scorecard/scoring.ts
    // 4. Return UltimateScorecardResult
    
    // Placeholder error for now
    throw new Error(
      'Pipeline implementation pending — needs DataForSEO integration. ' +
      'The v2 pipeline (lib/scorecard/pipeline-real.ts) currently runs on fixtures only. ' +
      'Live API calls require: (1) domain → city/trade mapping, (2) API orchestration, ' +
      '(3) cost tracking. See docs/scorecard-autoflow/PIPELINE-INTEGRATION.md (to be written).'
    )

    // After pipeline completes, store result and build teaser
    // const result: UltimateScorecardResult = await runV2Pipeline({ ... })
    // await storeScorecardResult(leadId, result)
    // await syncTeaserToGHL(lead, result)
    
    // return { success: true, result }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error(`[scorecard-runner] Failed for lead ${leadId}:`, error)

    // Mark as failed
    await db
      .update(leads)
      .set({
        scorecardJobStatus: 'failed',
        scorecardJobCompletedAt: new Date(),
        scorecardJobError: errorMessage,
      })
      .where(eq(leads.id, leadId))

    return { success: false, error: errorMessage }
  }
}

/**
 * Store the completed scorecard result on the lead
 */
async function storeScorecardResult(
  leadId: string,
  result: UltimateScorecardResult
): Promise<void> {
  await db
    .update(leads)
    .set({
      scorecardJobStatus: 'ready',
      scorecardJobCompletedAt: new Date(),
      scorecardV2Result: result as any, // jsonb
    })
    .where(eq(leads.id, leadId))

  console.log(`[scorecard-runner] Stored result for lead ${leadId}`)
}

/**
 * Sync teaser to GoHighLevel (custom fields + tag)
 */
async function syncTeaserToGHL(
  lead: { id: string; name: string; email: string; websiteUrl: string | null },
  result: UltimateScorecardResult
): Promise<void> {
  if (!isGhlSyncEnabled()) {
    console.log(`[scorecard-runner] GHL sync disabled, skipping teaser sync for lead ${lead.id}`)
    return
  }

  const bookingLink = env.GHL_BOOKING_LINK
  const teaser = buildTeaser(result, bookingLink)
  const ghlFields = formatTeaserForGHL(teaser)

  try {
    // Upsert contact with teaser fields
    const contact = await upsertContact({
      name: lead.name,
      email: lead.email,
      website: lead.websiteUrl ?? undefined,
      customFields: [
        { key: 'sg_scorecard_score', fieldValue: ghlFields.sg_scorecard_score },
        { key: 'sg_scorecard_grade', fieldValue: ghlFields.sg_scorecard_grade },
        { key: 'sg_scorecard_primary_leak', fieldValue: ghlFields.sg_scorecard_primary_leak },
        { key: 'sg_scorecard_finding_1', fieldValue: ghlFields.sg_scorecard_finding_1 },
        { key: 'sg_scorecard_finding_2', fieldValue: ghlFields.sg_scorecard_finding_2 },
        { key: 'sg_scorecard_finding_3', fieldValue: ghlFields.sg_scorecard_finding_3 },
        { key: 'sg_booking_link', fieldValue: ghlFields.sg_booking_link },
        { key: 'hub_lead_id', fieldValue: lead.id },
      ],
    })

    if (!contact?.id) {
      throw new Error('GHL upsert returned no contact id')
    }

    // Add trigger tag for GHL workflow
    await addTags(contact.id, ['sg-scorecard-teaser-ready'])

    console.log(
      `[scorecard-runner] Synced teaser to GHL for lead ${lead.id} (contact ${contact.id})`
    )
  } catch (error) {
    // Log but don't fail the job — scorecard is still complete
    console.error(`[scorecard-runner] GHL sync failed for lead ${lead.id}:`, error)
  }
}
