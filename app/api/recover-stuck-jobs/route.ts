import { NextResponse, type NextRequest } from 'next/server'
import { db } from '@/db'
import { scraperJobs, prospects } from '@/db/schema'
import { and, eq, inArray, isNotNull, lt } from 'drizzle-orm'
import { ApifyClient } from 'apify-client'
import { fetchDatasetItems, normalizePlace } from '@/lib/apify'
import { getPagespeedScore, scoreManyWithLimit } from '@/lib/pagespeed'
import { qualify } from '@/lib/qualification/score'
import { syncQualifiedProspectToGhl } from '@/lib/ghl'

/**
 * Stuck-job recovery cron.
 *
 * Runs every 5 minutes (see vercel.json -> crons). Finds any
 * scraper_jobs in pending|running for more than STUCK_THRESHOLD
 * minutes, polls Apify directly to find the real run state, and
 * reconciles:
 *   - Apify SUCCEEDED → ingest the dataset (same code path as the
 *     webhook), mark job 'succeeded'.
 *   - Apify FAILED / TIMED-OUT / ABORTED → mark job 'failed' with
 *     the Apify status as the error message.
 *   - Apify still RUNNING and our job has been running > MAX_AGE
 *     → mark job 'failed' with 'timed out' (Apify itself imposes
 *     a 1h timeout by default).
 *   - Apify run not found → mark job 'failed' with that note.
 *
 * Auth: requires `Authorization: Bearer ${CRON_SECRET}`. Vercel
 * automatically sets this header on cron requests using the
 * project's `CRON_SECRET` env var.
 *
 * Designed to be idempotent — re-running mid-recovery is safe
 * because we use onConflictDoNothing on prospect inserts.
 */

const STUCK_THRESHOLD_MIN = 10 // a job hasn't checked in for 10+ min
const MAX_AGE_MIN = 90 // jobs older than 90min are presumed dead

function authorized(request: NextRequest): boolean {
  const header = request.headers.get('authorization')
  const expected = `Bearer ${process.env.CRON_SECRET ?? ''}`
  if (!process.env.CRON_SECRET) return false
  return header === expected
}

