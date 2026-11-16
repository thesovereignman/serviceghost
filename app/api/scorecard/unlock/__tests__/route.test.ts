import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'

const stripe = vi.hoisted(() => ({ retrieve: vi.fn(), create: vi.fn() }))

vi.mock('stripe', () => ({
  default: class {
    prices = { retrieve: stripe.retrieve }
    checkout = { sessions: { create: stripe.create } }
  },
}))

import { GET } from '../route'

function request() {
  return new NextRequest('https://serviceghost.ai/api/scorecard/unlock?id=11111111-1111-4111-8111-111111111111')
}

describe('scorecard unlock checkout', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_fixture')
    vi.stubEnv('STRIPE_SCORECARD_UNLOCK_PRICE_ID', 'price_fixture')
    stripe.create.mockResolvedValue({ url: 'https://checkout.stripe.com/pay/fixture' })
  })
  afterEach(() => vi.unstubAllEnvs())

  it('refuses checkout when the configured price differs from the advertised $97', async () => {
    stripe.retrieve.mockResolvedValue({ active: true, currency: 'usd', unit_amount: 9900, type: 'one_time' })
    const response = await GET(request())
    expect(response.status).toBe(503)
    expect(stripe.create).not.toHaveBeenCalled()
  })

  it('creates checkout only for an active one-time $97 USD price', async () => {
    stripe.retrieve.mockResolvedValue({ active: true, currency: 'usd', unit_amount: 9700, type: 'one_time' })
    const response = await GET(request())
    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('https://checkout.stripe.com/pay/fixture')
    expect(stripe.create).toHaveBeenCalledWith(expect.objectContaining({
      mode: 'payment',
      line_items: [{ price: 'price_fixture', quantity: 1 }],
    }))
  })
})
