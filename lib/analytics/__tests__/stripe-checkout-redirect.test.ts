import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/campaign/checkout/route'
import { STRIPE_CHECKOUT_URL } from '@/lib/marketing/urls'

const issue = vi.hoisted(() => vi.fn())
vi.mock('../stripe-attribution', async (original) => ({
  ...(await original<typeof import('../stripe-attribution')>()),
  issueCheckoutReference: issue,
}))
describe('consented Stripe redirect', () => {
  const campaign = encodeURIComponent(
    JSON.stringify({
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'winter',
      captured_at: '2026-10-25T00:00:00Z',
    }),
  )
  const req = (choice: string, gpc = '0') =>
    new NextRequest('https://serviceghost.ai/api/campaign/checkout?url=https://example.org', {
      headers: { cookie: 'sg_optional_tracking=' + choice + '; sg_ft=' + campaign, 'sec-gpc': gpc },
    })
  beforeEach(() => {
    vi.stubEnv('VERCEL_ENV', 'production')
    issue.mockReset()
  })
  afterEach(() => vi.unstubAllEnvs())
  it('passes only an opaque reference to the fixed merchant link', async () => {
    issue.mockResolvedValue('sg_aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')
    const response = await GET(req('granted'))
    const location = new URL(response.headers.get('location')!)
    expect(location.origin + location.pathname).toBe(STRIPE_CHECKOUT_URL)
    expect([...location.searchParams.keys()]).toEqual(['client_reference_id'])
    expect(issue).toHaveBeenCalledWith('ghost_system', {
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'winter',
      captured_at: '2026-10-25T00:00:00Z',
    })
    expect(response.headers.get('cache-control')).toContain('no-store')
  })
  it.each([
    ['declined', '0'],
    ['granted', '1'],
  ])('preserves the untracked checkout on opt-out or GPC', async (choice, gpc) => {
    expect((await GET(req(choice, gpc))).headers.get('location')).toBe(STRIPE_CHECKOUT_URL)
    expect(issue).not.toHaveBeenCalled()
  })
  it('still reaches the original checkout when attribution is unavailable', async () => {
    issue.mockRejectedValue(new Error('offline'))
    expect((await GET(req('granted'))).headers.get('location')).toBe(STRIPE_CHECKOUT_URL)
  })
})
