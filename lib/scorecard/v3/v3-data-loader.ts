import type { V3ScorecardRecord } from './types'
import { V3_SCORECARDS } from './v3-data'

export function loadV3ScorecardData(prospectId: string): V3ScorecardRecord | null {
  return Object.prototype.hasOwnProperty.call(V3_SCORECARDS, prospectId)
    ? V3_SCORECARDS[prospectId]
    : null
}

export function wantsScorecardV3(searchParams: { v?: string } | undefined): boolean {
  return searchParams?.v === '3'
}
