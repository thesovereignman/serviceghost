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

describe('Part A output is byte-identical to the pre-change fixture', () => {
  it('keeps fixture HTML, scores and teaser identical', () => {
    const fixture = fixtureV3Report()
    expect(renderV3Html(fixture)).toBe(read('fixture.html'))
    expect(JSON.stringify(fixture.result.scores, null, 2)).toBe(read('fixture.scores.json'))
    expect(renderTeaserHtml(fixture)).toBe(read('fixture.teaser.html'))
    expect(JSON.stringify(buildTeaser(fixture, 'https://serviceghost.ai'), null, 2)).toBe(
      read('fixture.teaser.json')
    )
  })
})

describe('Part A mocked pipeline is byte-identical on scores, teaser, and HTML except spend', () => {
  it('matches golden scores, teaser, and spend-stripped HTML', async () => {
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })
    expect(JSON.stringify(report.result.scores, null, 2)).toBe(read('pipeline.scores.json'))
    expect(renderTeaserHtml(report)).toBe(read('pipeline.teaser.html'))
    expect(JSON.stringify(buildTeaser(report, 'https://serviceghost.ai'), null, 2)).toBe(
      read('pipeline.teaser.json')
    )
    expect(withoutSpend(renderV3Html(report))).toBe(withoutSpend(read('pipeline.html')))
  })
})
