import { MARKETS, marketPath, type Market } from '@/lib/seo/pseo/markets'
import { TRADES, tradePath, type Trade } from '@/lib/seo/pseo/trades'

/** Shared intent patterns expanded ICP searches — for research + on-page targeting. */
export const INTENT_CLUSTERS = [
  {
    id: 'missed-calls',
    label: 'Missed / after-hours calls',
    patterns: [
      'missed call answering for {trade}',
      'after hours answering for {trade}',
      'missed call text back {trade}',
      'after hours calls {trade} business',
    ],
  },
  {
    id: 'capture-site',
    label: 'Weak mobile capture / lead-capture site',
    patterns: [
      'lead capture website for {trade}',
      'mobile lead capture site {trade}',
      'DFY website for {trade}',
      'job capture for {trade}',
    ],
  },
  {
    id: 'ghl',
    label: 'Lead capture / CRM install intent',
    patterns: [
      'Lead capture for {trade}',
      'Lead capture setup {trade} company',
      'lead capture {trade}',
    ],
  },
  {
    id: 'geo',
    label: 'Geo + trade',
    patterns: [
      'job capture {city} contractors',
      'missed call answering {city} {trade}',
      'lead capture website {city} {trade}',
      'after hours {trade} {city}',
    ],
  },
] as const

export function allTradePaths(): string[] {
  return TRADES.map((t) => tradePath(t.slug))
}

export function allMarketPaths(): string[] {
  return MARKETS.map((m) => marketPath(m.slug))
}

/** Allowlisted pSEO URLs for sitemap (trade hub + every trade). Markets are noindex and omitted. */
export function pseoSitemapPaths(): string[] {
  return ['/for', ...allTradePaths()]
}

export function expandKeywordExamples(limitPerTrade = 2): { trade: string; keywords: string[] }[] {
  return TRADES.map((t) => ({
    trade: t.name,
    keywords: [...t.primaryKeywords.slice(0, limitPerTrade), ...t.secondaryKeywords.slice(0, 1)],
  }))
}

export type { Trade, Market }
export { TRADES, MARKETS, tradePath, marketPath }
