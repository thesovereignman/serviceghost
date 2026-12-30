import {
  V3_CATEGORIES,
  V3_CATEGORY_MAX,
  type V3CategoryKey,
} from './catalog'
import type { V3CategoryScore, V3CheckResult, V3Scores } from './types'

function emptyCategory(key: V3CategoryKey): V3CategoryScore {
  return {
    key,
    score: null,
    measuredMax: 0,
    max: V3_CATEGORY_MAX[key],
    checks: [],
  }
}

/**
 * Score v3 checks. n/a and blocked are left out of the denominator.
 * Category scores are earned points (not rescaled). The overall total
 * is earned / measuredMax × 100.
 */
export function scoreV3(checks: V3CheckResult[]): V3Scores {
  const categories = Object.fromEntries(
    V3_CATEGORIES.map(c => [c.key, emptyCategory(c.key)]),
  ) as Record<V3CategoryKey, V3CategoryScore>

  for (const check of checks) {
    if (check.category === 'report') continue
    const key = check.category
    categories[key].checks.push(check)
  }

  let earnedPoints = 0
  let measuredMax = 0
  const rubricMax = Object.values(V3_CATEGORY_MAX).reduce((a, b) => a + b, 0)

  for (const cat of Object.values(categories)) {
    const measured = cat.checks.filter(c => c.status !== 'n/a' && c.status !== 'blocked' && c.points > 0)
    cat.measuredMax = measured.reduce((sum, c) => sum + c.points, 0)
    const earned = measured.reduce((sum, c) => sum + c.earned, 0)
    cat.score = cat.measuredMax === 0 ? null : earned
    earnedPoints += earned
    measuredMax += cat.measuredMax
  }

  const total = measuredMax > 0 ? Math.round((earnedPoints / measuredMax) * 100) : 0

  return { total, earnedPoints, measuredMax, rubricMax, categories }
}

export function naCheck(partial: Omit<V3CheckResult, 'earned' | 'status'> & { status?: V3CheckResult['status'] }): V3CheckResult {
  return {
    ...partial,
    earned: 0,
    status: partial.status ?? 'n/a',
  }
}

export function scoredCheck(
  base: Omit<V3CheckResult, 'earned' | 'status'>,
  earned: number,
  status: Exclude<V3CheckResult['status'], 'n/a' | 'blocked'>,
): V3CheckResult {
  return { ...base, earned, status }
}
