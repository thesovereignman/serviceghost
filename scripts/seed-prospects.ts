/**
 * One-off prospect seed.
 *
 * Run when the user wants real data in the dashboard before they've
 * fully set up Supabase Auth / Apify webhook config — bypasses the
 * deployed sourcing → webhook → ingest path and pushes a fixed batch
 * directly into the DB via the same normalize/qualify code paths that
 * production uses.
 *
 * Run:
 *   node --env-file=.env.local --import=tsx scripts/seed-prospects.ts
 *
 * Idempotent — onConflictDoNothing on placeId means re-running is safe.
 *
 * Source data was scraped on 2026-05-09 via Apify MCP for the
 * "florist in Madison WI" search — 5 results from the
 * compass/crawler-google-places actor. The Apify run + dataset IDs are
 * stored on the scraper_jobs row so the Jobs UI can deep-link to the
 * real Apify console run.
 */

// Env is loaded by `node --env-file=.env.local` flag — see Run section below.
// We can't loadEnvFile() at runtime because ESM hoists imports, so db/index.ts
// reads DATABASE_URL before any code in this file runs.

import { db } from '@/db'
import { scraperJobs, prospects } from '@/db/schema'
import { eq, sql } from 'drizzle-orm'
import { normalizePlace } from '@/lib/apify'
import { qualify } from '@/lib/qualification/score'
import { getPagespeedScore, scoreManyWithLimit } from '@/lib/pagespeed'
import type { ApifyPlaceResult } from '@/types'

const NICHE = 'florist'
const CITY = 'Madison WI'
const APIFY_RUN_ID = 'ZXvpWFuVXSQSQVbeq'
const ACTOR_ID = 'compass/crawler-google-places'

