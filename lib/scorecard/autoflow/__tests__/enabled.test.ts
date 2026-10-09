import { afterEach, describe, expect, it } from 'vitest'
import {
  isScorecardAutoflowEnabled,
  isScorecardAutoflowFixture,
  isPerplexityEnabled,
  isScorecardSeoDataEnabled,
  resolveScorecardTier,
  scorecardCostCapUsd,
  scorecardDefaultTier,
} from '../enabled'

const KEYS = [
  'SCORECARD_AUTOFLOW_ENABLED',
  'SCORECARD_AUTOFLOW_FIXTURE',
  'SCORECARD_PERPLEXITY_ENABLED',
  'SCORECARD_COST_CAP_USD',
  'SCORECARD_SEO_DATA_ENABLED',
  'SCORECARD_TIER',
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

  it('keeps fixture, Perplexity, and SEO data off by default', () => {
    snapshot()
    delete process.env.SCORECARD_AUTOFLOW_FIXTURE
    delete process.env.SCORECARD_PERPLEXITY_ENABLED
    delete process.env.SCORECARD_SEO_DATA_ENABLED
    expect(isScorecardAutoflowFixture()).toBe(false)
    expect(isPerplexityEnabled()).toBe(false)
    expect(isScorecardSeoDataEnabled()).toBe(false)
  })

  it('resolves lean for scraped Gold/Silver and standard for inbound assessments', () => {
    snapshot()
    delete process.env.SCORECARD_TIER
    expect(scorecardDefaultTier()).toBe('standard')
    expect(resolveScorecardTier('scraped')).toBe('lean')
    expect(resolveScorecardTier('inbound')).toBe('standard')
    expect(resolveScorecardTier('booked_call')).toBe('full')
    expect(resolveScorecardTier('paid_report')).toBe('full')
    process.env.SCORECARD_TIER = 'lean'
    expect(scorecardDefaultTier()).toBe('lean')
  })

  it('defaults the cost cap to $1', () => {
    snapshot()
    delete process.env.SCORECARD_COST_CAP_USD
    expect(scorecardCostCapUsd()).toBe(1)
    process.env.SCORECARD_COST_CAP_USD = '0.75'
    expect(scorecardCostCapUsd()).toBe(0.75)
  })
})
