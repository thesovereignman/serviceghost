/**
 * Master switch and related flags. All default OFF / conservative.
 * Read process.env directly so missing vars never crash boot.
 */

export function isScorecardAutoflowEnabled(): boolean {
  return process.env.SCORECARD_AUTOFLOW_ENABLED === 'true'
}

export function isScorecardAutoflowFixture(): boolean {
  return process.env.SCORECARD_AUTOFLOW_FIXTURE === 'true'
}

export function isPerplexityEnabled(): boolean {
  return process.env.SCORECARD_PERPLEXITY_ENABLED === 'true'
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
