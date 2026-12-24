import { describe, expect, it } from 'vitest'
import {
  V3_CHECKS,
  V3_DIRECTORIES,
  V3_CATEGORY_MAX,
  scoredPointsTotal,
  FEED_ONLY_DIRECTORY_NAMES,
} from '../v3/catalog'
import { scoreV3 } from '../v3/scoring'
import type { V3CheckResult } from '../v3/types'

describe('v3 catalog', () => {
  it('has 72 checks and 39 directories', () => {
    expect(V3_CHECKS).toHaveLength(72)
    expect(V3_CHECKS.map(c => c.id)).toEqual([...Array(72)].map((_, i) => i + 1))
    expect(V3_DIRECTORIES).toHaveLength(39)
  })

  it('scored points sum to 100 and category maxes match', () => {
    expect(scoredPointsTotal()).toBe(100)
    expect(Object.values(V3_CATEGORY_MAX).reduce((a, b) => a + b, 0)).toBe(100)
    for (const [key, max] of Object.entries(V3_CATEGORY_MAX)) {
      const sum = V3_CHECKS.filter(c => c.category === key).reduce((s, c) => s + c.points, 0)
      expect(sum, key).toBe(max)
    }
  })

  it('marks the five app-only directories as feed-only', () => {
    expect(FEED_ONLY_DIRECTORY_NAMES.sort()).toEqual(
      ['AroundMe', 'Navmii', 'PropertyCapsule', 'Waze', 'Where To?'].sort(),
    )
  })
})

describe('scoreV3', () => {
  it('leaves n/a and blocked out of the denominator', () => {
    const checks: V3CheckResult[] = [
      {
        id: 1, key: 'ai.google_aio', name: 'AIO', category: 'aiVisibility',
        points: 9, earned: 0, status: 'fail', collection: 'live', note: '',
      },
      {
        id: 13, key: 'capture.after_hours', name: 'Call', category: 'jobCapture',
        points: 5, earned: 0, status: 'n/a', collection: 'operator', note: '',
      },
      {
        id: 42, key: 'reviews.facebook', name: 'FB', category: 'reviews',
        points: 1, earned: 0, status: 'blocked', collection: 'blocked', note: '',
      },
      {
        id: 8, key: 'capture.tap_to_call', name: 'Tap', category: 'jobCapture',
        points: 4, earned: 4, status: 'pass', collection: 'live', note: '',
      },
    ]
    const scores = scoreV3(checks)
    expect(scores.earnedPoints).toBe(4)
    expect(scores.measuredMax).toBe(13) // 9 + 4
    expect(scores.total).toBe(Math.round(4 / 13 * 100))
    expect(scores.categories.jobCapture.score).toBe(4)
    expect(scores.categories.jobCapture.measuredMax).toBe(4)
    expect(scores.categories.reviews.score).toBeNull()
  })
})
