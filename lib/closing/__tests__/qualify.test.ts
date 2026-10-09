import { afterEach, describe, expect, it, vi } from 'vitest'
import { BOOK_URL } from '@/lib/scorecard/autoflow/constants'
import { POST } from '@/app/api/closing/qualify/route'
import {
  buildBookingRedirectUrl,
  parseGhlQualifyFieldKeys,
  parseQualifyInput,
} from '../qualify'

describe('qualify helpers', () => {
  it('requires the three answers', () => {
    expect(
      parseQualifyInput({
        leadId: '',
        trade: 'plumbing',
        monthlyInboundCalls: 'under_50',
        monthlyLeadSpend: 'under_1k',
      })
    ).toEqual({ error: 'lead_id_required' })
    expect(
      parseQualifyInput({
        leadId: 'lead-1',
        trade: 'widget',
        monthlyInboundCalls: 'under_50',
        monthlyLeadSpend: 'under_1k',
      })
    ).toEqual({ error: 'trade_required' })
  })

  it('builds booking query params including GHL field keys and UTMs', () => {
    const url = buildBookingRedirectUrl({
      bookUrl: BOOK_URL,
      firstName: 'Alex',
      email: 'alex@shop.test',
      phone: '+15551212',
      trade: 'plumbing',
      monthlyInboundCalls: '50_to_150',
      monthlyLeadSpend: '1k_to_3k',
      closingVariant: 'free_call',
      scorecardUrl: 'https://serviceghost.ai/scorecard/abc/v3',
      utm: { utm_source: 'ig', utm_medium: 'social' },
    })
    const parsed = new URL(url)
    expect(parsed.origin + parsed.pathname).toBe(BOOK_URL)
    expect(parsed.searchParams.get('first_name')).toBe('Alex')
    expect(parsed.searchParams.get('email')).toBe('alex@shop.test')
    expect(parsed.searchParams.get('phone')).toBe('+15551212')
    expect(parsed.searchParams.get('trade')).toBe('plumbing')
    expect(parsed.searchParams.get('monthly_inbound_calls')).toBe('50_to_150')
    expect(parsed.searchParams.get('monthly_lead_spend')).toBe('1k_to_3k')
    expect(parsed.searchParams.get('closing_variant')).toBe('free_call')
    expect(parsed.searchParams.get('scorecard_url')).toBe(
      'https://serviceghost.ai/scorecard/abc/v3'
    )
    expect(parsed.searchParams.get('utm_source')).toBe('ig')
  })

  it('reads GHL field key overrides from JSON', () => {
    const keys = parseGhlQualifyFieldKeys(
      JSON.stringify({ trade: 'sg_trade', monthly_inbound_calls: 'sg_calls' })
    )
    expect(keys.trade).toBe('sg_trade')
    expect(keys.monthly_inbound_calls).toBe('sg_calls')
    expect(keys.monthly_lead_spend).toBe('monthly_lead_spend')
  })
})

describe('POST /api/closing/qualify', () => {
  const keys = [
    'CLOSING_FLOW_ENABLED',
    'VERCEL_ENV',
    'NEXT_PUBLIC_STRIPE_CALL_LINK',
    'GHL_QUALIFY_FIELD_KEYS',
  ] as const
  const prev: Record<string, string | undefined> = {}

  afterEach(() => {
    vi.unstubAllGlobals()
    for (const key of keys) {
      if (prev[key] === undefined) delete process.env[key]
      else process.env[key] = prev[key]
    }
  })

  function snap() {
    for (const key of keys) prev[key] = process.env[key]
  }

  function body() {
    return {
      leadId: '11111111-1111-4111-8111-111111111111',
      trade: 'plumbing',
      monthlyInboundCalls: 'under_50',
      monthlyLeadSpend: 'under_1k',
      firstName: 'Alex',
      email: 'alex@shop.test',
      closingVariant: 'free_call',
    }
  }

  it('returns 404 when the switch is off', async () => {
    snap()
    delete process.env.CLOSING_FLOW_ENABLED
    const res = await POST(
      new Request('http://localhost/api/closing/qualify', {
        method: 'POST',
        body: JSON.stringify(body()),
      })
    )
    expect(res.status).toBe(404)
  })

  it('refuses to write on Vercel preview and still returns a booking URL', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    process.env.VERCEL_ENV = 'preview'
    const res = await POST(
      new Request('http://localhost/api/closing/qualify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body()),
      })
    )
    expect(res.status).toBe(200)
    const json = (await res.json()) as { stored: boolean; reason: string; bookingUrl: string }
    expect(json.stored).toBe(false)
    expect(json.reason).toBe('preview')
    expect(json.bookingUrl).toContain(BOOK_URL)
    expect(json.bookingUrl).toContain('first_name=Alex')
  })

  it('falls back to free_call booking when paid_197 has no Stripe call link', async () => {
    snap()
    process.env.CLOSING_FLOW_ENABLED = 'true'
    delete process.env.VERCEL_ENV
    delete process.env.NEXT_PUBLIC_STRIPE_CALL_LINK
    const res = await POST(
      new Request('http://localhost/api/closing/qualify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...body(), closingVariant: 'paid_197' }),
      })
    )
    const json = (await res.json()) as { variant: string; bookingUrl: string }
    expect(json.variant).toBe('free_call')
    expect(json.bookingUrl).toContain(BOOK_URL)
  })
})
