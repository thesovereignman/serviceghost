/**
 * Closing-flow switches. All default OFF.
 * Read process.env directly so missing vars never crash boot.
 * Only the exact string "true" turns a switch on.
 */

export function isClosingFlowEnabled(): boolean {
  return process.env.CLOSING_FLOW_ENABLED === 'true'
}

export function isScorecardPaywallEnabled(): boolean {
  return process.env.SCORECARD_PAYWALL_ENABLED === 'true'
}

export function isClosingFollowupEnabled(): boolean {
  return process.env.CLOSING_FOLLOWUP_ENABLED === 'true'
}

/** $97 unlock link renders only when both master switches are the string "true". */
export function isUnlockLinkEnabled(): boolean {
  return isClosingFlowEnabled() && isScorecardPaywallEnabled()
}

export function isPreviewEnv(): boolean {
  return process.env.VERCEL_ENV === 'preview'
}

export function isProductionEnv(): boolean {
  return process.env.VERCEL_ENV === 'production'
}

/** Follow-up email + GHL task actually execute only in production with both switches on. */
export function shouldExecuteFollowup(): boolean {
  return (
    isClosingFlowEnabled() &&
    isClosingFollowupEnabled() &&
    isProductionEnv()
  )
}

export function followupDryRunReason(): string | null {
  if (!isClosingFlowEnabled()) return 'closing_flow_off'
  if (!isClosingFollowupEnabled()) return 'followup_off'
  if (!isProductionEnv()) return 'not_production'
  return null
}
