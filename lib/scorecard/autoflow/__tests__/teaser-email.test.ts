import { describe, expect, it } from 'vitest'
import { generateScorecardTeaserEmailV3 } from '@/lib/email/templates-v3'

describe('Scorecard 3.0 teaser email', () => {
  it('shows the free findings first and sends the paid option to the actual report unlock', () => {
    const { subject, html, text } = generateScorecardTeaserEmailV3({
      name: 'there',
      businessName: 'Harbor HVAC',
      website: 'harborhvac.test',
      score: 62,
      verdict: 'Some paths need attention.',
      leaks: [{ title: 'Mobile request path', comparison: 'The contact path is hard to find.' }],
      teaserUrl: 'https://serviceghost.ai/scorecard/lead-1/teaser',
      fullReportUrl: 'https://serviceghost.ai/scorecard/lead-1/v3#unlock',
      bookUrl: 'https://serviceghost.ai/book',
      leadId: 'lead-1',
    })

    expect(subject).toBe('Harbor HVAC: your Job Leak Scorecard is ready')
    expect(subject).not.toContain('ChatGPT recommends')
    expect(html).toContain('Mobile request path')
    const freeHref = html.match(/<a href="([^"]+)"[^>]*>View your free scorecard<\/a>/)?.[1]
    const paidHref = html.match(/<a href="([^"]+)"[^>]*>See the full report option: \$97<\/a>/)?.[1]
    expect(freeHref).toBeDefined()
    expect(paidHref).toBeDefined()
    const freeUrl = new URL(freeHref!)
    const paidUrl = new URL(paidHref!)
    expect(freeUrl.pathname).toBe('/scorecard/lead-1/teaser')
    expect(paidUrl.pathname).toBe('/scorecard/lead-1/v3')
    expect(paidUrl.hash).toBe('#unlock')
    expect(freeUrl.searchParams.get('utm_campaign')).toBe('teaser')
    expect(paidUrl.searchParams.get('utm_campaign')).toBe('teaser')
    expect(text).toContain('View your free scorecard:')
    expect(text).toContain('/scorecard/lead-1/v3?')
  })
})
