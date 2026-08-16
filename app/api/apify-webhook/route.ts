import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { timingSafeEqual } from 'node:crypto'
import { db } from '@/db'
import { scraperJobs, prospects } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { fetchDatasetItems, normalizePlace } from '@/lib/apify'
import { getPagespeedScore, scoreManyWithLimit } from '@/lib/pagespeed'
import { qualify } from '@/lib/qualification/score'
import { syncQualifiedProspectToGhl } from '@/lib/ghl'

/**
 * Apify webhook receiver.
 *
 * Apify is configured (in lib/apify/index.ts) to POST a JSON payload matching
 * the schema below for ACTOR.RUN.SUCCEEDED and ACTOR.RUN.FAILED events.
 *
 * Flow:
 *   1. Validate shared-secret in constant time. 401 on mismatch.
 *   2. Look up the scraper_jobs row by apifyRunId. If missing, the
 *      sourcing action's `update set apify_run_id=...` may not have
 *      committed yet (sub-second race). Wait 1s, retry once. If still
 *      missing, log + 202 deferred.
 *   3. SUCCEEDED: fetch dataset, dedupe by placeId, insert prospects,
 *      mark top 3 by reviewCount as tier='skip', update the job row.
 *   4. FAILED: update the job row with error, no prospects inserted.
 *
 * Apify retries on 5xx; we return 200/202 even on logic errors to avoid
 * retry storms — failures are logged for manual recovery.
 */

const payloadSchema = z.object({
  eventType: z.enum(['ACTOR.RUN.SUCCEEDED', 'ACTOR.RUN.FAILED']),
  runId: z.string().min(1),
  datasetId: z.string().optional().default(''),
  actorId: z.string().optional(),
  secret: z.string().min(1),
})

function constantTimeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

async function findJobByRunId(runId: string) {
  const rows = await db
    .select()
    .from(scraperJobs)
    .where(eq(scraperJobs.apifyRunId, runId))
    .limit(1)
  return rows[0]
}

