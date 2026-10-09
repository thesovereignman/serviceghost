import { afterEach, describe, expect, it } from 'vitest'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import {
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
} from '@/lib/scorecard/autoflow/constants'
import { CLOSING_CTA_HEADLINE, CLOSING_CTA_SUBLINE_FREE, CLOSING_UNLOCK_LINK_LABEL } from '../copy'
import { renderClosingFlowHtml } from '../html'

const KEYS = [
  'CLOSING_FLOW_ENABLED',
  'SCORECARD_PAYWALL_ENABLED',
  'NEXT_PUBLIC_STRIPE_REPORT_LINK',
  'NEXT_PUBLIC_POSTHOG_KEY',
] as const

describe('closing-flow HTML', () => {
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    for (const key of KEYS) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function snap() {
    for (const key of KEYS) prev[key] = process.env[key]
  }

  it('uses one CTA phrase, teaser-locks research, and keeps real booking', () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    delete process.env.SCORECARD_PAYWALL_ENABLED
    delete process.env.NEXT_PUBLIC_STRIPE_REPORT_LINK
    const html = renderClosingFlowHtml(fixtureV3Report())
    const ctaHits = html.split(CLOSING_CTA_HEADLINE).length - 1
    expect(ctaHits).toBeGreaterThanOrEqual(5)
    expect(html).toContain(CLOSING_CTA_SUBLINE_FREE)
    expect(html).toContain('data-placement="topbar"')
    expect(html).toContain('data-placement="summary"')
    expect(html).toContain('data-placement="plan"')
    expect(html).toContain('data-placement="book"')
    expect(html).toContain('data-placement="dock"')
    expect(html).toContain('lockwrap')
    expect(html).toContain('Estimate after 3 quick questions')
    expect(html).toContain(BOOKING_IFRAME_SRC)
    expect(html).toContain(`tel:${CONTACT_PHONE_E164}`)
    expect(html).toContain(`sms:${CONTACT_PHONE_E164}`)
    expect(html).toContain(CONTACT_PHONE_DISPLAY)
    expect(html).toContain('id="qualify"')
    expect(html).toContain('closing-call-variant')
    expect(html).not.toContain('\u2014')
    expect(html).not.toContain(CLOSING_UNLOCK_LINK_LABEL)
    expect(html).toContain('[JASON: controlling idea, pending approval]')
  })

  it('hides the $97 link unless both switches are on and the URL is set', () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    process.env.SCORECARD_PAYWALL_ENABLED = 'true'
    process.env.NEXT_PUBLIC_STRIPE_REPORT_LINK = 'https://buy.stripe.com/test_report'
    const withLink = renderClosingFlowHtml(fixtureV3Report(), {
      stripeReportLink: process.env.NEXT_PUBLIC_STRIPE_REPORT_LINK,
    })
    expect(withLink).toContain(CLOSING_UNLOCK_LINK_LABEL)
    expect(withLink).toContain('client_reference_id=')
    delete process.env.SCORECARD_PAYWALL_ENABLED
    const noPaywall = renderClosingFlowHtml(fixtureV3Report(), {
      stripeReportLink: 'https://buy.stripe.com/test_report',
    })
    expect(noPaywall).not.toContain(CLOSING_UNLOCK_LINK_LABEL)
  })

  it('shows original research evidence only when unlocked', () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    const locked = renderClosingFlowHtml(fixtureV3Report(), { unlocked: false })
    const open = renderClosingFlowHtml(fixtureV3Report(), { unlocked: true })
    expect(locked).toContain('The rest of the report stays with Jason')
    expect(open).toContain('See the evidence')
    expect(open).toContain('id="ai"')
  })
})
