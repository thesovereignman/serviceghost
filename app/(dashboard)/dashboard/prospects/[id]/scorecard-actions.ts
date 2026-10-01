'use server'

import { db } from '@/db'
import { prospectScorecards, prospects } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { socialTotal } from '@/lib/scorecard/social'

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

  smFacebookScore: z.number().int().min(0).max(5).optional().nullable(),
  smFacebookUrl: z.string().optional().nullable(),
  smFacebookEvidence: z.string().optional().nullable(),
  smInstagramScore: z.number().int().min(0).max(5).optional().nullable(),
  smInstagramUrl: z.string().optional().nullable(),
  smInstagramEvidence: z.string().optional().nullable(),
  smYoutubeScore: z.number().int().min(0).max(5).optional().nullable(),
  smYoutubeUrl: z.string().optional().nullable(),
  smYoutubeEvidence: z.string().optional().nullable(),
  smTiktokScore: z.number().int().min(0).max(5).optional().nullable(),
  smTiktokUrl: z.string().optional().nullable(),
  smTiktokEvidence: z.string().optional().nullable(),
  smOverallScore: z.number().int().min(0).max(20).optional().nullable(),
  smGap1Title: z.string().optional().nullable(),
  smGap1Evidence: z.string().optional().nullable(),
  smGap1Fix: z.string().optional().nullable(),
  smGap2Title: z.string().optional().nullable(),
  smGap2Evidence: z.string().optional().nullable(),
  smGap2Fix: z.string().optional().nullable(),
  smGap3Title: z.string().optional().nullable(),
  smGap3Evidence: z.string().optional().nullable(),
  smGap3Fix: z.string().optional().nullable(),

  status: z.enum(['not_started', 'in_progress', 'completed', 'delivered']).optional(),
})

export type ScorecardInput = z.infer<typeof scorecardSchema>

export async function upsertScorecard(input: ScorecardInput) {
  const parsed = scorecardSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Invalid input', issues: parsed.error.issues }
  }

  const data = {
    ...parsed.data,
    smOverallScore: socialTotal(parsed.data),
  }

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
