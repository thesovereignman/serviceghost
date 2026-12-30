import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'
import { timingSafeEqual } from 'node:crypto'
import { db } from '@/db'
import { prospects, prospectScorecards } from '@/db/schema'
import { eq, or, and, sql } from 'drizzle-orm'
import { env } from '@/lib/env'

// TEMP Path A seed — remove after 2026-09-25

/**
 * Path A ops endpoint: migrate prospect_scorecards table + seed three scorecards.
 * 
 * POST /api/ops/path-a-seed
 * Headers: x-app-password (must match APP_PASSWORD env var)
 * Body: JSON array of fill objects (or omit to use defaults)
 * 
 * Each fill object shape:
 * {
 *   prospect: { name, website_url, city, niche, ... },
 *   scorecard: { overall_score, recommended_sku, sku_price, primary_leak, jl_*, ld_*, ... }
 * }
 */

const prospectFillSchema = z.object({
  name: z.string().min(1),
  website_url: z.string().url().optional(),
  city: z.string().min(1),
  niche: z.string().min(1),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
  rating: z.number().optional(),
  review_count: z.number().int().optional(),
})

const scorecardFillSchema = z.object({
  overall_score: z.number().int().min(0).max(100),
  recommended_sku: z.string().min(1),
  sku_price: z.string().min(1),
  primary_leak: z.string().min(1),
  // Job Leak dimensions
  jl_speed_first_impression: z.number().int().min(0).max(10),
  jl_speed_evidence: z.string(),
  jl_phone_tap_to_call: z.number().int().min(0).max(10),
  jl_phone_evidence: z.string(),
  jl_booking_form_capture: z.number().int().min(0).max(10),
  jl_booking_evidence: z.string(),
  jl_after_hours_missed: z.number().int().min(0).max(10),
  jl_after_hours_evidence: z.string(),
  jl_offer_cta: z.number().int().min(0).max(10),
  jl_offer_evidence: z.string(),
  jl_on_site_trust: z.number().int().min(0).max(10),
  jl_on_site_trust_evidence: z.string(),
  jl_follow_up_tracking: z.number().int().min(0).max(10),
  jl_follow_up_evidence: z.string(),
  // Local Dominance dimensions
  ld_maps_gbp: z.number().int().min(0).max(6),
  ld_maps_evidence: z.string(),
  ld_local_pack_keywords: z.number().int().min(0).max(6),
  ld_local_pack_evidence: z.string(),
  ld_nap_consistency: z.number().int().min(0).max(6),
  ld_nap_evidence: z.string(),
  ld_service_geo_pages: z.number().int().min(0).max(6),
  ld_service_geo_evidence: z.string(),
  ld_review_volume_vs_market: z.number().int().min(0).max(6),
  ld_review_evidence: z.string(),
})

const fillSchema = z.object({
  prospect: prospectFillSchema,
  scorecard: scorecardFillSchema,
})

const requestSchema = z.array(fillSchema).min(1).max(10)

