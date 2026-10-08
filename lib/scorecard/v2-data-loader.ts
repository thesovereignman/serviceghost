/**
 * V2 Scorecard Data Loader
 * Per-prospect v2 scorecard records are generated offline by
 * scripts/generate-v2-scorecard.ts and bundled as static JSON imports,
 * so the route never reads the filesystem at request time.
 */

import type { UltimateScorecardResult } from './types'
import { V2_SCORECARDS } from './v2-data'

export interface V2Directory {
  name: string
  status: 'found' | 'not_found' | 'not_checked'
  note: string
}

export interface V2MapsGridKeyword {
  keyword: string
  points: number
  foundPoints: number
  leader: string | null
  leaderPoints: number
  /** Rank at each grid point, row 0 = north; null = not in the top 20 */
  grid: Array<Array<number | null>>
}

export interface V2AiAnswer {
  engine: string
  prompt: string
  kind: 'buyer' | 'brand'
  /** False when the engine showed no AI answer for the prompt */
  answered: boolean
  mentioned: boolean
}

export interface V2ScorecardRecord {
  schemaVersion: 2
  prospectId: string
  business: {
    name: string
    website: string | null
    websiteLabel: string | null
    market: string
    trade: string
    /** Completes "When buyers ask AI for ..." */
    buyerQuestion: string
  }
  capturedAt: string
  generatedAt: string
  verdict: string
  /** Most important measured problems, most urgent first */
  topFindings: string[]
  result: UltimateScorecardResult
  /** Plain-English evidence per check, keyed `${categoryKey}::${checkName}` */
  checkNotes: Record<string, string>
  ai: {
    answers: V2AiAnswer[]
    namedInstead: Array<{ name: string; answers: number }>
    quote: { engine: string; prompt: string; text: string } | null
  }
  /** Google Maps search the competitor cards come from */
  competitorSearch: { keyword: string; location: string }
  directories: V2Directory[]
  mapsGrid: {
    /** Completes "centred on ..." */
    center: string
    spacingMiles: number | null
    keywords: V2MapsGridKeyword[]
  }
}

export function checkNoteKey(categoryKey: string, checkName: string): string {
  return `${categoryKey}::${checkName}`
}

/**
 * Returns null when no v2 record exists, so the route can fall back to v1.
 */
export function loadV2ScorecardData(prospectId: string): V2ScorecardRecord | null {
  return Object.prototype.hasOwnProperty.call(V2_SCORECARDS, prospectId)
    ? V2_SCORECARDS[prospectId]
    : null
}
