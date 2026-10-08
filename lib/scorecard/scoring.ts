/**
 * Ultimate Digital Presence Scorecard — Deterministic Scoring Engine
 * Phase 1: No live call/form tests (marks them n/a, redistributes points)
 */

import type {
  ScorecardFindings,
  ScorecardScores,
  WebVitalsResult,
  MapPackResult,
  OrganicRankResult,
  NAPResult,
  CitationsResult,
  SocialAccountsResult,
  AIVisibilityResult,
  EmailAuthResult,
} from './types'

interface CheckResult {
  name: string
  points: number
  max: number
  status: 'pass' | 'warn' | 'fail' | 'n/a'
}

/**
 * Score the Ultimate Scorecard (Phase 1, v2-phase1-rebalanced)
 * Returns scores out of 100 with deterministic, unit-testable rules.
 * 
 * Weight rebalancing (Oct 2026): AI Visibility elevated from 2 to 18 pts
 * as the #1 headline check per client direction.
 */
export function scoreUltimate(findings: ScorecardFindings): ScorecardScores {
  const details: ScorecardScores['details'] = {}
  
  // H. AI Visibility (18 pts) — #1 HEADLINE CHECK
  const aiVisibility = scoreAIVisibility(findings)
  details.aiVisibility = aiVisibility
  
  // A. Job Capture (25 pts, minus 8+6=14 for call/form tests → redistribute within category)
  const jobCapture = scoreJobCapture(findings)
  details.jobCapture = jobCapture
  
  // C. Google Business Profile (12 pts)
  const gbp = scoreGBP(findings)
  details.googleBusinessProfile = gbp
  
  // B. Website Quality & Speed (13 pts)
  const websiteQuality = scoreWebsiteQuality(findings)
  details.websiteQuality = websiteQuality
  
  // D. Reviews & Reputation (10 pts)
  const reviews = scoreReviews(findings)
  details.reviews = reviews
  
  // E. Local Search Visibility (11 pts)
  const localVisibility = scoreLocalVisibility(findings)
  details.localVisibility = localVisibility
  
  // F. Online Footprint (7 pts, AI moved to own category)
  const footprint = scoreFootprint(findings)
  details.onlineFootprint = footprint
  
  // G. Marketing Signals (4 pts)
  const marketing = scoreMarketing(findings)
  details.marketingSignals = marketing
  
  // Calculate total from measured checks only, rescaled to 100
  // Sum up measured points earned and measured points possible across all categories
  const categories = [aiVisibility, jobCapture, gbp, websiteQuality, reviews, localVisibility, footprint, marketing]
  
  const totalMeasuredPoints = categories.reduce((sum, cat) => sum + (cat.score ?? 0), 0)
  const totalMeasuredMax = categories.reduce((sum, cat) => sum + (cat.measuredMax ?? 0), 0)
  
  // Rescale: measured points earned / measured points possible × 100
  const total = totalMeasuredMax > 0 
    ? Math.round((totalMeasuredPoints / totalMeasuredMax) * 100)
    : 0
  
  const grade = total >= 85 ? 'Strong' : total >= 70 ? 'Leaking' : total >= 50 ? 'Bleeding' : 'Critical'
  
  return {
    aiVisibility: aiVisibility.score ?? null,
    jobCapture: jobCapture.score ?? null,
    googleBusinessProfile: gbp.score ?? null,
    websiteQuality: websiteQuality.score ?? null,
    reviews: reviews.score ?? null,
    localVisibility: localVisibility.score ?? null,
    onlineFootprint: footprint.score ?? null,
    marketingSignals: marketing.score ?? null,
    total,
    grade,
    details,
  }
}