// Default fill data (three scorecards)
const DEFAULT_FILLS = [
  {
    prospect: {
      name: 'American Pipelining Solutions',
      website_url: 'https://americanpipelining.com',
      city: 'Phoenix',
      niche: 'Plumbing',
      phone: '(602) 555-0100',
      rating: 4.8,
      review_count: 127,
    },
    scorecard: {
      overall_score: 64,
      recommended_sku: 'Job Capture Launch',
      sku_price: '$4,997',
      primary_leak: 'Mobile speed blocks first impression',
      jl_speed_first_impression: 6,
      jl_speed_evidence: 'Mobile: 2.4s LCP, Desktop: 1.1s',
      jl_phone_tap_to_call: 9,
      jl_phone_evidence: 'Click-to-call in header, sticky on scroll',
      jl_booking_form_capture: 8,
      jl_booking_evidence: 'Form above fold, name+phone+email required',
      jl_after_hours_missed: 7,
      jl_after_hours_evidence: 'No after-hours CTA or voicemail promise',
      jl_offer_cta: 9,
      jl_offer_evidence: '$99 Camera Inspection visible on hero',
      jl_on_site_trust: 8,
      jl_on_site_trust_evidence: 'BBB A+, license #, 15+ reviews displayed',
      jl_follow_up_tracking: 5,
      jl_follow_up_evidence: 'No visible CRM integration or retargeting pixel',
      ld_maps_gbp: 5,
      ld_maps_evidence: 'GBP claimed, 127 reviews, photos current',
      ld_local_pack_keywords: 4,
      ld_local_pack_evidence: 'Ranks for 2/5 tested service+geo queries',
      ld_nap_consistency: 6,
      ld_nap_evidence: 'NAP matches across 4/5 directories',
      ld_service_geo_pages: 4,
      ld_service_geo_evidence: '3 service pages, no geo variants',
      ld_review_volume_vs_market: 5,
      ld_review_evidence: '127 reviews vs market median 89',
    },
  },
  {
    prospect: {
      name: 'Mission Plumbing LLC',
      website_url: 'https://missionplumbingaz.com',
      city: 'Scottsdale',
      niche: 'Plumbing',
      phone: '(480) 555-0200',
      rating: 4.6,
      review_count: 83,
    },
    scorecard: {
      overall_score: 52,
      recommended_sku: 'Job Capture Launch',
      sku_price: '$4,997',
      primary_leak: 'No booking form above fold',
      jl_speed_first_impression: 7,
      jl_speed_evidence: 'Mobile: 1.8s LCP, Desktop: 0.9s',
      jl_phone_tap_to_call: 8,
      jl_phone_evidence: 'Click-to-call present, not sticky',
      jl_booking_form_capture: 4,
      jl_booking_evidence: 'Form buried on /contact, 3-scroll deep',
      jl_after_hours_missed: 5,
      jl_after_hours_evidence: 'Generic "Call Us" CTA, no hours mentioned',
      jl_offer_cta: 6,
      jl_offer_evidence: 'Free quote CTA, no specific dollar hook',
      jl_on_site_trust: 7,
      jl_on_site_trust_evidence: 'License visible, 10 reviews on site',
      jl_follow_up_tracking: 4,
      jl_follow_up_evidence: 'Google Analytics only, no form webhooks',
      ld_maps_gbp: 4,
      ld_maps_evidence: 'GBP claimed, 83 reviews, no posts last 60d',
      ld_local_pack_keywords: 3,
      ld_local_pack_evidence: 'Ranks for 1/5 tested queries',
      ld_nap_consistency: 5,
      ld_nap_evidence: 'NAP matches 3/5 directories, phone varies',
      ld_service_geo_pages: 3,
      ld_service_geo_evidence: '2 service pages, no geo targeting',
      ld_review_volume_vs_market: 4,
      ld_review_evidence: '83 reviews vs market median 89',
    },
  },
  {
    prospect: {
      name: 'YourOwnBPO',
      website_url: 'https://yourownbpo.com',
      city: 'Austin',
      niche: 'Business Services',
      phone: '(512) 555-0300',
      rating: 4.2,
      review_count: 31,
    },
    scorecard: {
      overall_score: 36,
      recommended_sku: 'Website Launch',
      sku_price: '$1,997',
      primary_leak: 'Site loads slow and form is broken',
      jl_speed_first_impression: 3,
      jl_speed_evidence: 'Mobile: 4.2s LCP, Desktop: 2.1s',
      jl_phone_tap_to_call: 5,
      jl_phone_evidence: 'Phone visible but not clickable on mobile',
      jl_booking_form_capture: 2,
      jl_booking_evidence: 'Form throws JS error on submit',
      jl_after_hours_missed: 3,
      jl_after_hours_evidence: 'No after-hours messaging anywhere',
      jl_offer_cta: 4,
      jl_offer_evidence: 'Generic "Learn More" CTA, no offer',
      jl_on_site_trust: 5,
      jl_on_site_trust_evidence: 'No visible credentials or testimonials',
      jl_follow_up_tracking: 3,
      jl_follow_up_evidence: 'No tracking pixels or CRM detected',
      ld_maps_gbp: 3,
      ld_maps_evidence: 'GBP claimed, 31 reviews, sparse photos',
      ld_local_pack_keywords: 2,
      ld_local_pack_evidence: 'No local pack visibility in tested queries',
      ld_nap_consistency: 3,
      ld_nap_evidence: 'NAP inconsistent across directories',
      ld_service_geo_pages: 2,
      ld_service_geo_evidence: '1 services page, no geo pages',
      ld_review_volume_vs_market: 2,
      ld_review_evidence: '31 reviews, well below market median',
    },
  },
]

function constantTimeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  return timingSafeEqual(aBuf, bBuf)
}

