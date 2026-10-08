import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { fixtureV3Report } from '../fixture-report'
import { renderV3Html } from '../html'
import { buildTeaser, renderTeaserHtml } from '../teaser'
import { runV3Pipeline } from '../pipeline'
import { mockFetch, PIPELINE_INPUT, withoutSpend } from './mock-network'

const GOLDEN = join(process.cwd(), 'lib/scorecard/autoflow/__tests__/golden')

function read(name: string) {
  return readFileSync(join(GOLDEN, name), 'utf8')
}

function scoresOf(name: string) {
  return JSON.parse(read(name)) as { total: number; reviews: number | null; details: Record<string, { checks: Array<{ name: string; status: string; points: number }> }> }
}

describe('Part A baseline goldens (pre-scoring-bugfixes)', () => {
  it('records the Part A fixture at 15/100 with review-count pass against itself', () => {
    const before = scoresOf('fixture.scores.json')
    expect(before.total).toBe(15)
    const vsMarket = before.details.reviews.checks.find((c) => c.name === 'Review count vs market')
    expect(vsMarket).toMatchObject({ status: 'pass', points: 4 })
  })

  it('records the Part A mocked pipeline at 23/100 with review-count pass', () => {
    const before = scoresOf('pipeline.scores.json')
    expect(before.total).toBe(23)
    const vsMarket = before.details.reviews.checks.find((c) => c.name === 'Review count vs market')
    expect(vsMarket).toMatchObject({ status: 'pass', points: 4 })
  })
})

describe('Part B fixture score deltas', () => {
  it('drops review-count vs market from a self-pass to a fail against Capitol City Plumbing (210)', () => {
    const before = scoresOf('fixture.scores.json')
    const fixture = fixtureV3Report()
    const after = fixture.result.scores
    const vsMarket = after.details.reviews?.checks.find((c) => c.name === 'Review count vs market')
    expect(fixture.result.findings.reviewCount.value.competitorMedian).toBe(210)
    expect(vsMarket?.status).toBe('fail')
    expect(vsMarket?.points).toBe(0)
    expect(before.total).toBe(15)
    expect(after.total).toBe(10)
    expect(before.reviews).toBe(4)
    expect(after.reviews).toBe(0)
    expect(renderV3Html(fixture)).toContain('>10<')
    expect(renderTeaserHtml(fixture)).toContain('>10<')
    expect(JSON.stringify(buildTeaser(fixture, 'https://serviceghost.ai'))).toContain('"score":10')
  })
})

describe('Part B AI Overview mentioned (fixture unchanged)', () => {
  it('keeps fixture AI Overview mentions at zero', () => {
    const fixture = fixtureV3Report()
    expect(fixture.ai.filter((c) => c.engine === 'google_ai_overview').every((c) => !c.mentioned)).toBe(true)
    expect(fixture.result.scores.details.aiVisibility?.checks.find((c) => c.name === 'Google AI Overview mentions')?.points).toBe(0)
  })
})

describe('Part B mocked pipeline score deltas', () => {
  it('marks review-count n/a when Maps returned no local competitors', async () => {
    const before = scoresOf('pipeline.scores.json')
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })
    const vsMarket = report.result.scores.details.reviews?.checks.find((c) => c.name === 'Review count vs market')
    expect(vsMarket?.status).toBe('n/a')
    expect(before.total).toBe(23)
    expect(report.result.scores.total).toBe(18)
    expect(before.reviews).toBe(4)
    expect(report.result.scores.reviews).toBe(0)
    expect(withoutSpend(renderV3Html(report))).toContain('Score 18/100')
  })
})
