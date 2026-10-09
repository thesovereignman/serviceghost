import { describe, expect, it } from 'vitest'
import {
  buildAssessmentSubmittedProperties,
  buildCtaClickedProperties,
  buildTeaserEmailSentProperties,
  EVENT,
  leadAliasId,
  normalizeEmail,
} from '../events'

describe('event property builders', () => {
  it('builds assessment_submitted with first-touch and session', () => {
    const props = buildAssessmentSubmittedProperties({
      leadId: '11111111-1111-4111-8111-111111111111',
      domain: 'marinosplumbing.com',
      surface: 'hero',
      isRepeatEmail: false,
      sessionId: 'sess_1',
      currentUrl: 'https://serviceghost.ai/?utm_source=ig',
      firstTouch: {
        utm_source: 'ig',
        utm_medium: 'social',
        fbclid: 'abc',
        landing_path: '/?utm_source=ig',
      },
    })

    expect(props).toMatchObject({
      lead_id: '11111111-1111-4111-8111-111111111111',
      domain: 'marinosplumbing.com',
      surface: 'hero',
      is_repeat_email: false,
      $session_id: 'sess_1',
      $current_url: 'https://serviceghost.ai/?utm_source=ig',
      utm_source: 'ig',
      utm_medium: 'social',
      fbclid: 'abc',
    })
    expect(props).not.toHaveProperty('landing_path')
  })

  it('omits empty session and utm keys', () => {
    const props = buildAssessmentSubmittedProperties({
      leadId: 'lead',
      domain: 'example-trade.com',
      surface: 'page',
      isRepeatEmail: true,
    })
    expect(props.is_repeat_email).toBe(true)
    expect(props).not.toHaveProperty('$session_id')
    expect(props).not.toHaveProperty('utm_source')
  })

  it('builds teaser_email_sent from the report payload fields', () => {
    expect(
      buildTeaserEmailSentProperties({
        leadId: 'lead-1',
        domain: 'aps.example',
        trade: 'plumber',
        score: 68,
        reportCostUsd: 0.42,
      })
    ).toEqual({
      lead_id: 'lead-1',
      domain: 'aps.example',
      trade: 'plumber',
      score: 68,
      report_cost_usd: 0.42,
    })
  })

  it('builds cta_clicked and identity helpers', () => {
    expect(
      buildCtaClickedProperties({
        ctaId: 'nav_book',
        ctaText: 'Book Launch Call',
        page: '/',
        destination: '/book',
      })
    ).toEqual({
      cta_id: 'nav_book',
      cta_text: 'Book Launch Call',
      page: '/',
      destination: '/book',
    })
    expect(leadAliasId('abc')).toBe('lead_abc')
    expect(normalizeEmail('  Jason@ServiceGhost.AI ')).toBe('jason@serviceghost.ai')
    expect(EVENT.assessment_submitted).toBe('assessment_submitted')
    expect(EVENT.cta_view).toBe('cta_view')
    expect(EVENT.qualify_submit).toBe('qualify_submit')
    expect(EVENT.booking_click).toBe('booking_click')
    expect(EVENT.unlock_click).toBe('unlock_click')
    expect(EVENT.call_booked).toBe('call_booked')
    expect(EVENT.closed_won).toBe('closed_won')
  })
})