async function ensureTableExists() {
  // Create prospect_scorecards table if not exists
  // Also ensure gen_random_uuid is available
  await db.execute(sql`
    CREATE EXTENSION IF NOT EXISTS pgcrypto;
    
    CREATE TABLE IF NOT EXISTS prospect_scorecards (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      prospect_id UUID NOT NULL UNIQUE REFERENCES prospects(id),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
      overall_score INTEGER,
      recommended_sku TEXT,
      sku_price TEXT,
      primary_leak TEXT,
      jl_speed_first_impression INTEGER,
      jl_speed_evidence TEXT,
      jl_phone_tap_to_call INTEGER,
      jl_phone_evidence TEXT,
      jl_booking_form_capture INTEGER,
      jl_booking_evidence TEXT,
      jl_after_hours_missed INTEGER,
      jl_after_hours_evidence TEXT,
      jl_offer_cta INTEGER,
      jl_offer_evidence TEXT,
      jl_on_site_trust INTEGER,
      jl_on_site_trust_evidence TEXT,
      jl_follow_up_tracking INTEGER,
      jl_follow_up_evidence TEXT,
      ld_maps_gbp INTEGER,
      ld_maps_evidence TEXT,
      ld_local_pack_keywords INTEGER,
      ld_local_pack_evidence TEXT,
      ld_nap_consistency INTEGER,
      ld_nap_evidence TEXT,
      ld_service_geo_pages INTEGER,
      ld_service_geo_evidence TEXT,
      ld_review_volume_vs_market INTEGER,
      ld_review_evidence TEXT,
      status TEXT NOT NULL DEFAULT 'not_started'
    );
  `)
}

