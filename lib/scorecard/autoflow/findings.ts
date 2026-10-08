import type { Finding, ScorecardFindings } from '../types'

export function finding<T>(
  value: T,
  source: string,
  fetchedAt: string,
  confidence: Finding<T>['confidence'] = 'medium',
  evidenceUrl?: string
): Finding<T> {
  return { value, source, fetchedAt, confidence, evidenceUrl }
}

/** All checks start unmeasured (null / empty) so scoreUltimate marks them n/a where the rubric allows. */
export function emptyFindings(now: string): ScorecardFindings {
  return {
    tapToCall: finding(null, 'not-checked', now, 'low'),
    bookingForm: finding(null, 'not-checked', now, 'low'),
    chatWidget: finding(null, 'not-checked', now, 'low'),
    clearOffer: finding(null, 'not-checked', now, 'low'),
    mobilePerformance: finding(null, 'not-checked', now, 'low'),
    coreWebVitals: finding(null, 'not-checked', now, 'low'),
    sslValid: finding(null, 'not-checked', now, 'low'),
    mobileFriendly: finding(null, 'not-checked', now, 'low'),
    techBasics: finding({ cms: null, brokenLinks: null }, 'not-checked', now, 'low'),
    gbpExists: finding('none', 'not-checked', now, 'low'),
    gbpCategories: finding({ primary: null, secondary: [] }, 'not-checked', now, 'low'),
    gbpHours: finding(false, 'not-checked', now, 'low'),
    gbpPhotos: finding(0, 'not-checked', now, 'low'),
    gbpPosts: finding(null, 'not-checked', now, 'low'),
    gbpDetails: finding({ description: false, website: false, services: false }, 'not-checked', now, 'low'),
    reviewCount: finding({ count: 0, competitorMedian: 0 }, 'not-checked', now, 'low'),
    starRating: finding(0, 'not-checked', now, 'low'),
    reviewVelocity: finding({ last90Days: 0, competitorMedian: 0 }, 'not-checked', now, 'low'),
    ownerResponseRate: finding(0, 'not-checked', now, 'low'),
    mapPackRank: finding({ keywords: [], avgRank: null }, 'not-checked', now, 'low'),
    organicRank: finding({ keywords: [], hasTop10: false, hasTop20: false }, 'not-checked', now, 'low'),
    napConsistency: finding({ sources: [], mismatches: null }, 'not-checked', now, 'low'),
    servicePages: finding(null, 'not-checked', now, 'low'),
    citations: finding({ found: [], total: 0 }, 'not-checked', now, 'low'),
    socialAccounts: finding(null, 'not-checked', now, 'low'),
    schemaMarkup: finding(null, 'not-checked', now, 'low'),
    domainAuthority: finding({ domains: 0, competitorMedian: null }, 'not-checked', now, 'low'),
    aiVisibility: finding({ mentions: [], totalMentions: 0 }, 'not-checked', now, 'low'),
    emailAuth: finding({ spf: false, dkim: false, dmarc: false }, 'not-checked', now, 'low'),
    tracking: finding(null, 'not-checked', now, 'low'),
    paidAds: finding(null, 'not-checked', now, 'low'),
    competitors: [],
  }
}

const CATEGORY_KEYS = [
  'aiVisibility',
  'jobCapture',
  'googleBusinessProfile',
  'websiteQuality',
  'reviews',
  'localVisibility',
  'onlineFootprint',
  'marketingSignals',
] as const

export function rescoreDetails(
  details: import('../types').ScorecardScores['details']
): import('../types').ScorecardScores {
  for (const key of CATEGORY_KEYS) {
    const cat = details[key]
    if (!cat) continue
    const measured = cat.checks.filter((c) => c.status !== 'n/a')
    cat.max = cat.checks.reduce((sum, c) => sum + c.max, 0)
    cat.measuredMax = measured.reduce((sum, c) => sum + c.max, 0)
    cat.score = measured.length === 0 ? null : Math.round(measured.reduce((sum, c) => sum + c.points, 0))
  }
  const earned = CATEGORY_KEYS.reduce((sum, k) => sum + (details[k]?.score ?? 0), 0)
  const possible = CATEGORY_KEYS.reduce((sum, k) => sum + (details[k]?.measuredMax ?? 0), 0)
  const total = possible > 0 ? Math.round((earned / possible) * 100) : 0
  const grade = total >= 85 ? 'Strong' : total >= 70 ? 'Leaking' : total >= 50 ? 'Bleeding' : 'Critical'
  return {
    aiVisibility: details.aiVisibility?.score ?? null,
    jobCapture: details.jobCapture?.score ?? null,
    googleBusinessProfile: details.googleBusinessProfile?.score ?? null,
    websiteQuality: details.websiteQuality?.score ?? null,
    reviews: details.reviews?.score ?? null,
    localVisibility: details.localVisibility?.score ?? null,
    onlineFootprint: details.onlineFootprint?.score ?? null,
    marketingSignals: details.marketingSignals?.score ?? null,
    total,
    grade,
    details,
  }
}

export function setCheckNa(
  details: import('../types').ScorecardScores['details'],
  category: string,
  name: string
): void {
  const check = details[category]?.checks.find((c) => c.name === name)
  if (check) {
    check.status = 'n/a'
    check.points = 0
  }
}
