import { describe, expect, it } from 'vitest'
import {
  SCORECARD_UNLOCK_PURPOSE,
  buildScorecardUrl,
  isScorecardUnlockMetadata,
  resolveScorecardUnlock,
} from '../unlock-metadata'

const APT_URL = 'https://serviceghost.ai/scorecard/3a6bc142-42f8-410e-836e-1f6306191df7/v3'

describe('resolveScorecardUnlock', () => {
  it('ignores sessions that are not scorecard unlocks', () => {
    expect(isScorecardUnlockMetadata({ purpose: 'something_else' })).toBe(false)
    expect(resolveScorecardUnlock({}, {})).toBeNull()
    expect(resolveScorecardUnlock(null, undefined)).toBeNull()
  })

  it('reads payment link metadata when the session has none', () => {
    const unlock = resolveScorecardUnlock(
      {},
      { purpose: SCORECARD_UNLOCK_PURPOSE, prospect: 'advanced-prop-tech', scorecard_url: APT_URL }
    )
    expect(unlock).toEqual({
      scorecardId: null,
      scorecardUrl: APT_URL,
      prospect: 'advanced-prop-tech',
      metadataSource: 'payment_link',
    })
  })

  it('builds the URL from scorecard_id when no scorecard_url is given', () => {
    const unlock = resolveScorecardUnlock({ scorecard_id: 'abc-123' }, null, 'https://serviceghost.ai/')
    expect(unlock?.scorecardId).toBe('abc-123')
    expect(unlock?.scorecardUrl).toBe('https://serviceghost.ai/scorecard/abc-123/v3')
    expect(unlock?.metadataSource).toBe('session')
  })

  it('rejects non-https scorecard URLs and falls back to scorecard_id', () => {
    expect(
      resolveScorecardUnlock({ purpose: SCORECARD_UNLOCK_PURPOSE, scorecard_url: 'javascript:alert(1)' })
    ).toBeNull()
    expect(
      resolveScorecardUnlock({ scorecard_id: 'x1', scorecard_url: 'http://evil.test' })?.scorecardUrl
    ).toBe(buildScorecardUrl('x1'))
  })
})
