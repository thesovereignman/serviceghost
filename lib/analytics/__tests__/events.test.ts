import { describe, expect, it } from 'vitest'
import {
  buildAssessmentSubmittedProperties,
  buildCtaClickedProperties,
  EVENT,
  leadAliasId,
  normalizeEmail,
} from '../events'

describe('event property builders', () => {
  it('builds assessment_submitted with first-touch and session', () => {
    const props = buildAssessmentSubmittedProperties({
      leadId: '11111111-1111-4111-8111-111111111111',
      surface: 'hero',
      isRepeatEmail: false,
      sessionId: '123e4567-e89b-12d3-a456-426614174000',
      currentUrl: 'https://serviceghost.ai/assessment?utm_source=ig',
      sessionTouch: { utm_source: 'newsletter', utm_medium: 'email' },
      firstTouch: {
        utm_source: 'ig',
        utm_medium: 'social',
        fbclid: 'IwARabc123456789.opaque_token',
        landing_path: '/?utm_source=ig',
      },
    })

    expect(props).toMatchObject({
      lead_id: '11111111-1111-4111-8111-111111111111',
      surface: 'hero',
      is_repeat_email: false,
      $session_id: '123e4567-e89b-12d3-a456-426614174000',
      $current_url: 'https://serviceghost.ai/assessment',
      utm_source: 'newsletter',
      utm_medium: 'email',
      first_touch_utm_source: 'ig',
      first_touch_utm_medium: 'social',
      first_touch_fbclid: 'IwARabc123456789.opaque_token',
    })
    expect(props).not.toHaveProperty('landing_path')
    expect(props).not.toHaveProperty('domain')
  })

  it('does not use historical UTMs as the current campaign when the session is unknown', () => {
    const props = buildAssessmentSubmittedProperties({
      surface: 'page', firstTouch: { utm_source: 'meta' }, sessionTouch: { utm_source: 'unchecked' },
    })
    expect(props).toHaveProperty('first_touch_utm_source', 'meta')
    expect(props).not.toHaveProperty('utm_source')
  })

  it('omits empty session and utm keys', () => {
    const props = buildAssessmentSubmittedProperties({
      leadId: 'lead',
      surface: 'page',
      isRepeatEmail: true,
    })
    expect(props.is_repeat_email).toBe(true)
    expect(props).not.toHaveProperty('$session_id')
    expect(props).not.toHaveProperty('utm_source')
  })

  it('drops a forged current URL and unsafe session ID from server properties', () => {
    const props = buildAssessmentSubmittedProperties({
      surface: 'page',
      currentUrl: 'https://serviceghost.ai/book?email=owner%40example.com',
      sessionId: 'owner@example.com',
    })
    expect(props).not.toHaveProperty('$current_url')
    expect(props).not.toHaveProperty('$session_id')
  })

  it('builds cta_clicked with the live CTA label', () => {
    expect(
      buildCtaClickedProperties({
        ctaId: 'nav_book',
        ctaText: 'Fix My Leaks',
        page: '/',
        destination: '/book',
      })
    ).toEqual({
      cta_id: 'nav_book',
      cta_text: 'Fix My Leaks',
      page: '/',
      destination: '/book',
    })
    expect(leadAliasId('abc')).toBe('lead_abc')
    expect(normalizeEmail('  Jason@ServiceGhost.AI ')).toBe('jason@serviceghost.ai')
    expect(EVENT.assessment_submitted).toBe('assessment_submitted')
    expect(EVENT.assessment_url_entered).toBe('assessment_url_entered')
  })
})
