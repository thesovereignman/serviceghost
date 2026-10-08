/**
 * Teaser Builder — Plain-English Summary from Ultimate Scorecard v2
 * 
 * Generates a short summary suitable for email automation:
 * - Overall score
 * - Primary leak (biggest finding)
 * - 2-3 headline findings (AI visibility, competitors, key gaps)
 * 
 * NO PRIVATE SCORECARD LINK — teaser only includes booking link.
 */

import type { UltimateScorecardResult } from './types'

export interface ScorecardTeaser {
  score: number // 0-100
  grade: string // 'Strong' | 'Leaking' | 'Bleeding' | 'Critical'
  primaryLeak: string // Human-readable primary issue
  finding1: string // AI visibility
  finding2: string // Competitor gap or GBP issue
  finding3: string // Review or local visibility gap
  bookingLink: string // GHL booking widget URL
}

/**
 * Build a teaser summary from a v2 scorecard result
 */
export function buildTeaser(
  result: UltimateScorecardResult,
  bookingLink: string
): ScorecardTeaser {
  const { scores, findings, primaryLeak, competitors } = result

  // Finding 1: AI Visibility (always first per Jason's requirement)
  const aiMentions = findings.aiVisibility.value.totalMentions
  const finding1 = buildAIVisibilityFinding(aiMentions)

  // Finding 2: Competitor or GBP gap
  const finding2 = buildCompetitorOrGBPFinding(findings, competitors)

  // Finding 3: Reviews or local visibility
  const finding3 = buildReviewOrLocalFinding(findings)

  return {
    score: Math.round(scores.total),
    grade: scores.grade,
    primaryLeak,
    finding1,
    finding2,
    finding3,
    bookingLink,
  }
}

/**
 * Build AI visibility finding (always first)
 */
function buildAIVisibilityFinding(mentions: number): string {
  if (mentions === 0) {
    return "You're invisible when people ask ChatGPT or Google AI for shops like yours"
  }
  if (mentions === 1) {
    return 'You show up in 1 out of 4 AI search tests — your competitors are ahead'
  }
  if (mentions === 2) {
    return 'You show up in half the AI searches we ran — room to grow before AI takes more share'
  }
  // 3 or 4
  return 'Strong AI visibility — you show up when people ask ChatGPT and Google AI'
}

/**
 * Build competitor or GBP finding (second priority)
 */
function buildCompetitorOrGBPFinding(
  findings: UltimateScorecardResult['findings'],
  competitors: UltimateScorecardResult['competitors']
): string {
  // GBP unclaimed or missing
  if (findings.gbpExists.value === 'unclaimed') {
    return 'Your Google Business Profile exists but nobody claimed it — that is the #1 quick fix'
  }
  if (findings.gbpExists.value === 'none') {
    return 'Missing Google Business Profile means you are invisible in local Map searches'
  }

  // Competitor review gap
  if (competitors.length > 0) {
    const topCompetitor = competitors[0]
    const yourReviews = findings.reviewCount.value.count
    if (yourReviews < topCompetitor.reviewCount * 0.5) {
      return `${topCompetitor.name} has ${topCompetitor.reviewCount} reviews vs your ${yourReviews} — big trust gap`
    }
  }

  // GBP incomplete
  const details = findings.gbpDetails.value
  if (!details.description || !details.website) {
    return 'Your Google Business Profile is incomplete — missing description or website link'
  }

  return 'Your Google Business Profile is live but could use more content to stand out'
}

/**
 * Build review or local visibility finding (third priority)
 */
function buildReviewOrLocalFinding(findings: UltimateScorecardResult['findings']): string {
  const reviewCount = findings.reviewCount.value.count
  const competitorMedian = findings.reviewCount.value.competitorMedian
  const velocity = findings.reviewVelocity.value.last90Days

  // Low review count vs market
  if (reviewCount < competitorMedian * 0.6) {
    return `You have ${reviewCount} reviews vs ${Math.round(competitorMedian)} average in your market — people trust volume`
  }

  // Slow velocity
  if (velocity < 3) {
    return `Only ${velocity} reviews in the last 90 days — fresh reviews signal you're active and busy`
  }

  // Map pack rank
  const avgRank = findings.mapPackRank.value.avgRank
  if (avgRank === null || avgRank > 10) {
    return 'Not ranking in the local Map pack for your core services — that is where people find you'
  }

  // Organic rank
  if (!findings.organicRank.value.hasTop20) {
    return 'Not showing up in the first 20 organic results for your service keywords'
  }

  return 'Your local visibility is decent but competitors are ahead on Map rankings'
}

/**
 * Format teaser for GHL email merge fields (plain text, one line per field)
 */
export function formatTeaserForGHL(teaser: ScorecardTeaser): {
  sg_scorecard_score: string
  sg_scorecard_grade: string
  sg_scorecard_primary_leak: string
  sg_scorecard_finding_1: string
  sg_scorecard_finding_2: string
  sg_scorecard_finding_3: string
  sg_booking_link: string
} {
  return {
    sg_scorecard_score: `${teaser.score}`,
    sg_scorecard_grade: teaser.grade,
    sg_scorecard_primary_leak: teaser.primaryLeak,
    sg_scorecard_finding_1: teaser.finding1,
    sg_scorecard_finding_2: teaser.finding2,
    sg_scorecard_finding_3: teaser.finding3,
    sg_booking_link: teaser.bookingLink,
  }
}
