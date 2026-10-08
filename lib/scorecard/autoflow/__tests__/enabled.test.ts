import { afterEach, describe, expect, it } from 'vitest'
import {
  isScorecardAutoflowEnabled,
  isScorecardAutoflowFixture,
  isPerplexityEnabled,
  scorecardCostCapUsd,
} from '../enabled'

const KEYS = [
  'SCORECARD_AUTOFLOW_ENABLED',
  'SCORECARD_AUTOFLOW_FIXTURE',
  'SCORECARD_PERPLEXITY_ENABLED',
  'SCORECARD_COST_CAP_USD',
] as const

describe('scorecard autoflow flags', () => {
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    for (const key of KEYS) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function snapshot() {
    for (const key of KEYS) prev[key] = process.env[key]
  }

  it('is off unless the master switch is the string true', () => {
    snapshot()
    delete process.env.SCORECARD_AUTOFLOW_ENABLED
    expect(isScorecardAutoflowEnabled()).toBe(false)
    process.env.SCORECARD_AUTOFLOW_ENABLED = 'false'
    expect(isScorecardAutoflowEnabled()).toBe(false)
    process.env.SCORECARD_AUTOFLOW_ENABLED = 'TRUE'
    expect(isScorecardAutoflowEnabled()).toBe(false)
    process.env.SCORECARD_AUTOFLOW_ENABLED = 'true'
    expect(isScorecardAutoflowEnabled()).toBe(true)
  })

  it('keeps fixture and Perplexity off by default', () => {
    snapshot()
    delete process.env.SCORECARD_AUTOFLOW_FIXTURE
    delete process.env.SCORECARD_PERPLEXITY_ENABLED
    expect(isScorecardAutoflowFixture()).toBe(false)
    expect(isPerplexityEnabled()).toBe(false)
  })

  it('defaults the cost cap to $1', () => {
    snapshot()
    delete process.env.SCORECARD_COST_CAP_USD
    expect(scorecardCostCapUsd()).toBe(1)
    process.env.SCORECARD_COST_CAP_USD = '0.75'
    expect(scorecardCostCapUsd()).toBe(0.75)
  })
})
