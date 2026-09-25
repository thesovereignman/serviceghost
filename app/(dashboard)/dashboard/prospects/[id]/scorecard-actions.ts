'use server'

import { db } from '@/db'
import { prospectScorecards, prospects } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { sendScorecardReadyEmail } from '@/lib/leads/notify'
import { isAuthenticated } from '@/lib/auth/password'

const scorecardSchema = z.object({
  prospectId: z.string().uuid(),
  overallScore: z.number().int().min(0).max(100).optional().nullable(),
  recommendedSku: z.string().optional().nullable(),
  skuPrice: z.string().optional().nullable(),
  primaryLeak: z.string().optional().nullable(),

  jlSpeedFirstImpression: z.number().int().min(0).max(10).optional().nullable(),
  jlSpeedEvidence: z.string().optional().nullable(),
  jlPhoneTapToCall: z.number().int().min(0).max(10).optional().nullable(),
  jlPhoneEvidence: z.string().optional().nullable(),
  jlBookingFormCapture: z.number().int().min(0).max(10).optional().nullable(),
  jlBookingEvidence: z.string().optional().nullable(),
  jlAfterHoursMissed: z.number().int().min(0).max(10).optional().nullable(),
  jlAfterHoursEvidence: z.string().optional().nullable(),
  jlOfferCta: z.number().int().min(0).max(10).optional().nullable(),
  jlOfferEvidence: z.string().optional().nullable(),
  jlOnSiteTrust: z.number().int().min(0).max(10).optional().nullable(),
  jlOnSiteTrustEvidence: z.string().optional().nullable(),
  jlFollowUpTracking: z.number().int().min(0).max(10).optional().nullable(),
  jlFollowUpEvidence: z.string().optional().nullable(),

  ldMapsGbp: z.number().int().min(0).max(6).optional().nullable(),
  ldMapsEvidence: z.string().optional().nullable(),
  ldLocalPackKeywords: z.number().int().min(0).max(6).optional().nullable(),
  ldLocalPackEvidence: z.string().optional().nullable(),
  ldNapConsistency: z.number().int().min(0).max(6).optional().nullable(),
  ldNapEvidence: z.string().optional().nullable(),
  ldServiceGeoPages: z.number().int().min(0).max(6).optional().nullable(),
  ldServiceGeoEvidence: z.string().optional().nullable(),
  ldReviewVolumeVsMarket: z.number().int().min(0).max(6).optional().nullable(),
  ldReviewEvidence: z.string().optional().nullable(),

  status: z.enum(['not_started', 'in_progress', 'completed', 'delivered']).optional(),
})


export type ScorecardInput = z.infer<typeof scorecardSchema>

/** The statuses an operator may set; also validated server-side. */
const scorecardStatus = z.enum(['not_started', 'in_progress', 'completed', 'delivered'])

export async function upsertScorecard(input: ScorecardInput) {
  // K5 / Next data-security guide: every server action is reachable by a
  // direct POST, so each one checks the session itself, not only proxy.ts.
  if (!(await isAuthenticated())) {
    return { ok: false, error: 'Unauthorized' }
  }
  const parsed = scorecardSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Invalid input', issues: parsed.error.issues }
  }

  const data = parsed.data

  // Check if prospect exists and is gold/silver
  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, data.prospectId))
    .limit(1)

  if (!prospect) {
    return { ok: false, error: 'Prospect not found' }
  }

  if (prospect.qualificationTier !== 'gold' && prospect.qualificationTier !== 'silver') {
    return { ok: false, error: 'Scorecards only for gold/silver prospects' }
  }

  // Check if scorecard exists
  const [existing] = await db
    .select()
    .from(prospectScorecards)
    .where(eq(prospectScorecards.prospectId, data.prospectId))
    .limit(1)

  const now = new Date()

  if (existing) {
    // Update (exclude prospectId from update)
    const { prospectId, ...updateData } = data
    await db
      .update(prospectScorecards)
      .set({
        ...updateData,
        updatedAt: now,
      })
      .where(eq(prospectScorecards.id, existing.id))
  } else {
    // Insert
    await db.insert(prospectScorecards).values({
      ...data,
      createdAt: now,
      updatedAt: now,
    })
  }

  revalidatePath(`/dashboard/prospects/${data.prospectId}`)
  revalidatePath('/ops/triage')
  return { ok: true }
}

export async function updateScorecardStatus(prospectId: string, status: 'not_started' | 'in_progress' | 'completed' | 'delivered') {
  if (!(await isAuthenticated())) {
    return { ok: false, error: 'Unauthorized' }
  }
  if (!z.string().uuid().safeParse(prospectId).success || !scorecardStatus.safeParse(status).success) {
    return { ok: false, error: 'Invalid input' }
  }
  const [existing] = await db
    .select()
    .from(prospectScorecards)
    .where(eq(prospectScorecards.prospectId, prospectId))
    .limit(1)

  if (!existing) {
    return { ok: false, error: 'Scorecard not found' }
  }

  await db
    .update(prospectScorecards)
    .set({
      status,
      updatedAt: new Date(),
    })
    .where(eq(prospectScorecards.id, existing.id))

  revalidatePath(`/dashboard/prospects/${prospectId}`)
  revalidatePath('/ops/triage')
  return { ok: true }
}

/**
 * Email the private scorecard link to the prospect (Path A: operator-triggered).
 * Requires: prospect has an email on file and a scorecard exists.
 *
 * FOUNDER DECISION 2026-09-25 (docs/email/SES-RULES.md §6 row 1): this button
 * stays enabled and sends without a recorded owner request. See
 * sendScorecardReadyEmail in lib/leads/notify.ts before changing anything here.
 * This action checks the session itself (K5) instead of relying on proxy.ts,
 * and refuses a second send once the scorecard is 'delivered' (set it back to
 * 'completed' to resend) or within 24 hours of the last send.
 */
export async function emailScorecardLink(prospectId: string) {
  if (!(await isAuthenticated())) {
    return { ok: false, error: 'Unauthorized' }
  }
  if (!z.string().uuid().safeParse(prospectId).success) {
    return { ok: false, error: 'Invalid prospect' }
  }

  // Verify prospect exists and has email
  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, prospectId))
    .limit(1)

  if (!prospect) {
    return { ok: false, error: 'Prospect not found' }
  }

  if (!prospect.email) {
    return { ok: false, error: 'Prospect has no email on file' }
  }

  // Verify scorecard exists
  const [scorecard] = await db
    .select()
    .from(prospectScorecards)
    .where(eq(prospectScorecards.prospectId, prospectId))
    .limit(1)

  if (!scorecard) {
    return { ok: false, error: 'No scorecard found for this prospect' }
  }

  if (scorecard.status === 'delivered') {
    return { ok: false, error: 'The scorecard link was already emailed (status is delivered). Set the status back to completed to send it again.' }
  }

  // SES only, through the transport (no Resend fallback, K3).
  const result = await sendScorecardReadyEmail({
    email: prospect.email,
    name: prospect.name,
    prospectId,
  })

  if (!result.success) {
    return { ok: false, error: result.error || 'Email send failed' }
  }

  // Mark the scorecard delivered, which also blocks an accidental second send.
  await db
    .update(prospectScorecards)
    .set({
      status: 'delivered',
      updatedAt: new Date(),
    })
    .where(eq(prospectScorecards.id, scorecard.id))

  revalidatePath(`/dashboard/prospects/${prospectId}`)
  revalidatePath('/ops/triage')
  return { ok: true }
}