const APIFY_RESULTS: ApifyPlaceResult[] = [
  {
    placeId: 'ChIJM9RXRAavB4gRwVVDwLB6m4g',
    title: "Felly's Flowers",
    address: '7858 Mineral Point Rd, Madison, WI 53717',
    phone: '(608) 833-1941',
    website: 'http://www.fellys.com/',
    reviewsCount: 61,
    categoryName: 'Florist',
  },
  {
    placeId: 'ChIJKSnHV4pUBogRZy8P8pxeuiM',
    title: "Naly's Floral Shop",
    address: '1203 N Sherman Ave, Madison, WI 53704',
    phone: '(608) 467-6610',
    website: 'https://nalysfloralshop.com/',
    reviewsCount: 1229,
    categoryName: 'Florist',
  },
  {
    placeId: 'ChIJXwqDtPWsB4gRMiWHYDC6h9Q',
    title: "Felly's Flowers",
    address: '5602 University Ave, Madison, WI 53705',
    phone: '(608) 231-2404',
    website: 'http://www.fellys.com/',
    reviewsCount: 62,
    categoryName: 'Florist',
  },
  {
    placeId: 'ChIJH9rqSVyuB4gRXUFj_HnkdYc',
    title: 'Dried Flowers Forever',
    address: '633 Struck St Suite 1, Madison, WI 53719',
    website: 'http://driedflowersforever.com/',
    reviewsCount: 66,
    categoryName: 'Florist',
  },
  {
    placeId: 'ChIJf6mmthytB4gR6a4CRtTV4PI',
    title: "Metcalfe's Floral Studio",
    address: '726 N Midvale Blvd, Madison, WI 53705',
    phone: '(608) 238-3838',
    website: 'https://metcalfesfloralstudio.com/',
    reviewsCount: 37,
    categoryName: 'Florist',
  },
]

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL not set — populate .env.local first')
  }

  console.log(`[seed] inserting scraper_jobs row for run ${APIFY_RUN_ID}…`)

  // Upsert the synthetic job by apifyRunId — re-running the seed shouldn't
  // create dupes.
  const [job] = await db
    .insert(scraperJobs)
    .values({
      apifyRunId: APIFY_RUN_ID,
      actorId: ACTOR_ID,
      niche: NICHE,
      city: CITY,
      status: 'succeeded',
      resultsCount: APIFY_RESULTS.length,
      completedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: scraperJobs.apifyRunId,
      set: {
        status: 'succeeded',
        resultsCount: APIFY_RESULTS.length,
        completedAt: new Date(),
      },
    })
    .returning()

  if (!job) throw new Error('Failed to upsert scraper job')
  console.log(`[seed] job ${job.id}`)

  // Normalize + dedupe
  const normalized = APIFY_RESULTS.map((item) => normalizePlace(item, NICHE, CITY)).filter(
    (p) => p.name.length > 0
  )

  // Top-3-skip rule (per CLAUDE.md): the most-reviewed places are
  // "already crushing it" and skipped regardless of computed score.
  const topByReviews = [...normalized]
    .sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0))
    .slice(0, 3)
  const skipPlaceIds = new Set(topByReviews.map((p) => p.placeId).filter(Boolean) as string[])

  const rowsToInsert = normalized.map((p) => ({
    ...p,
    scraperJobId: job.id,
    qualificationTier: skipPlaceIds.has(p.placeId ?? '') ? 'skip' : null,
  }))

  console.log(`[seed] inserting ${rowsToInsert.length} prospects…`)
  const inserted = await db
    .insert(prospects)
    .values(rowsToInsert)
    .onConflictDoNothing({ target: prospects.placeId })
    .returning({
      id: prospects.id,
      placeId: prospects.placeId,
      websiteUrl: prospects.websiteUrl,
      rating: prospects.rating,
      reviewCount: prospects.reviewCount,
      hasWebsite: prospects.hasWebsite,
      yearsOnMap: prospects.yearsOnMap,
      qualificationTier: prospects.qualificationTier,
    })

  console.log(`[seed] inserted ${inserted.length} new (others were dupes)`)

  // PageSpeed pass — only if PAGESPEED_API_KEY is set.
  let psiResults: Awaited<ReturnType<typeof scoreManyWithLimit>> = []
  const withSite = inserted.filter((p) => p.hasWebsite && p.websiteUrl)
  if (process.env.PAGESPEED_API_KEY && withSite.length > 0) {
    console.log(`[seed] scoring ${withSite.length} websites via PSI (concurrency=3)…`)
    psiResults = await scoreManyWithLimit(withSite, (p) => getPagespeedScore(p.websiteUrl!), 3)
  } else {
    console.log('[seed] PAGESPEED_API_KEY not set — skipping PSI, scores will use review/rating signals only')
  }

  const psiByProspect = new Map<string, (typeof psiResults)[number]>()
  withSite.forEach((p, idx) => {
    psiByProspect.set(p.id, psiResults[idx])
  })

  // Qualify + persist
  const tierCounts = { gold: 0, silver: 0, skip: 0 }
  for (const p of inserted) {
    const psi = psiByProspect.get(p.id) ?? { mobile: null, desktop: null, sslValid: null }

    const { score, tier } = qualify({
      rating: p.rating != null ? Number(p.rating) : null,
      reviewCount: p.reviewCount,
      hasWebsite: p.hasWebsite ?? false,
      pagespeedMobile: psi.mobile,
      sslValid: psi.sslValid,
      yearsOnMap: p.yearsOnMap,
    })

    const finalTier = p.qualificationTier === 'skip' ? 'skip' : tier
    tierCounts[finalTier]++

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
  }

  console.log('[seed] done.')
  console.log(`[seed] tier breakdown: gold=${tierCounts.gold} silver=${tierCounts.silver} skip=${tierCounts.skip}`)

  // Final read-back so the operator can see the result
  const finalRows = await db
    .select({
      name: prospects.name,
      score: prospects.qualificationScore,
      tier: prospects.qualificationTier,
      status: prospects.status,
      reviews: prospects.reviewCount,
    })
    .from(prospects)
    .where(eq(prospects.scraperJobId, job.id))
    .orderBy(sql`${prospects.qualificationScore} DESC NULLS LAST`)

  console.log('[seed] rows:')
  console.table(finalRows)

  process.exit(0)
}

main().catch((err) => {
  console.error('[seed] failed', err)
  process.exit(1)
})
