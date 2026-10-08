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
 * Score the Ultimate Scorecard (Phase 1, v2-phase1)
 * Returns scores out of 100 with deterministic, unit-testable rules.
 */
export function scoreUltimate(findings: ScorecardFindings): ScorecardScores {
  const details: ScorecardScores['details'] = {}
  
  // A. Job Capture (30 pts, minus 8+6=14 for call/form tests → redistribute within category)
  const jobCapture = scoreJobCapture(findings)
  details.jobCapture = jobCapture
  
  // B. Website Quality & Speed (15 pts)
  const websiteQuality = scoreWebsiteQuality(findings)
  details.websiteQuality = websiteQuality
  
  // C. Google Business Profile (15 pts)
  const gbp = scoreGBP(findings)
  details.googleBusinessProfile = gbp
  
  // D. Reviews & Reputation (12 pts)
  const reviews = scoreReviews(findings)
  details.reviews = reviews
  
  // E. Local Search Visibility (13 pts)
  const localVisibility = scoreLocalVisibility(findings)
  details.localVisibility = localVisibility
  
  // F. Online Footprint (10 pts)
  const footprint = scoreFootprint(findings)
  details.onlineFootprint = footprint
  
  // G. Marketing Signals (5 pts)
  const marketing = scoreMarketing(findings)
  details.marketingSignals = marketing
  
  const total = 
    jobCapture.score +
    websiteQuality.score +
    gbp.score +
    reviews.score +
    localVisibility.score +
    footprint.score +
    marketing.score
  
  const grade = total >= 85 ? 'Strong' : total >= 70 ? 'Leaking' : total >= 50 ? 'Bleeding' : 'Critical'
  
  return {
    jobCapture: jobCapture.score,
    websiteQuality: websiteQuality.score,
    googleBusinessProfile: gbp.score,
    reviews: reviews.score,
    localVisibility: localVisibility.score,
    onlineFootprint: footprint.score,
    marketingSignals: marketing.score,
    total,
    grade,
    details,
  }
}

