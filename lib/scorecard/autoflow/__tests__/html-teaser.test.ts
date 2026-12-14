import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  CTA_LABEL,
  PREPARED_BY,
} from '../constants'
import { fixtureV3Report } from '../fixture-report'
import { renderV3Html } from '../html'
import { generateScorecardTeaserEmail } from '@/lib/email/templates'
import { renderTeaserHtml } from '../teaser'

const FORBIDDEN = [
  /placeholder/i,
  /lorem/i,
  /\bTODO\b/,
  /\bTBD\b/,
  /\[Partner/i,
  /sms:\+10000000000/,
  /tel:\+10000000000/,
  /example\.com/i,
  /goes here/i,
  /\u2014/, // em dash
]

function assertClean(html: string, label: string) {
  for (const re of FORBIDDEN) {
    expect(html, `${label} matched ${re}`).not.toMatch(re)
  }
  expect(html).toContain(BOOKING_IFRAME_SRC)
  expect(html).toContain(BOOK_URL)
  expect(html).toContain(`tel:${CONTACT_PHONE_E164}`)
  expect(html).toContain(`sms:${CONTACT_PHONE_E164}`)
  expect(html).toContain(CONTACT_PHONE_DISPLAY)
  expect(html).toMatch(/name="robots" content="noindex/)
}

describe('Scorecard 3.0 HTML', () => {
  const report = fixtureV3Report()
  const html = renderV3Html(report)
  const teaser = renderTeaserHtml(report)

  it('renders a 3.0 page with real booking and no forbidden copy', () => {
    expect(html).toContain('id="book"')
    expect(html).toContain('id="overview"')
    expect(html).toContain('id="appendix"')
    expect(html).toContain(CTA_LABEL)
    expect(html).toContain(`<b>${report.result.scores.total}</b>/100`)
    expect(html).toContain(PREPARED_BY)
    expect(html).toContain('Jason Rashidnia')
    expect(html).not.toContain('Jason Ultraman')
    assertClean(html, 'full')
  })

  it('renders a teaser with score, findings, locked rest, and real booking', () => {
    expect(teaser).toContain(String(report.result.scores.total))
    expect(teaser).toContain(report.findings[0]!.title)
    expect(teaser).toContain('lockwrap')
    expect(teaser).toContain('noindex')
    expect(teaser).toContain(PREPARED_BY)
    expect(teaser).toContain(`/scorecard/${report.leadId}/v3#unlock`)
    expect(teaser).toContain('Jason Rashidnia')
    expect(teaser).not.toContain('Jason Ultraman')
    assertClean(teaser, 'teaser')
  })

  it('keeps the score equal to the rubric total', () => {
    const m = Object.values(report.result.scores.details)
    const earned = m.reduce((s, c) => s + (c.score ?? 0), 0)
    const max = m.reduce((s, c) => s + (c.measuredMax ?? 0), 0)
    expect(report.result.scores.total).toBe(Math.round((earned / max) * 100))
    expect(html).toContain(`>${report.result.scores.total}<`)
  })

  it('teaser email is transactional copy without em dashes or placeholders', () => {
    const { subject, html: email } = generateScorecardTeaserEmail({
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
    expect(email).toContain('Alex')
    expect(email).toContain(BOOK_URL)
    expect(email).toContain('utm_source=serviceghost')
    expect(email).toContain('utm_medium=email')
    expect(email).toContain('utm_campaign=teaser')
    expect(email).toContain('tel:+17275945690')
    for (const re of FORBIDDEN) {
      expect(email, `email matched ${re}`).not.toMatch(re)
      expect(subject, `subject matched ${re}`).not.toMatch(re)
    }
  })
})

describe('Proceed Access static file still has real booking', () => {
  it('live artifact links to booking and retains phone contact', () => {
    const body = readFileSync(join(process.cwd(), 'content/scorecard-v3/proceed-access.html'), 'utf8')
    expect(body).toContain(`href="${BOOK_URL}"`)
    expect(body).toContain(`tel:${CONTACT_PHONE_E164}`)
    expect(body).toContain(`sms:${CONTACT_PHONE_E164}`)
    expect(body).toContain(CTA_LABEL)
  })
})