function getApifyClient(): ApifyClient {
  if (!process.env.APIFY_TOKEN) throw new Error('APIFY_TOKEN not set')
  return new ApifyClient({ token: process.env.APIFY_TOKEN })
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  }

  const now = Date.now()
  const stuckCutoff = new Date(now - STUCK_THRESHOLD_MIN * 60_000)
  const maxAgeCutoff = new Date(now - MAX_AGE_MIN * 60_000)

  const stuckJobs = await db
    .select()
    .from(scraperJobs)
    .where(
      and(
        inArray(scraperJobs.status, ['pending', 'running']),
        lt(scraperJobs.createdAt, stuckCutoff),
        isNotNull(scraperJobs.apifyRunId)
      )
    )
    .limit(20)

  const report = {
    inspected: stuckJobs.length,
    reconciled: 0,
    failed: 0,
    stillRunning: 0,
    errors: [] as { jobId: string; message: string }[],
  }

  if (stuckJobs.length === 0) {
    return NextResponse.json({ ok: true, ...report })
  }

  const client = getApifyClient()

  for (const job of stuckJobs) {
    try {
      // Pull authoritative state from Apify
      const run = await client.run(job.apifyRunId!).get()

      if (!run) {
        await db
          .update(scraperJobs)
          .set({
            status: 'failed',
            error: 'Apify run not found during recovery',
            completedAt: new Date(),
          })
          .where(eq(scraperJobs.id, job.id))
        report.failed++
        continue
      }

      const apifyStatus = run.status

      if (apifyStatus === 'SUCCEEDED') {
        // Re-run the webhook ingest path. Re-entrancy is safe because
        // prospects insert uses onConflictDoNothing on placeId, and
        // qualification overwrites are deterministic.
        const items = await fetchDatasetItems(run.defaultDatasetId)
        const normalized = items
          .map((item) => normalizePlace(item, job.niche, job.city))
          .filter((p) => p.name.length > 0)

        let resultsCount = 0
        if (normalized.length > 0) {
          const seen = new Set<string>()
          const unique = normalized.filter((p) => {
            if (!p.placeId) return true
            if (seen.has(p.placeId)) return false
            seen.add(p.placeId)
            return true
          })

          const topByReviews = [...unique]
            .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
            .slice(0, 3)
          const skipPlaceIds = new Set(
            topByReviews.map((p) => p.placeId).filter(Boolean) as string[]
          )

          const rowsToInsert = unique.map((p) => ({
            ...p,
            scraperJobId: job.id,
            qualificationTier: skipPlaceIds.has(p.placeId ?? '') ? 'skip' : null,
          }))

          const inserted = await db
            .insert(prospects)
            .values(rowsToInsert)
            .onConflictDoNothing({ target: prospects.placeId })
            .returning({
              id: prospects.id,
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

          // Run qualification on newly-inserted rows (skip if no PSI key)
          const withSite = inserted.filter((p) => p.hasWebsite && p.websiteUrl)
          const psi = process.env.PAGESPEED_API_KEY && withSite.length > 0
            ? await scoreManyWithLimit(withSite, (p) => getPagespeedScore(p.websiteUrl!), 3)
            : []
          const psiByProspect = new Map(withSite.map((p, idx) => [p.id, psi[idx]]))

          for (const p of inserted) {
            const psiResult = psiByProspect.get(p.id) ?? {
              mobile: null,
              desktop: null,
              sslValid: null,
            }
            const { score, tier } = qualify({
              rating: p.rating != null ? Number(p.rating) : null,
              reviewCount: p.reviewCount,
              hasWebsite: p.hasWebsite ?? false,
              pagespeedMobile: psiResult.mobile,
              sslValid: psiResult.sslValid,
              yearsOnMap: p.yearsOnMap,
            })
            const finalTier = p.qualificationTier === 'skip' ? 'skip' : tier
            await db
              .update(prospects)
              .set({
                pagespeedMobile: psiResult.mobile,
                pagespeedDesktop: psiResult.desktop,
                sslValid: psiResult.sslValid,
                qualificationScore: score,
                qualificationTier: finalTier,
                status: 'qualified',
              })
              .where(eq(prospects.id, p.id))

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
              console.error('[recover-stuck-jobs] GHL sync failed', {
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

        console.log('[recover-stuck-jobs] reconciled SUCCEEDED', {
          jobId: job.id,
          runId: job.apifyRunId,
          resultsCount,
        })
        report.reconciled++
      } else if (
        apifyStatus === 'FAILED' ||
        apifyStatus === 'ABORTED' ||
        apifyStatus === 'TIMED-OUT' ||
        apifyStatus === 'TIMING-OUT'
      ) {
        await db
          .update(scraperJobs)
          .set({
            status: 'failed',
            error: `Apify status: ${apifyStatus}`,
            completedAt: new Date(),
          })
          .where(eq(scraperJobs.id, job.id))
        console.warn('[recover-stuck-jobs] marked FAILED', {
          jobId: job.id,
          runId: job.apifyRunId,
          apifyStatus,
        })
        report.failed++
      } else if (job.createdAt < maxAgeCutoff) {
        // Apify says still RUNNING but it's been >90min. Apify's own
        // default timeout is 1h; this is dead.
        await db
          .update(scraperJobs)
          .set({
            status: 'failed',
            error: `Apify run stuck at status=${apifyStatus} for >${MAX_AGE_MIN}min`,
            completedAt: new Date(),
          })
          .where(eq(scraperJobs.id, job.id))
        report.failed++
      } else {
        // Apify is still working — leave the job alone for now.
        report.stillRunning++
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      console.error('[recover-stuck-jobs] error for job', { jobId: job.id, message })
      report.errors.push({ jobId: job.id, message })
    }
  }

  return NextResponse.json({ ok: true, ...report })
}

