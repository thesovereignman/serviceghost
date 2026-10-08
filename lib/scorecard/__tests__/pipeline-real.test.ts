import { describe, it, expect } from 'vitest'
import { runAdvancedPropTechScorecard } from '../pipeline-real'
import { CATEGORY_ORDER } from '../scoring'

describe('runAdvancedPropTechScorecard (golden fixture run)', () => {
  const result = runAdvancedPropTechScorecard()
  const { findings, scores } = result

  it('reads 0 reviews, no rating, and a competitor median of 13 (13, 1, 93)', () => {
    expect(findings.reviewCount.value.count).toBe(0)
    expect(findings.reviewCount.value.competitorMedian).toBe(13)
    expect(findings.reviewCount.value.competitorCounts).toEqual([13, 1, 93])
    expect(findings.starRating.value).toBeNull()
    expect(findings.ownerResponseRate.value).toBeNull()
    expect(findings.reviewVelocity.value).toEqual({ last90Days: 0, competitorMedian: 0 })
  })

  it('names the Maps top 3 from the access-control search', () => {
    expect(result.competitorKeyword).toBe('access control installation')
    expect(result.competitors.map(c => c.name)).toEqual([
      'Security One Services',
      'True Protection Home Security and Alarm Atlanta',
      'Electrician Atlanta',
    ])
    expect(result.competitors.map(c => c.ownerResponseRate)).toEqual([1, 1, 0])
    expect(result.competitors.map(c => c.reviewsSampled)).toEqual([13, 1, 50])
  })

  it('scores 13 earned / 74 measured → 18 Critical, including Online Footprint and Marketing', () => {
    const rows = CATEGORY_ORDER.map(key => [key, scores.details[key].score, scores.details[key].measuredMax, scores.details[key].max])
    expect(rows).toEqual([
      ['aiVisibility', 0, 18, 18],
      ['jobCapture', 5, 11, 25],
      ['googleBusinessProfile', 1, 11, 12],
      ['websiteQuality', 5, 12, 13],
      ['reviews', 0, 4, 10],
      ['localVisibility', 1, 11, 11],
      ['onlineFootprint', 0, 4, 7],
      ['marketingSignals', 1, 3, 4],
    ])
    expect(scores.earned).toBe(13)
    expect(scores.measuredMax).toBe(74)
    expect(Math.round((13 / 74) * 100)).toBe(18)
    expect(scores.total).toBe(18)
    expect(scores.grade).toBe('Critical')
    expect(result.primaryLeak).toMatch(/ChatGPT or Google/)
  })

  it('treats SPF as covering Microsoft 365 and DMARC as missing', () => {
    expect(findings.emailAuth.value?.spf).toBe(true)
    expect(findings.emailAuth.value?.dmarc).toBe(false)
    expect(findings.emailAuth.value?.mailProvider).toBe('Microsoft 365')
  })
})
