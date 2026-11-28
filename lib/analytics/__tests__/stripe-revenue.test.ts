import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PgDialect } from 'drizzle-orm/pg-core'
import type { SQL } from 'drizzle-orm'
import type { RevenueAttribution } from '../stripe-attribution'
import type { FirstTouchAttribution } from '../first-touch'
import { acquisitionLabels } from '../stripe-attribution'
import {
  movementType,
  opaqueStripeId,
  scopedOffer,
  stripeCurrencyExponent,
  syncStripeRevenue,
} from '../stripe-revenue'

const api = vi.hoisted(() => ({
  items: vi.fn(),
  sessions: vi.fn(),
  charge: vi.fn(),
  transactions: vi.fn(),
  transaction: vi.fn(),
  current: vi.fn(),
  refund: vi.fn(),
  dispute: vi.fn(),
  invoicePayments: vi.fn(),
  invoice: vi.fn(),
  invoiceLines: vi.fn(),
  db: vi.fn(),
  ingest: vi.fn(),
}))
vi.mock('../campaign-sink', () => ({ sendCampaignEvent: api.ingest }))
vi.mock('@/db', () => ({ db: { execute: api.db } }))
vi.mock('stripe', () => ({
  default: class {
    accounts = { retrieveCurrent: api.current }
    balanceTransactions = { list: api.transactions, retrieve: api.transaction }
    charges = { retrieve: api.charge }
    refunds = { retrieve: api.refund }
    disputes = { retrieve: api.dispute }
    checkout = { sessions: { list: api.sessions, listLineItems: api.items } }
    invoicePayments = { list: api.invoicePayments }
    invoices = { retrieve: api.invoice, listLineItems: api.invoiceLines }
  },
}))