export async function POST(request: NextRequest) {
  let payload: z.infer<typeof payloadSchema>
  try {
    const body = (await request.json()) as unknown
    const parsed = payloadSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'invalid_payload' }, { status: 400 })
    }
    payload = parsed.data
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  // Signature check (constant-time)
  const expected = process.env.APIFY_WEBHOOK_SECRET
  if (!expected || !constantTimeEqual(payload.secret, expected)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  // Race-window retry: the sourcing action may not yet have written
  // apifyRunId. One 1s retry covers the typical sub-second gap.
  let job = await findJobByRunId(payload.runId)
  if (!job) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    job = await findJobByRunId(payload.runId)
  }
  if (!job) {
    console.warn('[apify-webhook] no job found for runId', { runId: payload.runId })
    return NextResponse.json({ deferred: true }, { status: 202 })
  }

  try {
    if (payload.eventType === 'ACTOR.RUN.FAILED') {
      await db
        .update(scraperJobs)
        .set({
          status: 'failed',
          error: 'Apify run failed (see Apify console)',
          completedAt: new Date(),
        })
        .where(eq(scraperJobs.id, job.id))

      console.error('[apify-webhook] run failed', { jobId: job.id, runId: payload.runId })
      return NextResponse.json({ ok: true, status: 'failed' })
    }

    // SUCCEEDED branch — ingest the dataset
    if (!payload.datasetId) {
      await db
        .update(scraperJobs)
        .set({
          status: 'failed',
          error: 'Webhook missing datasetId',
          completedAt: new Date(),
        })
        .where(eq(scraperJobs.id, job.id))
      return NextResponse.json({ ok: true, status: 'failed' })
    }

    const items = await fetchDatasetItems(payload.datasetId)
    const normalized = items
      .map((item) => normalizePlace(item, job.niche, job.city))
      .filter((p) => p.name.length > 0)

    let resultsCount = 0

    if (normalized.length > 0) {
      // Dedupe by placeId within the batch (Apify can return dupes)
      const seen = new Set<string>()
      const unique = normalized.filter((p) => {
        if (!p.placeId) return true // keep place-id-less rows; they're rare
        if (seen.has(p.placeId)) return false
        seen.add(p.placeId)
        return true
      })

      // Top-3-skip: per CLAUDE.md, the top 3 by review count are
      // already-crushing-it businesses — mark them skip regardless of score.
      const sortedByReviews = [...unique].sort(
        (a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0)
      )
      const skipPlaceIds = new Set(
        sortedByReviews.slice(0, 3).map((p) => p.placeId).filter(Boolean) as string[]
      )

      const rowsToInsert = unique.map((p) => ({
        ...p,
        scraperJobId: job.id,
        qualificationTier: skipPlaceIds.has(p.placeId ?? '') ? 'skip' : null,
      }))

      // onConflictDoNothing on placeId — a business might be re-scraped from
      // a later run and we don't want duplicates clobbering existing edits.
      const inserted = await db
        .insert(prospects)
        .values(rowsToInsert)
        .onConflictDoNothing({ target: prospects.placeId })
        .returning({
          id: prospects.id,
          placeId: prospects.placeId,
          name: prospects.name,
          phone: prospects.phone,
          email: prospects.email,
          address: prospects.address,
          city: prospects.city,
          niche: prospects.niche,
          websiteUrl: prospects.websiteUrl,
          rating: prospects.rating,
          reviewCount: prospects.reviewCount,
          hasWebsite: prospects.hasWebsite,
          yearsOnMap: prospects.yearsOnMap,
          qualificationTier: prospects.qualificationTier,
        })

      resultsCount = inserted.length

      // ---------------------------------------------------------------
      // Qualification pass: PageSpeed for prospects with a website,
      // then compute score + tier for ALL inserted prospects.
      //
      // Runs inline inside the webhook with concurrency=3 so the PSI API
      // doesn't get hammered. ~50 prospects → ~30–60s. Watch the
      // vercel.json maxDuration=60. If we start blowing budget, split
      // this into a /api/qualify-pending Vercel cron route.
      // ---------------------------------------------------------------

      const withSite = inserted.filter((p) => p.hasWebsite && p.websiteUrl)
      const psiResults = withSite.length
        ? await scoreManyWithLimit(withSite, (p) => getPagespeedScore(p.websiteUrl!), 3)
        : []
      const psiByPlace = new Map<string, typeof psiResults[number]>()
      withSite.forEach((p, idx) => {
        psiByPlace.set(p.id, psiResults[idx])
      })

      // Update each prospect with PSI + qualification result. Sequential
      // to keep things predictable; 50 small UPDATEs over the same
      // pooled connection are fine.
      for (const p of inserted) {
        const psi = psiByPlace.get(p.id) ?? { mobile: null, desktop: null, sslValid: null }

        const { score, tier } = qualify({
          rating: p.rating != null ? Number(p.rating) : null,
          reviewCount: p.reviewCount,
          hasWebsite: p.hasWebsite ?? false,
          pagespeedMobile: psi.mobile,
          sslValid: psi.sslValid,
          yearsOnMap: p.yearsOnMap,
        })

        // Top-3-skip already won the tier; don't overwrite it.
        const finalTier = p.qualificationTier === 'skip' ? 'skip' : tier

        await db
          .update(prospects)
          .set({
            pagespeedMobile: psi.mobile,
            pagespeedDesktop: psi.desktop,
            sslValid: psi.sslValid,
            qualificationScore: score,
            qualificationTier: finalTier,
            status: 'qualified',
          })
          .where(eq(prospects.id, p.id))

        // Fire-and-forget Gold/Silver → SG sales GHL (never block webhook on CRM).
        void syncQualifiedProspectToGhl({
          id: p.id,
          name: p.name,
          phone: p.phone,
          email: p.email,
          address: p.address,
          city: p.city,
          niche: p.niche,
          websiteUrl: p.websiteUrl,
          qualificationScore: score,
          qualificationTier: finalTier,
        }).catch((err) => {
          console.error('[apify-webhook] GHL sync failed', {
            prospectId: p.id,
            message: err instanceof Error ? err.message : String(err),
          })
        })
      }
    }

    await db
      .update(scraperJobs)
      .set({
        status: 'succeeded',
        resultsCount,
        completedAt: new Date(),
      })
      .where(eq(scraperJobs.id, job.id))

    console.log('[apify-webhook] ingested', {
      jobId: job.id,
      runId: payload.runId,
      resultsCount,
      raw: items.length,
    })

    return NextResponse.json({ ok: true, status: 'succeeded', resultsCount })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[apify-webhook] ingestion failed', {
      jobId: job.id,
      runId: payload.runId,
      message,
      raw: err,
    })

    await db
      .update(scraperJobs)
      .set({
        status: 'failed',
        error: `Ingestion failed: ${message}`,
        completedAt: new Date(),
      })
      .where(eq(scraperJobs.id, job.id))

    return NextResponse.json({ ok: false, error: message }, { status: 200 })
  }
}