function scoreAIVisibility(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // AI mentions (18 pts total)
  // Google AI Overview: 9 pts
  const googleAIMentions = f.aiVisibility.value.mentions.filter(m => m.source === 'google_ai_overview' && m.mentioned)
  const googleAIPoints = googleAIMentions.length >= 2 ? 9 : googleAIMentions.length === 1 ? 5 : 0
  checks.push({
    name: 'Google AI Overview mentions',
    points: googleAIPoints,
    max: 9,
    status: googleAIMentions.length >= 2 ? 'pass' : googleAIMentions.length === 1 ? 'warn' : 'fail',
  })
  
  // ChatGPT mentions: 9 pts
  const chatgptMentions = f.aiVisibility.value.mentions.filter(m => (m.source === 'openai' || m.source === 'perplexity') && m.mentioned)
  const chatgptPoints = chatgptMentions.length >= 2 ? 9 : chatgptMentions.length === 1 ? 5 : 0
  checks.push({
    name: 'ChatGPT/Perplexity mentions',
    points: chatgptPoints,
    max: 9,
    status: chatgptMentions.length >= 2 ? 'pass' : chatgptMentions.length === 1 ? 'warn' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreJobCapture(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Tap-to-call above fold (4 pts)
  const tapToCall = f.tapToCall.value
  checks.push({
    name: 'Tap-to-call above the fold',
    points: tapToCall === null ? 0 : tapToCall === true ? 4 : 0,
    max: 4,
    status: tapToCall === null ? 'n/a' : tapToCall === true ? 'pass' : 'fail',
  })
  
  // Booking form (4 pts)
  const form = f.bookingForm.value
  const formPoints = form === null ? 0 
    : form === 'form_and_booking' ? 4 
    : form === 'form_only' ? 2
    : form === 'buried' ? 1
    : 0
  checks.push({
    name: 'Quote/booking form',
    points: formPoints,
    max: 4,
    status: form === null ? 'n/a'
      : form === 'form_and_booking' ? 'pass' 
      : form === 'form_only' || form === 'buried' ? 'warn' 
      : 'fail',
  })
  
  // Chat widget (3 pts)
  const chat = f.chatWidget.value
  checks.push({
    name: 'Chat/text widget',
    points: chat === null ? 0 : chat ? 3 : 0,
    max: 3,
    status: chat === null ? 'n/a' : chat ? 'pass' : 'fail',
  })
  
  // Clear offer + CTA (3 pts)
  const cta = f.clearOffer.value
  const ctaPoints = cta === null ? 0
    : cta === 'both' ? 3 
    : cta === 'one' ? 1
    : 0 // 'weak' or 'none' = 0
  checks.push({
    name: 'Clear offer + CTA',
    points: ctaPoints,
    max: 3,
    status: cta === null ? 'n/a'
      : cta === 'both' ? 'pass' 
      : cta === 'one' ? 'warn' 
      : 'fail',
  })
  
  // Phase 3: Call test (7 pts) - mark n/a
  checks.push({
    name: 'After-hours call test',
    points: 0,
    max: 7,
    status: 'n/a',
  })
  
  // Phase 3: Form test (4 pts) - mark n/a
  checks.push({
    name: 'Speed-to-lead form test',
    points: 0,
    max: 4,
    status: 'n/a',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreWebsiteQuality(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Mobile performance (4 pts)
  const psi = f.mobilePerformance.value
  const psiPoints = psi === null ? 0 : psi >= 90 ? 4 : psi >= 70 ? 3 : psi >= 50 ? 2 : 0
  checks.push({
    name: 'Mobile performance score',
    points: psiPoints,
    max: 4,
    status: psi === null ? 'n/a' : psi >= 70 ? 'pass' : psi >= 50 ? 'warn' : 'fail',
  })
  
  // Core Web Vitals (4 pts)
  const cwv = f.coreWebVitals.value
  const cwvPoints = cwv === null ? 0 : cwv.passed === 3 ? 4 : cwv.passed === 2 ? 3 : cwv.passed === 1 ? 1 : 0
  checks.push({
    name: 'Core Web Vitals',
    points: cwvPoints,
    max: 4,
    status: cwv === null ? 'n/a' : cwv.passed >= 2 ? 'pass' : cwv.passed === 1 ? 'warn' : 'fail',
  })
  
  // SSL valid (2 pts)
  const ssl = f.sslValid.value
  checks.push({
    name: 'SSL valid + HTTPS redirect',
    points: ssl === true ? 2 : 0,
    max: 2,
    status: ssl === null ? 'n/a' : ssl ? 'pass' : 'fail',
  })
  
  // Mobile-friendly (2 pts)
  const mobile = f.mobileFriendly.value
  checks.push({
    name: 'Mobile-friendly',
    points: mobile === true ? 2 : 0,
    max: 2,
    status: mobile === null ? 'n/a' : mobile ? 'pass' : 'fail',
  })
  
  // Tech basics (1 pt)
  const broken = f.techBasics.value?.brokenLinks
  checks.push({
    name: 'Tech basics (no broken links)',
    points: broken === null || broken === undefined ? 0 : broken === 0 ? 1 : 0,
    max: 1,
    status: broken === null || broken === undefined ? 'n/a' : broken === 0 ? 'pass' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreGBP(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // GBP exists + claimed (4 pts)
  const gbp = f.gbpExists.value
  const gbpPoints = gbp === 'claimed' ? 4 : gbp === 'unclaimed' ? 1 : 0
  checks.push({
    name: 'GBP exists + claimed',
    points: gbpPoints,
    max: 4,
    status: gbp === 'claimed' ? 'pass' : gbp === 'unclaimed' ? 'warn' : 'fail',
  })
  
  // Categories (2 pts)
  const cats = f.gbpCategories.value
  const catsPoints = cats.primary && cats.secondary.length >= 2 ? 2 : cats.primary ? 1 : 0
  checks.push({
    name: 'Categories match trade',
    points: catsPoints,
    max: 2,
    status: cats.primary && cats.secondary.length >= 2 ? 'pass' : cats.primary ? 'warn' : 'fail',
  })
  
  // Hours (2 pts)
  checks.push({
    name: 'Hours set',
    points: f.gbpHours.value ? 2 : 0,
    max: 2,
    status: f.gbpHours.value ? 'pass' : 'fail',
  })
  
  // Photos (2 pts)
  const photos = f.gbpPhotos.value
  checks.push({
    name: 'Photos',
    points: photos >= 25 ? 2 : photos >= 10 ? 1 : 0,
    max: 2,
    status: photos >= 25 ? 'pass' : photos >= 10 ? 'warn' : 'fail',
  })
  
  // Posts (1 pt)
  const posts = f.gbpPosts.value
  checks.push({
    name: 'Posts (last 30 days)',
    points: posts === 'last_30' ? 1 : 0,
    max: 1,
    status: posts === 'last_30' ? 'pass' : 'fail',
  })
  
  // Details (1 pt)
  const details = f.gbpDetails.value
  const detailsCount = [details.description, details.website, details.services].filter(Boolean).length
  checks.push({
    name: 'Description, website, services',
    points: detailsCount >= 2 ? 1 : 0,
    max: 1,
    status: detailsCount === 3 ? 'pass' : detailsCount >= 1 ? 'warn' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreReviews(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Review count vs competitors (4 pts)
  const count = f.reviewCount.value.count
  const countMedian = f.reviewCount.value.competitorMedian
  const countPoints = count >= countMedian ? 4 : count >= countMedian * 0.5 ? 2 : 0
  checks.push({
    name: 'Review count vs market',
    points: countPoints,
    max: 4,
    status: count >= countMedian ? 'pass' : count >= countMedian * 0.5 ? 'warn' : 'fail',
  })
  
  // Star rating (3 pts)
  const rating = f.starRating.value
  const ratingPoints = rating >= 4.7 ? 3 : rating >= 4.3 ? 2 : rating >= 4.0 ? 1 : 0
  checks.push({
    name: 'Star rating',
    points: ratingPoints,
    max: 3,
    status: rating >= 4.7 ? 'pass' : rating >= 4.0 ? 'warn' : 'fail',
  })
  
  // Review velocity (2 pts) - only compare if median > 0
  const velocity = f.reviewVelocity.value.last90Days
  const velocityMedian = f.reviewVelocity.value.competitorMedian
  const velocityPoints = velocityMedian > 0 
    ? (velocity >= velocityMedian ? 2 : velocity > 0 ? 1 : 0)
    : 0 // If median is 0, no points (can't pass by comparison)
  checks.push({
    name: 'New reviews (90 days)',
    points: velocityPoints,
    max: 2,
    status: velocityMedian === 0 ? 'n/a' : velocity >= velocityMedian ? 'pass' : velocity > 0 ? 'warn' : 'fail',
  })
  
  // Owner response rate (1 pt)
  const response = f.ownerResponseRate.value
  const responsePoints = response >= 0.8 ? 1 : 0
  checks.push({
    name: 'Owner response rate',
    points: responsePoints,
    max: 1,
    status: response >= 0.8 ? 'pass' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreLocalVisibility(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Map pack rank (5 pts)
  const mapAvg = f.mapPackRank.value.avgRank
  const mapPoints = mapAvg === null ? 0 : mapAvg <= 3 ? 5 : mapAvg <= 10 ? 3 : mapAvg <= 20 ? 1 : 0
  checks.push({
    name: 'Map pack rank (avg)',
    points: mapPoints,
    max: 5,
    status: mapAvg === null ? 'fail' : mapAvg <= 3 ? 'pass' : mapAvg <= 10 ? 'warn' : 'fail',
  })
  
  // Organic rank (3 pts)
  const org = f.organicRank.value
  const orgPoints = org.hasTop10 ? 3 : org.hasTop20 ? 1 : 0
  checks.push({
    name: 'Organic rank',
    points: orgPoints,
    max: 3,
    status: org.hasTop10 ? 'pass' : org.hasTop20 ? 'warn' : 'fail',
  })
  
  // NAP consistency (2 pts)
  const nap = f.napConsistency.value
  const napPoints = nap.mismatches === 0 ? 2 : nap.mismatches === 1 ? 1 : 0
  checks.push({
    name: 'NAP consistency',
    points: napPoints,
    max: 2,
    status: nap.mismatches === 0 ? 'pass' : nap.mismatches === 1 ? 'warn' : 'fail',
  })
  
  // Service pages (1 pt)
  const pages = f.servicePages.value
  checks.push({
    name: 'Service + city pages',
    points: pages === null ? 0 : pages >= 5 ? 1 : 0,
    max: 1,
    status: pages === null ? 'n/a' : pages >= 5 ? 'pass' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreFootprint(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Citations (3 pts)
  const cites = f.citations.value.total
  checks.push({
    name: 'Directory citations',
    points: cites >= 6 ? 3 : cites >= 4 ? 2 : cites >= 2 ? 1 : 0,
    max: 3,
    status: cites >= 6 ? 'pass' : cites >= 2 ? 'warn' : 'fail',
  })
  
  // Social accounts (2 pts)
  const social = f.socialAccounts.value?.activeCount ?? null
  checks.push({
    name: 'Social accounts',
    points: social === null ? 0 : social >= 2 ? 2 : social === 1 ? 1 : 0,
    max: 2,
    status: social === null ? 'n/a' : social >= 2 ? 'pass' : social >= 1 ? 'warn' : 'fail',
  })
  
  // Schema markup (1 pt)
  const schema = f.schemaMarkup.value
  checks.push({
    name: 'Schema markup',
    points: schema === null ? 0 : schema ? 1 : 0,
    max: 1,
    status: schema === null ? 'n/a' : schema ? 'pass' : 'fail',
  })
  
  // Domain authority (1 pt) - only compare if median is known
  const da = f.domainAuthority.value
  const daPoints = da.competitorMedian !== null && da.competitorMedian > 0
    ? (da.domains >= da.competitorMedian ? 1 : 0)
    : 0 // If median is null or 0, no points
  checks.push({
    name: 'Domain authority',
    points: daPoints,
    max: 1,
    status: da.competitorMedian === null ? 'n/a' : da.domains >= da.competitorMedian ? 'pass' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

function scoreMarketing(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Email auth (2 pts)
  const auth = f.emailAuth.value
  const authPoints = (auth.spf && auth.dmarc) ? 2 : (auth.spf || auth.dmarc) ? 1 : 0
  checks.push({
    name: 'Email auth (SPF + DMARC)',
    points: authPoints,
    max: 2,
    status: (auth.spf && auth.dmarc) ? 'pass' : (auth.spf || auth.dmarc) ? 'warn' : 'fail',
  })
  
  // Tracking (1 pt)
  const tracking = f.tracking.value
  const trackingCount = tracking === null ? null : (Array.isArray(tracking) ? tracking.length : 0)
  checks.push({
    name: 'Tracking (GA4/GTM/pixel)',
    points: trackingCount === null ? 0 : trackingCount >= 2 ? 1 : 0,
    max: 1,
    status: trackingCount === null ? 'n/a' : trackingCount >= 2 ? 'pass' : 'fail',
  })
  
  // Paid ads (1 pt)
  const ads = f.paidAds.value
  checks.push({
    name: 'Paid ads presence',
    points: ads === null ? 0 : ads ? 1 : 0,
    max: 1,
    status: ads === null ? 'n/a' : ads ? 'pass' : 'fail',
  })
  
  const { score, measuredMax, totalMax } = calculateRawScore(checks)
  
  return { 
    score: score === null ? null : Math.round(score),
    measuredMax,
    max: totalMax, 
    checks 
  }
}

/**
 * Calculate raw score without redistribution
 * CRITICAL: Only sum points from measured checks; return null if all checks are n/a
 */
function calculateRawScore(checks: CheckResult[]): { score: number | null; measuredMax: number; totalMax: number } {
  const measured = checks.filter(c => c.status !== 'n/a')
  const totalMax = checks.reduce((sum, c) => sum + c.max, 0)
  
  if (measured.length === 0) {
    // All checks n/a — category is unmeasured
    return { score: null, measuredMax: 0, totalMax }
  }
  
  const earnedPoints = measured.reduce((sum, c) => sum + c.points, 0)
  const measuredMax = measured.reduce((sum, c) => sum + c.max, 0)
  
  return { score: earnedPoints, measuredMax, totalMax }
}