const charge = {
  id: 'ch_TEST',
  created: 9950,
  payment_intent: 'pi_TEST',
  paid: true,
  captured: true,
  livemode: true,
}
const movement = {
  id: 'txn_TEST',
  source: 'ch_TEST',
  created: 10000,
  currency: 'usd',
  amount: 29700,
  reporting_category: 'charge',
}
const session = {
  id: 'cs_TEST',
  client_reference_id: null,
  created: 9900,
  livemode: true,
  payment_status: 'paid',
}
const cursor = { since_seconds: 0, until_seconds: null, page_cursor: null, version: 0 }
function fakeDatabase() {
  const state = {
    contexts: new Map<
      string,
      { offer: string; labels: RevenueAttribution | null; appointment: string | null }
    >(),
    delivered: new Set<string>(),
    pending: new Set<string>(),
    expired: false,
    bookings: [] as { labels: RevenueAttribution | null }[],
    leads: [] as { attribution: FirstTouchAttribution | null }[],
  }
  const dialect = new PgDialect()
  api.db.mockImplementation(async (query: SQL) => {
    const { sql, params } = dialect.sqlToQuery(query)
    const first = String(params[0])
    if (sql.includes('FROM sg_stripe_sync')) return [cursor]
    if (sql.includes('SELECT transaction_id FROM sg_stripe_pending'))
      return [...state.pending].map((transaction_id) => ({ transaction_id }))
    if (sql.includes('FROM sg_stripe_delivered')) return state.delivered.has(first) ? [{}] : []
    if (sql.includes('FROM sg_stripe_payment_context'))
      return state.contexts.has(first) ? [state.contexts.get(first)] : []
    if (sql.includes('FROM sg_booking_state')) return state.bookings
    if (sql.includes('FROM scorecard_v3_reports')) return state.leads
    if (sql.includes('INSERT INTO sg_stripe_payment_context')) {
      if (!state.contexts.has(first))
        state.contexts.set(first, {
          offer: String(params[1]),
          labels: params[2] ? JSON.parse(String(params[2])) : null,
          appointment: params[3] as string | null,
        })
      return [state.contexts.get(first)]
    }
    if (sql.includes('INSERT INTO sg_stripe_pending')) {
      state.pending.add(first)
      return [{ expired: state.expired }]
    }
    if (sql.includes('INSERT INTO sg_stripe_delivered')) {
      state.delivered.add(first)
      state.pending.delete(String(params[1]))
    }
    return []
  })
  return state
}
let state: ReturnType<typeof fakeDatabase>
describe('Stripe cash reconciliation', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_fixture')
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'project_fixture')
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_HOST', 'https://us.i.posthog.com')
    api.current.mockResolvedValue({ id: 'acct_1TMOvpILIFxrXu7c' })
    api.transactions.mockResolvedValue({ has_more: false, data: [movement] })
    api.transaction.mockResolvedValue(movement)
    api.charge.mockResolvedValue(charge)
    api.sessions.mockResolvedValue({ has_more: false, data: [session] })
    api.items.mockReturnValue([{ price: { product: 'prod_Vaz18o9p6f863d' } }])
    api.ingest.mockResolvedValue({ ok: true })
    state = fakeDatabase()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('credits only captured allowlisted products and never guesses an acquisition source', async () => {
    expect(await syncStripeRevenue()).toEqual({ movements: 1, emitted: 1, skipped: 0, deferred: 0 })
    const evt = api.ingest.mock.calls[0][0]
    expect(evt).toMatchObject({
      event: 'sg_stripe_cash_movement',
      uuid: opaqueStripeId('txn_TEST'),
      properties: {
        source: 'serviceghost_stripe',
        amount_minor: 29700,
        amount_major: 297,
        currency: 'usd',
        offer: 'ghost_care',
        movement_type: 'payment',
        attribution_status: 'unattributed',
        $process_person_profile: false,
      },
    })
    expect(JSON.stringify(evt)).not.toContain('ch_TEST')
    expect(JSON.stringify(evt)).not.toContain('pi_TEST')
    expect(state.delivered.size).toBe(1)
  })
  it('keeps a failed delivery retryable', async () => {
    api.ingest.mockRejectedValue(new Error('503'))
    await expect(syncStripeRevenue()).rejects.toThrow('503')
    expect(state.delivered.size).toBe(0)
  })
  it('skips a previously delivered movement', async () => {
    state.delivered.add(opaqueStripeId(movement.id))
    expect((await syncStripeRevenue()).emitted).toBe(0)
    expect(api.ingest).not.toHaveBeenCalled()
  })
  it('ignores failed or uncaptured charges, payouts, mixed baskets, and other brands', async () => {
    api.charge.mockResolvedValue({ ...charge, captured: false })
    expect((await syncStripeRevenue()).skipped).toBe(1)
    expect(api.ingest).not.toHaveBeenCalled()
    expect(scopedOffer(['prod_Vaz18o9p6f863d', 'prod_other'])).toBeNull()
    expect(scopedOffer([])).toBeNull()
    expect(movementType('payout', -29700)).toBeNull()
  })
  it('reads renewal items from the paid invoice and nets posted refund/dispute movements only', async () => {
    api.transactions.mockResolvedValue({
      has_more: false,
      data: [{ ...movement, source: 're_TEST', reporting_category: 'refund', amount: -9700 }],
    })
    api.refund.mockResolvedValue({ charge: 'ch_TEST' })
    api.sessions.mockResolvedValue({ has_more: false, data: [] })
    api.invoicePayments.mockResolvedValue({ data: [{ invoice: 'in_TEST' }], has_more: false })
    api.invoice.mockResolvedValue({ livemode: true })
    api.invoiceLines.mockReturnValue([{ pricing: { price_details: { product: 'prod_Vaz18o9p6f863d' } } }])
    await syncStripeRevenue()
    expect(api.ingest.mock.calls[0][0].properties).toMatchObject({
      offer: 'ghost_care',
      movement_type: 'refund',
      amount_major: -97,
    })
    expect(movementType('dispute', -100)).toBe('dispute_withdrawal')
    expect(movementType('dispute_reversal', 100)).toBe('dispute_reinstatement')
    expect(movementType('refund_failure', 100)).toBe('refund_reversal')
    expect(movementType('refund', 100)).toBeNull()
  })
  it('enforces the connected merchant before reading transactions', async () => {
    api.current.mockResolvedValue({ id: 'wrong' })
    await expect(syncStripeRevenue()).rejects.toThrow('Unexpected Stripe merchant')
    expect(api.transactions).not.toHaveBeenCalled()
  })
  it('lets new movements advance while a booking syncs and reuses the final acquisition for refunds', async () => {
    api.charge.mockResolvedValue({
      ...charge,
      metadata: { serviceghost_appointment_id: 'test_pending_booking' },
    })
    expect((await syncStripeRevenue()).deferred).toBe(1)
    expect(state.pending.has(movement.id)).toBe(true)
    expect(api.ingest).not.toHaveBeenCalled()

    api.transactions.mockResolvedValue({ data: [], has_more: false })
    state.bookings = [
      { labels: { source: 'google', medium: 'organic', campaign: null, basis: 'search_referrer' } },
    ]
    expect((await syncStripeRevenue()).emitted).toBe(1)
    expect(api.transaction).toHaveBeenCalledWith(movement.id)
    const first = api.ingest.mock.calls[0][0].properties
    expect(first).toMatchObject({ utm_source: 'google', attribution_basis: 'growthos_booking' })
    expect(state.pending.size).toBe(0)

    api.transactions.mockResolvedValue({
      data: [
        { ...movement, id: 'txn_REFUND', source: 're_TEST', reporting_category: 'refund', amount: -29700 },
      ],
      has_more: false,
    })
    api.refund.mockResolvedValue({ charge: charge.id })
    api.charge.mockResolvedValue(charge)
    state.bookings = []
    await syncStripeRevenue()
    expect(api.ingest.mock.calls[1][0].properties).toMatchObject({
      amount_major: -297,
      movement_type: 'refund',
      utm_source: 'google',
      appointment_key: first.appointment_key,
    })
  })
  it('records the money after the retry window even when the appointment never resolves', async () => {
    api.charge.mockResolvedValue({
      ...charge,
      metadata: { serviceghost_appointment_id: 'test_missing_booking' },
    })
    expect((await syncStripeRevenue()).deferred).toBe(1)
    state.expired = true
    expect((await syncStripeRevenue()).emitted).toBe(1)
    expect(api.ingest.mock.calls[0][0].properties).toMatchObject({
      amount_major: 297,
      attribution_status: 'unattributed',
    })
    expect(api.ingest.mock.calls[0][0].properties.appointment_key).toBeUndefined()
    expect(state.pending.size).toBe(0)
  })
  it('joins an explicitly referenced GrowthOS booking on an invoice without exposing its raw ID', async () => {
    const id = 'test_verified_appointment'
    api.sessions.mockResolvedValue({ data: [], has_more: false })
    api.invoicePayments.mockResolvedValue({ data: [{ invoice: 'in_TEST' }], has_more: false })
    api.invoice.mockResolvedValue({ livemode: true, metadata: { serviceghost_appointment_id: id } })
    api.invoiceLines.mockReturnValue([{ pricing: { price_details: { product: 'prod_Vaz18o9p6f863d' } } }])
    state.bookings = [
      { labels: { source: 'meta', medium: 'paid_social', campaign: 'winter', basis: 'tagged' } },
    ]
    await syncStripeRevenue()
    const props = api.ingest.mock.calls[0][0].properties
    expect(props).toMatchObject({
      utm_campaign: 'winter',
      attribution_basis: 'growthos_booking',
      appointment_key: expect.stringMatching(/^[a-f0-9-]{36}$/),
    })
    expect(JSON.stringify(props)).not.toContain(id)
  })
  it.each([
    [undefined, 'unattributed'],
    [new Date(9700 * 1000).toISOString(), 'matched'],
  ])('uses measured acquisition only on a consented scorecard checkout', async (captured_at, status) => {
    api.items.mockReturnValue([{ price: { product: 'prod_VQ1cQu7iAzjIfV' } }])
    api.sessions.mockResolvedValue({
      has_more: false,
      data: [
        {
          ...session,
          metadata: {
            scorecard_id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
            optional_tracking_consent: 'granted',
            optional_tracking_consent_at: new Date(9850 * 1000).toISOString(),
          },
        },
      ],
    })
    state.leads = [{ attribution: { utm_source: 'epic', captured_at: captured_at as string | undefined } }]
    await syncStripeRevenue()
    expect(api.ingest.mock.calls[0][0].properties.attribution_status).toBe(status)
  })
  it('keeps the original currency exponent and accepts safe first-touch evidence only', () => {
    expect(stripeCurrencyExponent('jpy')).toBe(0)
    expect(stripeCurrencyExponent('kwd')).toBe(3)
    expect(stripeCurrencyExponent('isk')).toBe(2)
    expect(
      acquisitionLabels({ utm_source: 'meta', utm_medium: 'paid_social', utm_campaign: '120123456789012' }),
    ).toMatchObject({ source: 'meta', campaign: '120123456789012' })
    expect(
      acquisitionLabels({
        utm_source: 'meta',
        utm_medium: 'paid_social',
        utm_campaign: 'winter',
        utm_id: '120123456789012',
      })?.campaign,
    ).toBe('120123456789012')
    expect(
      acquisitionLabels({ gclid: 'AbcdEFGH-0123456789', referrer: 'https://www.google.com' }),
    ).toMatchObject({ source: 'google', medium: 'cpc' })
    expect(acquisitionLabels({ referrer: 'https://www.google.com/search?q=private' })).toMatchObject({
      source: 'google',
      medium: 'organic',
    })
    expect(acquisitionLabels({ referrer: 'https://private.example/path' })).toMatchObject({
      source: 'referral',
    })
    expect(acquisitionLabels({ referrer: 'https://serviceghost.ai/' })).toBeNull()
    expect(acquisitionLabels({ utm_source: 'person@example.com' })).toBeNull()
  })
})
