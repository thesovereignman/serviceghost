import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Stripe from 'stripe'

const syncScorecardUnlockToGhl = vi.fn()
const retrievePaymentLink = vi.fn()

vi.mock('@/lib/ghl/sync-unlock', () => ({
  syncScorecardUnlockToGhl: (...args: unknown[]) => syncScorecardUnlockToGhl(...args),
}))
vi.mock('@/lib/analytics/posthog-server', () => ({ captureServerEvent: vi.fn(async () => {}) }))
vi.mock('@/lib/email/ses', () => ({ sendEmailViaSES: vi.fn() }))
vi.mock('@/lib/email/templates-v3', () => ({ generateUnlockReceiptEmailV3: vi.fn() }))
vi.mock('stripe', async (orig) => {
  const actual = (await orig()) as { default: typeof Stripe }
  class MockStripe {
    static webhooks = actual.default.webhooks
    paymentLinks = { retrieve: (...args: unknown[]) => retrievePaymentLink(...args) }
  }
  return { default: MockStripe }
})

import { POST } from '@/app/api/scorecard/webhook/route'

const SECRET = 'whsec_test_secret'
const APT_URL = 'https://serviceghost.ai/scorecard/3a6bc142-42f8-410e-836e-1f6306191df7/v3'

function signedRequest(event: object) {
  const payload = JSON.stringify(event)
  const header = Stripe.webhooks.generateTestHeaderString({ payload, secret: SECRET })
  return new Request('https://serviceghost.ai/api/scorecard/webhook', {
    method: 'POST',
    headers: { 'stripe-signature': header },
    body: payload,
  }) as any
}

function sessionEvent(session: Record<string, unknown>) {
  return {
    id: 'evt_1',
    object: 'event',
    type: 'checkout.session.completed',
    data: { object: { id: 'cs_test_1', object: 'checkout.session', payment_status: 'paid', ...session } },
  }
}

describe('scorecard webhook -> GHL', () => {
  const prev = { ...process.env }
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    process.env.STRIPE_WEBHOOK_SECRET = SECRET
    process.env.STRIPE_SECRET_KEY = 'sk_test_dummy'
    syncScorecardUnlockToGhl.mockResolvedValue({ synced: true, contactId: 'c_1' })
  })
  afterEach(() => {
    process.env = { ...prev }
    vi.clearAllMocks()
  })

  it('rejects bad signatures', async () => {
    const req = new Request('https://x/api', { method: 'POST', headers: { 'stripe-signature': 't=1,v1=bad' }, body: '{}' })
    expect((await POST(req as any)).status).toBe(400)
  })

  it('ignores other event types without needing STRIPE_SECRET_KEY', async () => {
    delete process.env.STRIPE_SECRET_KEY
    const res = await POST(signedRequest({ id: 'evt_2', object: 'event', type: 'invoice.paid', data: { object: {} } }))
    expect(res.status).toBe(200)
  })

  it('syncs payment-link buyers to GHL using the payment link metadata', async () => {
    retrievePaymentLink.mockResolvedValue({
      id: 'plink_1',
      metadata: { purpose: 'scorecard_full_report_unlock', prospect: 'advanced-prop-tech', scorecard_url: APT_URL },
    })
    const res = await POST(
      signedRequest(
        sessionEvent({
          metadata: {},
          payment_link: 'plink_1',
          customer_details: { email: 'buyer@example.com', name: 'Pat Buyer', phone: '+15555550100' },
        })
      )
    )
    expect(res.status).toBe(200)
    expect(retrievePaymentLink).toHaveBeenCalledWith('plink_1')
    expect(syncScorecardUnlockToGhl).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'buyer@example.com',
        name: 'Pat Buyer',
        phone: '+15555550100',
        scorecardUrl: APT_URL,
        prospect: 'advanced-prop-tech',
        scorecardId: null,
      })
    )
  })

  it('returns 200 even when GHL sync fails', async () => {
    syncScorecardUnlockToGhl.mockResolvedValue({ synced: false, reason: 'GHL 500' })
    const res = await POST(
      signedRequest(
        sessionEvent({
          metadata: { purpose: 'scorecard_full_report_unlock', scorecard_url: APT_URL },
          customer_details: { email: 'buyer@example.com' },
        })
      )
    )
    expect(res.status).toBe(200)
  })

  it('ignores non-scorecard checkouts', async () => {
    retrievePaymentLink.mockResolvedValue({ id: 'plink_2', metadata: { purpose: 'other' } })
    const res = await POST(signedRequest(sessionEvent({ metadata: {}, payment_link: 'plink_2' })))
    expect(res.status).toBe(200)
    expect(syncScorecardUnlockToGhl).not.toHaveBeenCalled()
  })
})
