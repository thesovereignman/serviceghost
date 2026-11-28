import { NextRequest } from 'next/server'
import { PgDialect } from 'drizzle-orm/pg-core'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/scorecard/webhook/route'

const mocks = vi.hoisted(() => ({
  constructEvent: vi.fn(), update: vi.fn(), set: vi.fn(), where: vi.fn(),
  select: vi.fn(), limit: vi.fn(), email: vi.fn(),
  template: vi.fn(), analytics: vi.fn(), sync: vi.fn(),
}))

vi.mock('stripe', () => ({ default: vi.fn(function () {
  return { webhooks: { constructEvent: mocks.constructEvent } }
}) }))
vi.mock('@/db', () => ({ db: { update: mocks.update, select: mocks.select } }))
vi.mock('@/lib/email/ses', () => ({ sendEmailViaSES: mocks.email }))
vi.mock('@/lib/email/templates-v3', () => ({ generateUnlockReceiptEmailV3: mocks.template }))
vi.mock('@/lib/analytics/posthog-server', () => ({ captureServerEvent: mocks.analytics }))
vi.mock('@/lib/ghl/sync-scorecard', () => ({ syncScorecardToGhl: mocks.sync }))

const ID = 'a0c399f0-18ad-4979-a6f7-e0db895e9470'
const LEAD_ID = 'afecf772-1fb5-447d-966e-a8b67ad6b80d'
const REPORT = { leadId: LEAD_ID, payload: { businessName: 'A business', result: { scores: { total: 42 } } } }

function event(type = 'checkout.session.completed', paymentStatus: string | undefined = 'paid') {
  return { id: 'evt_test', type, data: { object: {
    id: 'cs_test', mode: 'payment', payment_status: paymentStatus, livemode: true,
    amount_total: 9700, currency: 'usd',
    metadata: { scorecard_id: ID, optional_tracking_consent: 'granted', optional_tracking_consent_at: '2026-10-25T12:00:00.000Z' },
  } } }
}

function request(signature = 'test_signature') {
  return new NextRequest('https://serviceghost.ai/api/scorecard/webhook', {
    method: 'POST', headers: signature ? { 'stripe-signature': signature } : {}, body: 'signed_raw_body',
  })
}

