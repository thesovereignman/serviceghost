import type { QualificationTier } from '@/types'

export type PresencePackageKey =
  | 'presence-fix'
  | 'lead-gen-website'
  | 'local-domination'
  | 'growth-engine'
  | 'nurture'

export interface PresenceScoreInput {
  rating: number | null
  reviewCount: number | null
  hasWebsite: boolean
  pagespeedMobile: number | null
  sslValid: boolean | null
  yearsOnMap: number | null
}

export interface PresenceScoreResult {
  score: number
  tier: QualificationTier
  recommendedPackage: PresencePackageKey
  packageLabel: string
  primaryRevenueLeak: string
  summary: string
  signals: string[]
}

const PACKAGE_LABELS: Record<PresencePackageKey, string> = {
  'presence-fix': 'Presence Fix',
  'lead-gen-website': 'Lead-Gen Website',
  'local-domination': 'Local Domination',
  'growth-engine': 'Growth Engine',
  nurture: 'Nurture',
}

/**
 * Scores a local business for Service Ghost sales opportunity.
 *
 * Higher does not mean "healthier business." Higher means the business looks
 * established enough to pay, while its digital presence is visibly leaking
 * trust, calls, or booked jobs.
 */
export function scorePresence(input: PresenceScoreInput): PresenceScoreResult {
  const rating = input.rating ?? 0
  const reviews = input.reviewCount ?? 0
  const years = input.yearsOnMap ?? 0
  const signals: string[] = []

  let score = 0

  if (reviews >= 5 && reviews <= 50) {
    score += 22
    signals.push('Enough reviews to prove demand, but not enough to dominate locally')
  } else if (reviews > 50 && reviews < 100) {
    score += 12
    signals.push('Solid review base with room to widen the local moat')
  } else if (reviews > 0 && reviews < 5) {
    score += 8
    signals.push('Thin review base creates a trust gap before customers call')
  }

  if (rating >= 4.5) {
    score += 16
    signals.push('Strong rating suggests customers like the service')
  } else if (rating >= 4.2) {
    score += 10
    signals.push('Good rating can support a stronger lead-gen presence')
  } else if (reviews >= 5) {
    score += 6
    signals.push('Rating has enough history to justify reputation work')
  }

  if (!input.hasWebsite) {
    score += 34
    signals.push('No website means Google, reviews, and social have to do all the selling')
  } else if (input.pagespeedMobile != null) {
    if (input.pagespeedMobile < 40) {
      score += 28
      signals.push('Very slow mobile site likely loses impatient local searchers')
    } else if (input.pagespeedMobile < 60) {
      score += 20
      signals.push('Mobile site speed is weak enough to hurt conversion')
    } else if (input.pagespeedMobile < 75) {
      score += 10
      signals.push('Mobile experience has visible room to improve')
    }
  } else {
    score += 8
    signals.push('Website exists, but performance still needs verification')
  }

  if (input.hasWebsite && input.sslValid === false) {
    score += 8
    signals.push('Invalid SSL creates an avoidable trust problem')
  }

  if (years >= 5) {
    score += 10
    signals.push('Established business with years of local presence')
  } else if (years >= 3) {
    score += 5
    signals.push('Enough operating history to justify a digital upgrade')
  }

  score = Math.max(0, Math.min(100, score))

  let tier: QualificationTier
  if (score >= 65) tier = 'gold'
  else if (score >= 40) tier = 'silver'
  else tier = 'skip'

  const recommendedPackage = choosePackage(input)
  const primaryRevenueLeak = choosePrimaryLeak(input)

  return {
    score,
    tier,
    recommendedPackage,
    packageLabel: PACKAGE_LABELS[recommendedPackage],
    primaryRevenueLeak,
    summary: `${PACKAGE_LABELS[recommendedPackage]} fit: ${primaryRevenueLeak}`,
    signals,
  }
}

function choosePackage(input: PresenceScoreInput): PresencePackageKey {
  const reviews = input.reviewCount ?? 0
  const rating = input.rating ?? 0

  if (!input.hasWebsite || input.sslValid === false || (input.pagespeedMobile ?? 100) < 60) {
    return 'lead-gen-website'
  }

  if (reviews < 25 || rating < 4.3) {
    return 'presence-fix'
  }

  if (reviews >= 100 && rating >= 4.5 && (input.pagespeedMobile ?? 0) >= 75) {
    return 'growth-engine'
  }

  if (reviews >= 25 && rating >= 4.3) {
    return 'local-domination'
  }

  return 'nurture'
}

function choosePrimaryLeak(input: PresenceScoreInput): string {
  if (!input.hasWebsite) {
    return 'No owned website to turn local interest into booked leads'
  }

  if (input.sslValid === false) {
    return 'Website trust issue caused by invalid SSL'
  }

  if ((input.pagespeedMobile ?? 100) < 40) {
    return 'Very slow mobile website likely costing calls and form fills'
  }

  if ((input.pagespeedMobile ?? 100) < 60) {
    return 'Weak mobile experience is making the business look less credible'
  }

  if ((input.reviewCount ?? 0) < 10) {
    return 'Thin review base makes competitors look safer'
  }

  if ((input.rating ?? 0) < 4.3 && (input.reviewCount ?? 0) >= 5) {
    return 'Review reputation needs repair before more traffic compounds'
  }

  return 'Digital presence can be expanded into a stronger local lead engine'
}
