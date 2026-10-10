import { TRADES } from '@/lib/seo/pseo/trades'

/** 23 `/for` trades plus Other — assessment capture select. */
export const ASSESSMENT_TRADE_OPTIONS = [...TRADES.map((t) => t.name), 'Other'] as const

export type AssessmentTrade = (typeof ASSESSMENT_TRADE_OPTIONS)[number]

const TRADE_SET = new Set<string>(ASSESSMENT_TRADE_OPTIONS)

export function isAssessmentTrade(value: string): value is AssessmentTrade {
  return TRADE_SET.has(value)
}