function scoreJobCapture(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Tap-to-call above fold (5 pts)
  checks.push({
    name: 'Tap-to-call above the fold',
    points: f.tapToCall.value === true ? 5 : 0,
    max: 5,
    status: f.tapToCall.value === true ? 'pass' : 'fail',
  })
  
  // Booking form (5 pts)
  const formPoints = f.bookingForm.value === 'form_and_booking' ? 5 : f.bookingForm.value === 'form_only' ? 3 : 0
  checks.push({
    name: 'Quote/booking form',
    points: formPoints,
    max: 5,
    status: f.bookingForm.value === 'form_and_booking' ? 'pass' : f.bookingForm.value === 'form_only' ? 'warn' : 'fail',
  })
  
  // Chat widget (3 pts)
  checks.push({
    name: 'Chat/text widget',
    points: f.chatWidget.value ? 3 : 0,
    max: 3,
    status: f.chatWidget.value ? 'pass' : 'fail',
  })
  
  // Clear offer + CTA (3 pts)
  const ctaPoints = f.clearOffer.value === 'both' ? 3 : f.clearOffer.value === 'one' ? 1 : 0
  checks.push({
    name: 'Clear offer + CTA',
    points: ctaPoints,
    max: 3,
    status: f.clearOffer.value === 'both' ? 'pass' : f.clearOffer.value === 'one' ? 'warn' : 'fail',
  })
  
  // Phase 3: Call test (8 pts) - mark n/a
  checks.push({
    name: 'After-hours call test',
    points: 0,
    max: 8,
    status: 'n/a',
  })
  
  // Phase 3: Form test (6 pts) - mark n/a
  checks.push({
    name: 'Speed-to-lead form test',
    points: 0,
    max: 6,
    status: 'n/a',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
}

function scoreWebsiteQuality(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // Mobile performance (5 pts)
  const psi = f.mobilePerformance.value
  const psiPoints = psi === null ? 0 : psi >= 90 ? 5 : psi >= 70 ? 4 : psi >= 50 ? 2 : 0
  checks.push({
    name: 'Mobile performance score',
    points: psiPoints,
    max: 5,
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
  
  // Tech basics (2 pts)
  const broken = f.techBasics.value.brokenLinks
  checks.push({
    name: 'Tech basics (no broken links)',
    points: broken === 0 ? 2 : broken <= 2 ? 1 : 0,
    max: 2,
    status: broken === 0 ? 'pass' : broken <= 2 ? 'warn' : 'fail',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
}

function scoreGBP(f: ScorecardFindings) {
  const checks: CheckResult[] = []
  
  // GBP exists (4 pts)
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
  
  // Posts (2 pts)
  const posts = f.gbpPosts.value
  checks.push({
    name: 'Posts (last 30 days)',
    points: posts === 'last_30' ? 2 : posts === 'last_90' ? 1 : 0,
    max: 2,
    status: posts === 'last_30' ? 'pass' : posts === 'last_90' ? 'warn' : 'fail',
  })
  
  // Details (3 pts)
  const details = f.gbpDetails.value
  const detailsPoints = [details.description, details.website, details.services].filter(Boolean).length
  checks.push({
    name: 'Description, website, services',
    points: detailsPoints,
    max: 3,
    status: detailsPoints === 3 ? 'pass' : detailsPoints >= 1 ? 'warn' : 'fail',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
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
  
  // Review velocity (3 pts)
  const velocity = f.reviewVelocity.value.last90Days
  const velocityMedian = f.reviewVelocity.value.competitorMedian
  const velocityPoints = velocity >= velocityMedian ? 3 : velocity > 0 ? 1 : 0
  checks.push({
    name: 'Review velocity (90 days)',
    points: velocityPoints,
    max: 3,
    status: velocity >= velocityMedian ? 'pass' : velocity > 0 ? 'warn' : 'fail',
  })
  
  // Owner response rate (2 pts)
  const response = f.ownerResponseRate.value
  const responsePoints = response >= 0.8 ? 2 : response >= 0.3 ? 1 : 0
  checks.push({
    name: 'Owner response rate',
    points: responsePoints,
    max: 2,
    status: response >= 0.8 ? 'pass' : response >= 0.3 ? 'warn' : 'fail',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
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
  
  // NAP consistency (3 pts)
  const nap = f.napConsistency.value
  const napPoints = nap.mismatches === 0 ? 3 : nap.mismatches === 1 ? 1 : 0
  checks.push({
    name: 'NAP consistency',
    points: napPoints,
    max: 3,
    status: nap.mismatches === 0 ? 'pass' : nap.mismatches === 1 ? 'warn' : 'fail',
  })
  
  // Service pages (2 pts)
  const pages = f.servicePages.value
  checks.push({
    name: 'Service + city pages',
    points: pages >= 5 ? 2 : pages >= 1 ? 1 : 0,
    max: 2,
    status: pages >= 5 ? 'pass' : pages >= 1 ? 'warn' : 'fail',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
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
  
  // Social accounts (3 pts)
  const social = f.socialAccounts.value.activeCount
  checks.push({
    name: 'Social accounts',
    points: social >= 2 ? 3 : social === 1 ? 2 : f.socialAccounts.value.accounts.length > 0 ? 1 : 0,
    max: 3,
    status: social >= 2 ? 'pass' : social >= 1 ? 'warn' : 'fail',
  })
  
  // Schema markup (1 pt)
  checks.push({
    name: 'Schema markup',
    points: f.schemaMarkup.value ? 1 : 0,
    max: 1,
    status: f.schemaMarkup.value ? 'pass' : 'fail',
  })
  
  // Domain authority (1 pt)
  const da = f.domainAuthority.value
  checks.push({
    name: 'Domain authority',
    points: da.domains >= da.competitorMedian ? 1 : 0,
    max: 1,
    status: da.domains >= da.competitorMedian ? 'pass' : 'fail',
  })
  
  // AI visibility (2 pts)
  const ai = f.aiVisibility.value.totalMentions
  checks.push({
    name: 'AI search visibility',
    points: ai >= 2 ? 2 : ai === 1 ? 1 : 0,
    max: 2,
    status: ai >= 2 ? 'pass' : ai === 1 ? 'warn' : 'fail',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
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
  
  // Tracking (2 pts)
  const tracking = f.tracking.value.length
  checks.push({
    name: 'Tracking (GA4/GTM/pixel)',
    points: tracking >= 2 ? 2 : tracking === 1 ? 1 : 0,
    max: 2,
    status: tracking >= 2 ? 'pass' : tracking === 1 ? 'warn' : 'fail',
  })
  
  // Paid ads (1 pt)
  checks.push({
    name: 'Paid ads presence',
    points: f.paidAds.value ? 1 : 0,
    max: 1,
    status: f.paidAds.value ? 'pass' : 'fail',
  })
  
  const { score, max } = redistribute(checks)
  
  return { score: Math.round(score), max, checks }
}

/**
 * Redistribute points pro-rata when checks are n/a
 */
function redistribute(checks: CheckResult[]): { score: number; max: number } {
  const available = checks.filter(c => c.status !== 'n/a')
  const unavailable = checks.filter(c => c.status === 'n/a')
  
  if (unavailable.length === 0) {
    return {
      score: checks.reduce((sum, c) => sum + c.points, 0),
      max: checks.reduce((sum, c) => sum + c.max, 0),
    }
  }
  
  const totalMax = checks.reduce((sum, c) => sum + c.max, 0)
  const availableMax = available.reduce((sum, c) => sum + c.max, 0)
  const earnedPoints = available.reduce((sum, c) => sum + c.points, 0)
  
  if (availableMax === 0) {
    // All checks n/a
    return { score: 0, max: totalMax }
  }
  
  // Redistribute: scale up earned points to fill the full category max
  const redistributed = (earnedPoints / availableMax) * totalMax
  
  return { score: redistributed, max: totalMax }
}
