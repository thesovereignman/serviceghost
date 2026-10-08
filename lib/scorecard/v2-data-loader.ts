/**
 * V2 Scorecard Data Loader
 * Loads per-prospect v2 scorecard data from versioned fixtures
 */

import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import type { UltimateScorecardResult } from './types'

/**
 * Load v2 scorecard data for a prospect
 * Returns null if no v2 data exists (prospect falls back to v1 rendering)
 */
export function loadV2ScorecardData(prospectId: string): UltimateScorecardResult | null {
  const v2DataPath = join(process.cwd(), 'lib', 'scorecard', 'v2-data', `${prospectId}.json`)
  
  if (!existsSync(v2DataPath)) {
    return null
  }
  
  try {
    const data = JSON.parse(readFileSync(v2DataPath, 'utf-8'))
    return data as UltimateScorecardResult
  } catch (error) {
    console.error(`Failed to load v2 data for prospect ${prospectId}:`, error)
    return null
  }
}

/**
 * Check if v2 data exists for a prospect
 */
export function hasV2Data(prospectId: string): boolean {
  const v2DataPath = join(process.cwd(), 'lib', 'scorecard', 'v2-data', `${prospectId}.json`)
  return existsSync(v2DataPath)
}