export async function POST(request: NextRequest) {
  // Check APP_PASSWORD
  if (!env.APP_PASSWORD) {
    return NextResponse.json(
      { error: 'APP_PASSWORD not configured' },
      { status: 503 }
    )
  }

  const authHeader = request.headers.get('x-app-password')
  if (!authHeader || !constantTimeEqual(authHeader, env.APP_PASSWORD)) {
    return NextResponse.json(
      { error: 'unauthorized' },
      { status: 401 }
    )
  }

  // Parse body (use defaults if empty)
  let fills: z.infer<typeof requestSchema>
  try {
    const body = await request.json().catch(() => null)
    if (!body || (Array.isArray(body) && body.length === 0)) {
      fills = DEFAULT_FILLS
    } else {
      const parsed = requestSchema.safeParse(body)
      if (!parsed.success) {
        return NextResponse.json(
          { 
            error: 'invalid_payload',
            details: parsed.error.issues.map(i => ({
              path: i.path.join('.'),
              message: i.message,
            })),
          },
          { status: 400 }
        )
      }
      fills = parsed.data
    }
  } catch {
    fills = DEFAULT_FILLS
  }

  try {
    // 1. Ensure table exists
    await ensureTableExists()

    // 2. Upsert prospects and scorecards
    const results: Array<{ name: string; prospectId: string; scorecardId: string; url: string }> = []

    for (const fill of fills) {
      // Find or create prospect (match on website_url or name+city)
      let prospectId: string

      const existing = await db
        .select({ id: prospects.id })
        .from(prospects)
        .where(
          fill.prospect.website_url
            ? eq(prospects.websiteUrl, fill.prospect.website_url)
            : and(
                eq(prospects.name, fill.prospect.name),
                eq(prospects.city, fill.prospect.city)
              )
        )
        .limit(1)

      if (existing.length > 0) {
        prospectId = existing[0].id
        // Update prospect fields
        await db
          .update(prospects)
          .set({
            name: fill.prospect.name,
            city: fill.prospect.city,
            niche: fill.prospect.niche,
            websiteUrl: fill.prospect.website_url,
            address: fill.prospect.address,
            phone: fill.prospect.phone,
            email: fill.prospect.email,
            rating: fill.prospect.rating?.toString(),
            reviewCount: fill.prospect.review_count,
          })
          .where(eq(prospects.id, prospectId))
      } else {
        // Insert new prospect
        const inserted = await db
          .insert(prospects)
          .values({
            name: fill.prospect.name,
            city: fill.prospect.city,
            niche: fill.prospect.niche,
            websiteUrl: fill.prospect.website_url,
            address: fill.prospect.address,
            phone: fill.prospect.phone,
            email: fill.prospect.email,
            rating: fill.prospect.rating?.toString(),
            reviewCount: fill.prospect.review_count,
            status: 'sourced',
          })
          .returning({ id: prospects.id })
        prospectId = inserted[0].id
      }

      // Upsert scorecard
      const existingScorecard = await db
        .select({ id: prospectScorecards.id })
        .from(prospectScorecards)
        .where(eq(prospectScorecards.prospectId, prospectId))
        .limit(1)

      let scorecardId: string

      if (existingScorecard.length > 0) {
        scorecardId = existingScorecard[0].id
        await db
          .update(prospectScorecards)
          .set({
            overallScore: fill.scorecard.overall_score,
            recommendedSku: fill.scorecard.recommended_sku,
            skuPrice: fill.scorecard.sku_price,
            primaryLeak: fill.scorecard.primary_leak,
            jlSpeedFirstImpression: fill.scorecard.jl_speed_first_impression,
            jlSpeedEvidence: fill.scorecard.jl_speed_evidence,
            jlPhoneTapToCall: fill.scorecard.jl_phone_tap_to_call,
            jlPhoneEvidence: fill.scorecard.jl_phone_evidence,
            jlBookingFormCapture: fill.scorecard.jl_booking_form_capture,
            jlBookingEvidence: fill.scorecard.jl_booking_evidence,
            jlAfterHoursMissed: fill.scorecard.jl_after_hours_missed,
            jlAfterHoursEvidence: fill.scorecard.jl_after_hours_evidence,
            jlOfferCta: fill.scorecard.jl_offer_cta,
            jlOfferEvidence: fill.scorecard.jl_offer_evidence,
            jlOnSiteTrust: fill.scorecard.jl_on_site_trust,
            jlOnSiteTrustEvidence: fill.scorecard.jl_on_site_trust_evidence,
            jlFollowUpTracking: fill.scorecard.jl_follow_up_tracking,
            jlFollowUpEvidence: fill.scorecard.jl_follow_up_evidence,
            ldMapsGbp: fill.scorecard.ld_maps_gbp,
            ldMapsEvidence: fill.scorecard.ld_maps_evidence,
            ldLocalPackKeywords: fill.scorecard.ld_local_pack_keywords,
            ldLocalPackEvidence: fill.scorecard.ld_local_pack_evidence,
            ldNapConsistency: fill.scorecard.ld_nap_consistency,
            ldNapEvidence: fill.scorecard.ld_nap_evidence,
            ldServiceGeoPages: fill.scorecard.ld_service_geo_pages,
            ldServiceGeoEvidence: fill.scorecard.ld_service_geo_evidence,
            ldReviewVolumeVsMarket: fill.scorecard.ld_review_volume_vs_market,
            ldReviewEvidence: fill.scorecard.ld_review_evidence,
            status: 'completed',
            updatedAt: new Date(),
          })
          .where(eq(prospectScorecards.id, scorecardId))
      } else {
        const inserted = await db
          .insert(prospectScorecards)
          .values({
            prospectId,
            overallScore: fill.scorecard.overall_score,
            recommendedSku: fill.scorecard.recommended_sku,
            skuPrice: fill.scorecard.sku_price,
            primaryLeak: fill.scorecard.primary_leak,
            jlSpeedFirstImpression: fill.scorecard.jl_speed_first_impression,
            jlSpeedEvidence: fill.scorecard.jl_speed_evidence,
            jlPhoneTapToCall: fill.scorecard.jl_phone_tap_to_call,
            jlPhoneEvidence: fill.scorecard.jl_phone_evidence,
            jlBookingFormCapture: fill.scorecard.jl_booking_form_capture,
            jlBookingEvidence: fill.scorecard.jl_booking_evidence,
            jlAfterHoursMissed: fill.scorecard.jl_after_hours_missed,
            jlAfterHoursEvidence: fill.scorecard.jl_after_hours_evidence,
            jlOfferCta: fill.scorecard.jl_offer_cta,
            jlOfferEvidence: fill.scorecard.jl_offer_evidence,
            jlOnSiteTrust: fill.scorecard.jl_on_site_trust,
            jlOnSiteTrustEvidence: fill.scorecard.jl_on_site_trust_evidence,
            jlFollowUpTracking: fill.scorecard.jl_follow_up_tracking,
            jlFollowUpEvidence: fill.scorecard.jl_follow_up_evidence,
            ldMapsGbp: fill.scorecard.ld_maps_gbp,
            ldMapsEvidence: fill.scorecard.ld_maps_evidence,
            ldLocalPackKeywords: fill.scorecard.ld_local_pack_keywords,
            ldLocalPackEvidence: fill.scorecard.ld_local_pack_evidence,
            ldNapConsistency: fill.scorecard.ld_nap_consistency,
            ldNapEvidence: fill.scorecard.ld_nap_evidence,
            ldServiceGeoPages: fill.scorecard.ld_service_geo_pages,
            ldServiceGeoEvidence: fill.scorecard.ld_service_geo_evidence,
            ldReviewVolumeVsMarket: fill.scorecard.ld_review_volume_vs_market,
            ldReviewEvidence: fill.scorecard.ld_review_evidence,
            status: 'completed',
          })
          .returning({ id: prospectScorecards.id })
        scorecardId = inserted[0].id
      }

      results.push({
        name: fill.prospect.name,
        prospectId,
        scorecardId,
        url: `https://serviceghost.ai/scorecard/${prospectId}`,
      })
    }

    return NextResponse.json({
      ok: true,
      results,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[path-a-seed] failed', { message, err })
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    )
  }
}
