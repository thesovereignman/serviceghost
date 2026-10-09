import { describe, expect, it } from 'vitest'
import { withEmailTracking } from '../email-links'

describe('withEmailTracking', () => {
  it('adds source, medium, campaign, and lid', () => {
    const url = withEmailTracking('https://serviceghost.ai/scorecard/abc/teaser', 'teaser', 'abc')
    const parsed = new URL(url)
    expect(parsed.searchParams.get('utm_source')).toBe('serviceghost')
    expect(parsed.searchParams.get('utm_medium')).toBe('email')
    expect(parsed.searchParams.get('utm_campaign')).toBe('teaser')
    expect(parsed.searchParams.get('lid')).toBe('abc')
  })

  it('does not clobber existing params', () => {
    const url = withEmailTracking(
      'https://serviceghost.ai/book?utm_source=ig&utm_medium=social',
      'confirmation',
      'lead-1'
    )
    const parsed = new URL(url)
    expect(parsed.searchParams.get('utm_source')).toBe('ig')
    expect(parsed.searchParams.get('utm_medium')).toBe('social')
    expect(parsed.searchParams.get('utm_campaign')).toBe('confirmation')
    expect(parsed.searchParams.get('lid')).toBe('lead-1')
  })

  it('maps confirmation and pathA campaign names', () => {
    expect(new URL(withEmailTracking('https://serviceghost.ai/book', 'confirmation')).searchParams.get('utm_campaign')).toBe(
      'confirmation'
    )
    expect(new URL(withEmailTracking('https://serviceghost.ai/scorecard/p1', 'pathA', 'p1')).searchParams.get('utm_campaign')).toBe(
      'pathA'
    )
  })

  it('keeps relative /book links on-site so sg_ft can capture', () => {
    expect(withEmailTracking('/book', 'confirmation', 'lead-9')).toBe(
      '/book?utm_source=serviceghost&utm_medium=email&utm_campaign=confirmation&lid=lead-9'
    )
  })
})
