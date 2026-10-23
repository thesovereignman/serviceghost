'use server'

import { z } from 'zod'
import { db } from '@/db'
import { scraperJobs } from '@/db/schema'
import { startGoogleMapsScrape } from '@/lib/apify'
import { eq } from 'drizzle-orm'
import { isAuthenticated } from '@/lib/auth/password'

const sourcingSchema = z.object({
  niche: z
    .string()
    .min(2, 'Niche must be at least 2 characters')
    .max(100)
    .trim(),
  city: z
    .string()
    .min(2, 'City must be at least 2 characters')
    .max(100)
    .trim(),
  maxResults: z
    .number()
    .int()
    .min(5)
    .max(200)
    .optional()
    .default(50),
})

export type SourcingActionResult =
  | { success: true; jobId: string; apifyRunId: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

export async function startSourcingAction(
  formData: unknown
): Promise<SourcingActionResult> {
  if (!(await isAuthenticated())) return { success: false, error: 'Unauthorized' }

  // Validate input
  const parsed = sourcingSchema.safeParse(formData)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Invalid input',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const { niche, city, maxResults } = parsed.data

  // Insert job row in pending state
  const [job] = await db
    .insert(scraperJobs)
    .values({ niche, city, status: 'pending', actorId: 'compass/google-maps-scraper' })
    .returning()

  if (!job) {
    return { success: false, error: 'Failed to create scraper job' }
  }

  const webhookUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/apify-webhook`
  const webhookSecret = process.env.APIFY_WEBHOOK_SECRET

  if (!webhookSecret) {
    await db
      .update(scraperJobs)
      .set({ status: 'failed', error: 'APIFY_WEBHOOK_SECRET not configured' })
      .where(eq(scraperJobs.id, job.id))
    return { success: false, error: 'Server misconfiguration: webhook secret missing' }
  }

  // Start Apify run
  let runResult: { runId: string; datasetId: string }
  try {
    runResult = await startGoogleMapsScrape({
      niche,
      city,
      maxResults,
      webhookUrl,
      webhookSecret,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Apify error'
    console.error('[sourcing] Apify start failed', { jobId: job.id, message, raw: err })

    await db
      .update(scraperJobs)
      .set({ status: 'failed', error: message })
      .where(eq(scraperJobs.id, job.id))

    return { success: false, error: `Apify error: ${message}` }
  }

  // Update job row with run ID and running status
  await db
    .update(scraperJobs)
    .set({ apifyRunId: runResult.runId, status: 'running' })
    .where(eq(scraperJobs.id, job.id))

  return { success: true, jobId: job.id, apifyRunId: runResult.runId }
}
