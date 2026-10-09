/**
 * Dollar-estimate constants for teaser leak cards.
 *
 * NEEDS JASON'S APPROVAL.
 * Until `approved` is true, no dollar figure is rendered anywhere.
 * Do not invent job values, close rates, or leak percentages.
 */

import type { CallBucket, SpendBucket } from './copy'
import { CLOSING_ESTIMATE_PENDING } from './copy'

export const DOLLAR_ESTIMATE_CONFIG = {
  /** Flip only after Jason approves the midpoints and the formula in writing. */
  approved: false,
  /**
   * Midpoint dollars for each monthly lead-spend bucket.
   * Null until Jason names the numbers. Do not fill these in.
   */
  spendMidpointUsd: {
    under_1k: null as number | null,
    '1k_to_3k': null as number | null,
    '3k_to_10k': null as number | null,
    '10k_plus': null as number | null,
  },
  /**
   * Midpoint monthly inbound-call counts per bucket.
   * Null until Jason names the numbers. Do not fill these in.
   */
  callMidpoint: {
    under_50: null as number | null,
    '50_to_150': null as number | null,
    '150_to_400': null as number | null,
    '400_plus': null as number | null,
  },
  /** Share of monthly spend attributed to one leak. Null until approved. */
  leakShareOfSpend: null as number | null,
  formulaFootnote: '[JASON: formula footnote, pending approval]',
} as const

export type QualifyAnswers = {
  monthlyInboundCalls: CallBucket
  monthlyLeadSpend: SpendBucket
}

export type LeakEstimate = {
  label: string
  footnote: string | null
}

/**
 * A dollar figure is allowed only when:
 * 1. Jason has approved the constants (`approved === true`)
 * 2. Every constant the formula needs is a real number
 * 3. The lead answered both qualify questions
 *
 * Otherwise return the pending label. Never invent a number.
 */
export function estimateLeakDollars(
  answers: QualifyAnswers | null | undefined
): LeakEstimate {
  if (!answers) {
    return { label: CLOSING_ESTIMATE_PENDING, footnote: null }
  }
  if (!DOLLAR_ESTIMATE_CONFIG.approved) {
    return { label: CLOSING_ESTIMATE_PENDING, footnote: null }
  }
  const spend = DOLLAR_ESTIMATE_CONFIG.spendMidpointUsd[answers.monthlyLeadSpend]
  const calls = DOLLAR_ESTIMATE_CONFIG.callMidpoint[answers.monthlyInboundCalls]
  const share = DOLLAR_ESTIMATE_CONFIG.leakShareOfSpend
  if (spend == null || calls == null || share == null) {
    return { label: CLOSING_ESTIMATE_PENDING, footnote: null }
  }
  if (!Number.isFinite(spend) || !Number.isFinite(calls) || !Number.isFinite(share)) {
    return { label: CLOSING_ESTIMATE_PENDING, footnote: null }
  }
  const usd = Math.round(spend * share)
  if (!Number.isFinite(usd) || usd < 0) {
    return { label: CLOSING_ESTIMATE_PENDING, footnote: null }
  }
  return {
    label: `About $${usd.toLocaleString('en-US')} / month`,
    footnote: DOLLAR_ESTIMATE_CONFIG.formulaFootnote,
  }
}
