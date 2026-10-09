import { afterEach, describe, expect, it } from 'vitest'
import {
  followupDryRunReason,
  isClosingFlowEnabled,
  isClosingFollowupEnabled,
  isPreviewEnv,
  isProductionEnv,
  isScorecardPaywallEnabled,
  isUnlockLinkEnabled,
  shouldExecuteFollowup,
} from '../enabled'

const KEYS = [
  'CLOSING_FLOW_ENABLED',
  'SCORECARD_PAYWALL_ENABLED',
  'CLOSING_FOLLOWUP_ENABLED',
  'VERCEL_ENV',
] as const

describe('closing-flow flags', () => {
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    for (const key of KEYS) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function snap() {
    for (const key of KEYS) prev[key] = process.env[key]
  }

  it('is off unless the master switch is the string true', () => {
    snap()
    delete process.env.CLOSING_FLOW_ENABLED
    expect(isClosingFlowEnabled()).toBe(false)
    process.env.CLOSING_FLOW_ENABLED = 'false'
    expect(isClosingFlowEnabled()).toBe(false)
    process.env.CLOSING_FLOW_ENABLED = 'TRUE'
    expect(isClosingFlowEnabled()).toBe(false)
    process.env.CLOSING_FLOW_ENABLED = 'true'
    expect(isClosingFlowEnabled()).toBe(true)
  })

  it('shows the $97 link only when both switches are true', () => {
    snap()
    delete process.env.CLOSING_FLOW_ENABLED
    delete process.env.SCORECARD_PAYWALL_ENABLED
    expect(isUnlockLinkEnabled()).toBe(false)
    process.env.CLOSING_FLOW_ENABLED = 'true'
    expect(isUnlockLinkEnabled()).toBe(false)
    process.env.SCORECARD_PAYWALL_ENABLED = 'true'
    expect(isUnlockLinkEnabled()).toBe(true)
    expect(isScorecardPaywallEnabled()).toBe(true)
  })

  it('follow-up executes only when both switches are true in production', () => {
    snap()
    delete process.env.CLOSING_FLOW_ENABLED
    delete process.env.CLOSING_FOLLOWUP_ENABLED
    delete process.env.VERCEL_ENV
    expect(shouldExecuteFollowup()).toBe(false)
    expect(followupDryRunReason()).toBe('closing_flow_off')
    process.env.CLOSING_FLOW_ENABLED = 'true'
    expect(followupDryRunReason()).toBe('followup_off')
    process.env.CLOSING_FOLLOWUP_ENABLED = 'true'
    expect(isClosingFollowupEnabled()).toBe(true)
    expect(followupDryRunReason()).toBe('not_production')
    process.env.VERCEL_ENV = 'preview'
    expect(isPreviewEnv()).toBe(true)
    expect(shouldExecuteFollowup()).toBe(false)
    process.env.VERCEL_ENV = 'production'
    expect(isProductionEnv()).toBe(true)
    expect(shouldExecuteFollowup()).toBe(true)
    expect(followupDryRunReason()).toBeNull()
  })
})
