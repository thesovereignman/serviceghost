import type { QualificationTier } from '@/types'
import {
  scorePresence,
  type PresencePackageKey,
  type PresenceScoreInput,
} from '@/lib/presence/score'

/**
 * Inputs needed to score a prospect. Pulled from a Prospect row plus
 * the PageSpeed result.
 */
export type QualifyInput = PresenceScoreInput

export interface QualifyResult {
  score: number
  tier: QualificationTier
  recommendedPackage: PresencePackageKey
  packageLabel: string
  primaryRevenueLeak: string
  signals: string[]
}

/**
 * Score a prospect 0–100 using the algorithm from CLAUDE.md.
 * Higher = better lead (per the playbook's "sweet spot" pattern: an
 * established business with a poor web presence).
 *
 * Pure function — easy to unit-test, no I/O.
 */
export function qualify(input: QualifyInput): QualifyResult {
  const result = scorePresence(input)

  return {
    score: result.score,
    tier: result.tier,
    recommendedPackage: result.recommendedPackage,
    packageLabel: result.packageLabel,
    primaryRevenueLeak: result.primaryRevenueLeak,
    signals: result.signals,
  }
}
