import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { renderV3Html } from '@/lib/scorecard/autoflow/html'
import { renderTeaserHtml } from '@/lib/scorecard/autoflow/teaser'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { generateScorecardTeaserEmail } from '@/lib/email/templates'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'

const GOLDEN_DIR = join(process.cwd(), 'lib/closing/__tests__/goldens')
const PROCEED_PATH = join(process.cwd(), 'content/scorecard-v3/proceed-access.html')
const PROCEED_SHA256 = '215fe100b9935c121f6f109cba908727a4a2060f0ed0836cbd6eb29bdfc0f0e3'

const KEYS = [
  'CLOSING_FLOW_ENABLED',
  'SCORECARD_PAYWALL_ENABLED',
  'CLOSING_FOLLOWUP_ENABLED',
  'NEXT_PUBLIC_POSTHOG_KEY',
  'NEXT_PUBLIC_STRIPE_REPORT_LINK',
] as const

describe('flag off: byte-identical to the base branch', () => {
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    for (const key of KEYS) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function unsetFlags() {
    for (const key of KEYS) {
      prev[key] = process.env[key]
      delete process.env[key]
    }
  }

  it('autoflow /v3 HTML matches the committed golden', () => {
    unsetFlags()
    const html = renderV3Html(fixtureV3Report())
    const golden = readFileSync(join(GOLDEN_DIR, 'autoflow-v3-flag-off.html'), 'utf8')
    expect(html).toBe(golden)
    expect(html).toContain('Walk through this with Jason')
    expect(html).not.toContain('Fix My Leaks with Jason')
    expect(html).not.toContain('data-closing="1"')
  })

  it('autoflow teaser HTML matches the committed golden', () => {
    unsetFlags()
    const html = renderTeaserHtml(fixtureV3Report())
    const golden = readFileSync(join(GOLDEN_DIR, 'autoflow-teaser-flag-off.html'), 'utf8')
    expect(html).toBe(golden)
    expect(html).not.toContain('Fix My Leaks with Jason')
  })

  it('Proceed Access static file is unchanged', () => {
    unsetFlags()
    const body = readFileSync(PROCEED_PATH)
    expect(createHash('sha256').update(body).digest('hex')).toBe(PROCEED_SHA256)
    const text = body.toString('utf8')
    expect(text).not.toContain('Fix My Leaks with Jason')
    expect(text).not.toContain('data-closing="1"')
  })

  it('teaser email is unchanged when the closing switch is unset', () => {
    unsetFlags()
    const report = fixtureV3Report()
    const { subject, html } = generateScorecardTeaserEmail({
      name: 'Alex',
      businessName: report.businessName,
      website: report.websiteLabel,
      score: report.result.scores.total,
      verdict: report.verdict,
      findings: report.findings.map((f) => f.title),
      teaserUrl: 'https://serviceghost.ai/scorecard/abc/teaser',
      bookUrl: BOOK_URL,
    })
    expect(subject).toContain(report.websiteLabel)
    expect(html).toContain('See the teaser')
    expect(html).toContain('Book 15 min')
    expect(html).not.toContain('Fix My Leaks with Jason')
    expect(html).not.toContain('\u2014')
  })
})