beforeEach(() => {
  vi.resetAllMocks()
  vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_local_only')
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_test_local_only')
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  mocks.constructEvent.mockReturnValue(event())
  mocks.update.mockReturnValue({ set: mocks.set })
  mocks.set.mockReturnValue({ where: mocks.where })
  mocks.where.mockResolvedValue(undefined)
  mocks.select.mockReturnValue({ from: () => ({ where: () => ({ limit: mocks.limit }) }) })
  mocks.limit.mockResolvedValueOnce([REPORT])
    .mockResolvedValue([{ email: 'buyer@local.test', name: 'Buyer', businessName: 'A business' }])
  mocks.email.mockResolvedValue({ success: true, messageId: 'local-only' })
  mocks.template.mockReturnValue({ subject: 'Receipt', text: 'Receipt text', html: '<p>Receipt</p>' })
  mocks.sync.mockResolvedValue({ synced: true })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

function expectNoFulfillment() {
  expect(mocks.update).not.toHaveBeenCalled()
  expect(mocks.select).not.toHaveBeenCalled()
  expect(mocks.email).not.toHaveBeenCalled()
  expect(mocks.sync).not.toHaveBeenCalled()
  expect(mocks.analytics).not.toHaveBeenCalled()
}

describe('Stripe report unlock', () => {
  it.each(['unpaid', 'no_payment_required', undefined])('ignores completed sessions without settled payment (%s)', async status => {
    const incoming = event()
    incoming.data.object.payment_status = status
    mocks.constructEvent.mockReturnValue(incoming)
    expect((await POST(request())).status).toBe(200)
    expectNoFulfillment()
  })

  it.each(['checkout.session.completed', 'checkout.session.async_payment_succeeded'])(
    'unlocks a paid %s event and sends the receipt', async type => {
      mocks.constructEvent.mockReturnValue(event(type))
      expect((await POST(request())).status).toBe(200)
      expect(mocks.constructEvent).toHaveBeenCalledWith('signed_raw_body', 'test_signature', 'whsec_test_local_only')
      expect(mocks.set).toHaveBeenCalledWith({ unlockedAt: expect.any(Date) })
      const condition = new PgDialect().sqlToQuery(mocks.where.mock.calls[0][0])
      expect(condition.sql).toContain('"id" = $1')
      expect(condition.params).toEqual([ID])
      expect(mocks.email).toHaveBeenCalledOnce()
      expect(mocks.email.mock.calls[0][0].to).toEqual(['buyer@local.test'])
      expect(mocks.template).toHaveBeenCalledWith(expect.objectContaining({ businessName: 'A business', score: 42 }))
      expect(mocks.analytics).toHaveBeenCalledWith(`lead_${LEAD_ID}`, 'unlock_paid', expect.objectContaining({
        scorecard_id: ID, amount_cents: 9700, currency: 'USD', $insert_id: `scorecard-unlock-${ID}`,
      }))
      expect(mocks.sync).toHaveBeenCalledWith({ leadId: LEAD_ID, stage: 'paid' })
      expect(mocks.sync).toHaveBeenCalledWith(expect.objectContaining({ leadId: LEAD_ID, stage: 'delivered' }))
    },
  )

  it('does not enqueue test-mode Stripe stages in the production CRM', async () => {
    const incoming = event()
    incoming.data.object.livemode = false
    mocks.constructEvent.mockReturnValue(incoming)
    expect((await POST(request())).status).toBe(200)
    expect(mocks.email).toHaveBeenCalledOnce()
    expect(mocks.sync).not.toHaveBeenCalled()
  })

  it('keeps paid but omits delivered when the email provider rejects the receipt', async () => {
    mocks.email.mockResolvedValue({ success: false })
    expect((await POST(request())).status).toBe(200)
    expect(mocks.sync).toHaveBeenCalledExactlyOnceWith({ leadId: LEAD_ID, stage: 'paid' })
  })

  it('supports delayed settlement after an unpaid checkout completion', async () => {
    mocks.constructEvent.mockReturnValueOnce(event('checkout.session.completed', 'unpaid'))
      .mockReturnValueOnce(event('checkout.session.async_payment_succeeded', 'paid'))
    expect((await POST(request())).status).toBe(200)
    expectNoFulfillment()
    expect((await POST(request())).status).toBe(200)
    expect(mocks.update).toHaveBeenCalledOnce()
    expect(mocks.email).toHaveBeenCalledOnce()
  })

  it('fulfills a legacy paid session without sending optional analytics when consent evidence is absent', async () => {
    const incoming = event()
    delete (incoming.data.object.metadata as Record<string, string>).optional_tracking_consent
    mocks.constructEvent.mockReturnValue(incoming)
    expect((await POST(request())).status).toBe(200)
    expect(mocks.email).toHaveBeenCalledOnce()
    expect(mocks.analytics).not.toHaveBeenCalled()
  })

  it.each(['checkout.session.async_payment_failed', 'payment_intent.succeeded', 'checkout.session.expired'])(
    'does not fulfill unrelated or failed event %s', async type => {
      mocks.constructEvent.mockReturnValue(event(type))
      expect((await POST(request())).status).toBe(200)
      expectNoFulfillment()
    },
  )

  it('also requires paid status on an async-success event', async () => {
    mocks.constructEvent.mockReturnValue(event('checkout.session.async_payment_succeeded', 'unpaid'))
    expect((await POST(request())).status).toBe(200)
    expectNoFulfillment()
  })

  it('allows notification retry when a previous attempt unlocked the report then failed', async () => {
    mocks.limit.mockReset().mockRejectedValueOnce(new Error('Temporary report lookup failure'))
      .mockResolvedValueOnce([REPORT])
      .mockResolvedValueOnce([{ email: 'buyer@local.test', name: 'Buyer', businessName: 'A business' }])
    expect((await POST(request())).status).toBe(500)
    expect(mocks.update).toHaveBeenCalledOnce()
    expect(mocks.email).not.toHaveBeenCalled()
    expect((await POST(request())).status).toBe(200)
    expect(mocks.update).toHaveBeenCalledTimes(2)
    expect(mocks.email).toHaveBeenCalledOnce()
    expect(mocks.analytics).toHaveBeenCalledOnce()
    expect(mocks.sync).toHaveBeenCalledTimes(2)
  })

  it('does not send notifications for an unknown report', async () => {
    mocks.limit.mockReset().mockResolvedValue([])
    expect((await POST(request())).status).toBe(200)
    expect(mocks.email).not.toHaveBeenCalled()
  })

  it('reads receipt fields safely when the stored payload is malformed', async () => {
    mocks.limit.mockReset()
      .mockResolvedValueOnce([{ leadId: LEAD_ID, payload: { businessName: { unexpected: true }, result: { scores: { total: 'invalid' } } } }])
      .mockResolvedValueOnce([{ email: 'buyer@local.test', name: 'Buyer', businessName: 'Lead business' }])
    expect((await POST(request())).status).toBe(200)
    expect(mocks.template).toHaveBeenCalledWith(expect.objectContaining({ businessName: 'Lead business', score: 0 }))
    expect(mocks.email).toHaveBeenCalledOnce()
  })

  it('rejects missing or invalid signatures before database access', async () => {
    expect((await POST(request(''))).status).toBe(400)
    mocks.constructEvent.mockImplementation(() => { throw new Error('Invalid signature') })
    expect((await POST(request())).status).toBe(400)
    expectNoFulfillment()
  })

  it('does not fulfill a paid session without a report id', async () => {
    const incoming = event()
    incoming.data.object.metadata = { scorecard_id: '' }
    mocks.constructEvent.mockReturnValue(incoming)
    expect((await POST(request())).status).toBe(400)
    expectNoFulfillment()
  })
})
