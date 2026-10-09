/**
 * Master switch and related flags. All default OFF / conservative.
 * Read process.env directly so missing vars never crash boot.
 */

import {
  parseScorecardTier,
  tierForTrigger,
  type ScorecardTier,
  type ScorecardTrigger,
} from './tiers'

export function isScorecardAutoflowEnabled(): boolean {
  return process.env.SCORECARD_AUTOFLOW_ENABLED === 'true'
}

export function isScorecardAutoflowFixture(): boolean {
  return process.env.SCORECARD_AUTOFLOW_FIXTURE === 'true'
}

export function isPerplexityEnabled(): boolean {
  return process.env.SCORECARD_PERPLEXITY_ENABLED === 'true'
}

/** Phase 2a SEO data (OpenSEO-priced pulls, cache, tiers). Default off. */
export function isScorecardSeoDataEnabled(): boolean {
  return process.env.SCORECARD_SEO_DATA_ENABLED === 'true'
}

export function hasDataForSeoCreds(): boolean {
  return Boolean(process.env.DATAFORSEO_LOGIN && process.env.DATAFORSEO_PASSWORD)
}

export function scorecardCostCapUsd(): number {
  const raw = process.env.SCORECARD_COST_CAP_USD
  if (!raw) return 1
  const n = Number.parseFloat(raw)
  return Number.isFinite(n) && n > 0 ? n : 1
}

export function scorecardDefaultTier(): ScorecardTier {
  return parseScorecardTier(process.env.SCORECARD_TIER) ?? 'standard'
}

export function resolveScorecardTier(trigger?: ScorecardTrigger | null): ScorecardTier {
  if (trigger) return tierForTrigger(trigger)
  return scorecardDefaultTier()
}
