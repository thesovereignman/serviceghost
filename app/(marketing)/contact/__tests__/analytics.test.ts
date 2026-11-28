import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  after: vi.fn(), consent: vi.fn(), returning: vi.fn(), capture: vi.fn(),
}))
vi.mock('next/server', () => ({ after: mocks.after }))
vi.mock('next/headers', () => ({
  headers: () => new Headers({ cookie: 'sg_ft=' + encodeURIComponent(JSON.stringify({
    utm_source: 'newsletter', utm_medium: 'email', landing_path: '/contact',
  })) }),
}))
vi.mock('@/db', () => ({
  db: { insert: () => ({ values: () => ({ returning: mocks.returning }) }) },
}))
vi.mock('@/lib/email/guard', () => ({ verifiedLeadEmail: (email: string) => ({ ok: true, email }) }))
vi.mock('@/lib/leads/notify', () => ({ notifyNewLead: vi.fn() }))
vi.mock('@/lib/ghl', () => ({ syncMarketingLeadToGhl: vi.fn() }))
vi.mock('@/lib/analytics/consent-server', () => ({ requestHasOptionalTrackingConsent: mocks.consent }))
vi.mock('@/lib/analytics/meta-server', () => ({ readMetaRequestContext: vi.fn(), sendConfirmedMetaEvent: vi.fn() }))
vi.mock('@/lib/analytics/posthog-server', async () => ({
  ...(await import('@/lib/analytics/internal')), captureIdentifiedServerEvent: mocks.capture,
}))

import { submitContactLead } from '../actions'

const leadId = '10000000-0000-4000-8000-000000000001'
const sessionId = '20000000-0000-4000-8000-000000000001'

function contactForm() {
  const form = new FormData()
  for (const [key, value] of Object.entries({
    firstName: 'Fixture', lastName: 'Person', email: 'fixture@example.com', company: 'Fixture',
    ph_session_campaign: JSON.stringify({ utm_source: 'partner', utm_medium: 'referral' }),
    message: 'Private message body', ph_session_id: sessionId, ph_distinct_id: 'untrusted ID',
  })) form.set(key, value)
  return form
}

describe('contact conversion', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.returning.mockResolvedValue([{ id: leadId }])
    mocks.consent.mockResolvedValue(true)
  })

  it('captures the persisted contact with safe attribution and no form content', async () => {
    await submitContactLead(null, contactForm())
    await mocks.after.mock.calls[0]![0]()
    expect(mocks.capture).toHaveBeenCalledExactlyOnceWith({
      leadId, event: 'contact_submitted', visitorDistinctId: undefined,
      properties: {
        lead_id: leadId, $session_id: sessionId, $current_url: 'https://serviceghost.ai/contact',
        utm_source: 'partner', utm_medium: 'referral', first_touch_utm_source: 'newsletter',
        first_touch_utm_medium: 'email', first_touch_landing_path: '/contact',
      },
    })
  })

  it('respects denied consent after insert', async () => {
    mocks.consent.mockResolvedValue(false)
    await submitContactLead(null, contactForm())
    await mocks.after.mock.calls[0]![0]()
    expect(mocks.capture).not.toHaveBeenCalled()
  })

  it('does not count a honeypot or an empty insert result', async () => {
    const form = contactForm()
    form.set('company_website', 'bot')
    await submitContactLead(null, form)
    mocks.returning.mockResolvedValue([])
    await submitContactLead(null, contactForm())
    expect(mocks.after).not.toHaveBeenCalled()
    expect(mocks.capture).not.toHaveBeenCalled()
  })
})
