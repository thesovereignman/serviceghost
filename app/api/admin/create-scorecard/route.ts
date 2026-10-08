import { NextResponse } from 'next/server'
import { db } from '@/db'
import { prospects, prospectScorecards } from '@/db/schema'
import { env } from '@/lib/env'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  // Simple auth check - only allow in development or with admin password
  const authHeader = request.headers.get('authorization')
  const isDev = process.env.NODE_ENV === 'development'
  const hasValidAuth = authHeader === `Bearer ${env.APP_PASSWORD}`
  
  if (!isDev && !hasValidAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.json()
    
    // Create prospect
    const [prospect] = await db
      .insert(prospects)
      .values({
        name: body.name,
        niche: body.niche,
        city: body.city,
        address: body.address,
        phone: body.phone,
        email: body.email,
        websiteUrl: body.websiteUrl,
        rating: body.rating,
        reviewCount: body.reviewCount,
        yearsOnMap: body.yearsOnMap,
        hasWebsite: body.hasWebsite,
        qualificationScore: body.qualificationScore,
        qualificationTier: body.qualificationTier,
        status: body.status,
      })
      .returning()

    // Create scorecard
    const [scorecard] = await db
      .insert(prospectScorecards)
      .values({
        prospectId: prospect.id,
        overallScore: body.scorecard.overallScore,
        recommendedSku: body.scorecard.recommendedSku,
        skuPrice: body.scorecard.skuPrice,
        primaryLeak: body.scorecard.primaryLeak,
        
        jlSpeedFirstImpression: body.scorecard.jlSpeedFirstImpression,
        jlSpeedEvidence: body.scorecard.jlSpeedEvidence,
        jlPhoneTapToCall: body.scorecard.jlPhoneTapToCall,
        jlPhoneEvidence: body.scorecard.jlPhoneEvidence,
        jlBookingFormCapture: body.scorecard.jlBookingFormCapture,
        jlBookingEvidence: body.scorecard.jlBookingEvidence,
        jlAfterHoursMissed: body.scorecard.jlAfterHoursMissed,
        jlAfterHoursEvidence: body.scorecard.jlAfterHoursEvidence,
        jlOfferCta: body.scorecard.jlOfferCta,
        jlOfferEvidence: body.scorecard.jlOfferEvidence,
        jlOnSiteTrust: body.scorecard.jlOnSiteTrust,
        jlOnSiteTrustEvidence: body.scorecard.jlOnSiteTrustEvidence,
        jlFollowUpTracking: body.scorecard.jlFollowUpTracking,
        jlFollowUpEvidence: body.scorecard.jlFollowUpEvidence,
        
        ldMapsGbp: body.scorecard.ldMapsGbp,
        ldMapsEvidence: body.scorecard.ldMapsEvidence,
        ldLocalPackKeywords: body.scorecard.ldLocalPackKeywords,
        ldLocalPackEvidence: body.scorecard.ldLocalPackEvidence,
        ldNapConsistency: body.scorecard.ldNapConsistency,
        ldNapEvidence: body.scorecard.ldNapEvidence,
        ldServiceGeoPages: body.scorecard.ldServiceGeoPages,
        ldServiceGeoEvidence: body.scorecard.ldServiceGeoEvidence,
        ldReviewVolumeVsMarket: body.scorecard.ldReviewVolumeVsMarket,
        ldReviewEvidence: body.scorecard.ldReviewEvidence,
        
        timer1Name: body.scorecard.timer1Name,
        timer1Num: body.scorecard.timer1Num,
        timer1Hint: body.scorecard.timer1Hint,
        timer2Name: body.scorecard.timer2Name,
        timer2Num: body.scorecard.timer2Num,
        timer2Hint: body.scorecard.timer2Hint,
        timer3Name: body.scorecard.timer3Name,
        timer3Num: body.scorecard.timer3Num,
        timer3Hint: body.scorecard.timer3Hint,
        
        status: body.scorecard.status,
      })
      .returning()

    return NextResponse.json({
      success: true,
      prospectId: prospect.id,
      scorecardId: scorecard.id,
      scorecardUrl: `/scorecard/${prospect.id}`,
    })
  } catch (error) {
    console.error('Error creating scorecard:', error)
    return NextResponse.json(
      { error: 'Failed to create scorecard', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
