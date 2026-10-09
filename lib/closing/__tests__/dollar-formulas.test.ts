import { describe, expect, it } from 'vitest'
import { CLOSING_ESTIMATE_PENDING } from '../copy'
import { DOLLAR_ESTIMATE_CONFIG, estimateLeakDollars } from '../dollar-formulas'

describe('dollar estimates', () => {
  it('never invents a number while constants are unapproved', () => {
    expect(DOLLAR_ESTIMATE_CONFIG.approved).toBe(false)
    expect(DOLLAR_ESTIMATE_CONFIG.leakShareOfSpend).toBeNull()
    expect(estimateLeakDollars(null).label).toBe(CLOSING_ESTIMATE_PENDING)
    expect(
      estimateLeakDollars({
        monthlyInboundCalls: '50_to_150',
        monthlyLeadSpend: '3k_to_10k',
      }).label
    ).toBe(CLOSING_ESTIMATE_PENDING)
  })
})
