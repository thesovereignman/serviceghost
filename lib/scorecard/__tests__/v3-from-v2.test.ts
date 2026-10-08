import { describe, expect, it } from 'vitest'
import { loadV2ScorecardData } from '../v2-data-loader'
import { loadV3ScorecardData } from '../v3/v3-data-loader'
import { buildV3FromV2 } from '../v3/from-v2'
import { V3_CHECKS } from '../v3/catalog'

const APT = '51d29370-2667-4876-b062-d6fce081b48f'

describe('v3 from v2 (APT)', () => {
  it('builds 72 checks without throwing on the bundled v2 record', () => {
    const v2 = loadV2ScorecardData(APT)
    expect(v2).not.toBeNull()
    const v3 = buildV3FromV2(v2!)
    expect(v3.checks).toHaveLength(V3_CHECKS.length)
    expect(v3.directories).toHaveLength(39)
    expect(v3.schemaVersion).toBe(3)
  })

  it('keeps the generated APT golden: 12/78 → 15/100, v3 flag data present', () => {
    const v3 = loadV3ScorecardData(APT)
    expect(v3).not.toBeNull()
    expect(v3!.scores.earnedPoints).toBe(12)
    expect(v3!.scores.measuredMax).toBe(78)
    expect(v3!.scores.total).toBe(15)
    expect(v3!.cover.h1).toMatch(/not private/i)
    expect(v3!.topFindings.length).toBeGreaterThanOrEqual(3)
    expect(v3!.topFindings.length).toBeLessThanOrEqual(5)
    expect(v3!.internalLeadPriority).toBeGreaterThan(0)
    expect(JSON.stringify({
      working: v3!.working,
      cover: v3!.cover,
      topFindings: v3!.topFindings,
      chatVendor: v3!.website.chatVendor,
      chatNote: v3!.checks.find(c => c.key === 'capture.chat')?.note,
    })).not.toMatch(/GoHighLevel|HighLevel/i)
    expect(v3!.working).toBe('A chat widget does load on every page.')
  })

  it('does not count after-hours, Facebook, or feed-only dirs against the score', () => {
    const v3 = loadV3ScorecardData(APT)!
    const after = v3.checks.find(c => c.key === 'capture.after_hours')
    const fb = v3.checks.find(c => c.key === 'reviews.facebook')
    expect(after?.status).toBe('n/a')
    expect(fb?.status).toBe('blocked')
    expect(v3.directories.filter(d => d.status === 'blocked').map(d => d.name).sort()).toEqual(
      ['AroundMe', 'Navmii', 'PropertyCapsule', 'Waze', 'Where To?'].sort(),
    )
  })
})
