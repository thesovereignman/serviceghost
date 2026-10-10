'use server'

import { z } from 'zod'
import { db } from '@/db'
import { prospects, aiOutputs } from '@/db/schema'
import { eq, inArray } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { isAuthenticated } from '@/lib/auth/password'
import { generateForManyWithLimit } from '@/lib/ai/generate'
import { scoreProspectPresence } from '@/lib/presence/prospect'
import type { ProspectPromptInput } from '@/lib/ai/prompts'

const generateBulkSchema = z.object({
  prospectIds: z.array(z.string().uuid()).min(1).max(50),
})

export type GenerateBulkResult =
  | { ok: true; successes: number; failures: number }
  | { ok: false; error: string }

/**
 * Bulk-generate AI outreach copy for a list of prospect IDs.
 *
 * Auth-gated. Loads each prospect, runs xAI Grok with concurrency=3 (see
 * generate.ts), upserts into ai_outputs, sets prospects.status='generated'
 * for every successful row.
 *
 * Errors per-prospect are logged and counted; the action itself only
 * throws on auth failure or zod failure — never on per-prospect xAI
 * errors. This way a partial batch still flips the successful rows.
 */
export async function generateBulkAction(
  input: unknown
): Promise<GenerateBulkResult> {
  const parsed = generateBulkSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: 'Invalid input' }
  }

  // Auth check — the proxy enforces it on the page route, but server
  // actions can be invoked from anywhere a session cookie is sent.
  if (!(await isAuthenticated())) {
    return { ok: false, error: 'Unauthorized' }
  }

  const { prospectIds } = parsed.data

  const rows = await db
    .select()
    .from(prospects)
    .where(inArray(prospects.id, prospectIds))

  if (rows.length === 0) {
    return { ok: true, successes: 0, failures: 0 }
  }

  // Map a Prospect row → ProspectPromptInput for the AI call
  const promptInputs: (ProspectPromptInput & { _id: string })[] = rows.map((p) => {
    const presence = scoreProspectPresence(p)

    return {
      _id: p.id,
      name: p.name,
      niche: p.niche,
      city: p.city,
      address: p.address,
      rating: p.rating != null ? Number(p.rating) : null,
      reviewCount: p.reviewCount,
      websiteUrl: p.websiteUrl,
      hasWebsite: p.hasWebsite ?? false,
      pagespeedMobile: p.pagespeedMobile,
      pagespeedDesktop: p.pagespeedDesktop,
      sslValid: p.sslValid,
      qualificationScore: p.qualificationScore,
      qualificationTier: p.qualificationTier,
      presenceScore: presence.score,
      recommendedPackage: presence.packageLabel,
      primaryRevenueLeak: presence.primaryRevenueLeak,
      presenceSignals: presence.signals,
      yearsOnMap: p.yearsOnMap,
      standoutReviewQuote: p.standoutReviewQuote,
      uniqueAngle: p.uniqueAngle,
    }
  })

  const { successes, failures, totalCostUsd } = await generateForManyWithLimit(
    promptInputs,
    async (prospect, outcome) => {
      if (!outcome.ok) {
        console.error('[generateBulkAction] failed for prospect', {
          id: prospect._id,
          name: prospect.name,
          error: outcome.error,
        })
        return
      }

      const { data, model, cost_usd } = outcome

      // Upsert into ai_outputs by prospectId (unique constraint).
      await db
        .insert(aiOutputs)
        .values({
          prospectId: prospect._id,
          model,
          diagnosis: data.diagnosis,
          siteBrief: data.site_brief,
          coldSubject: data.cold_subject,
          coldMessage: data.cold_message,
          followUp1: data.follow_up_1,
          followUp2: data.follow_up_2,
          userEdited: false,
          userEdits: null,
        })
        .onConflictDoUpdate({
          target: aiOutputs.prospectId,
          set: {
            model,
            diagnosis: data.diagnosis,
            siteBrief: data.site_brief,
            coldSubject: data.cold_subject,
            coldMessage: data.cold_message,
            followUp1: data.follow_up_1,
            followUp2: data.follow_up_2,
            userEdited: false,
            userEdits: null,
          },
        })

      await db
        .update(prospects)
        .set({ status: 'generated' })
        .where(eq(prospects.id, prospect._id))
    },
    3
  )

  console.log('[generateBulkAction] bulk generate complete', {
    successes,
    failures,
    totalCostUsd: totalCostUsd.toFixed(4),
  })

  revalidatePath('/dashboard/prospects')
  revalidatePath('/dashboard')

  return { ok: true, successes, failures }
}
