import { describe, expect, it } from 'vitest'
import nextConfig from '../next.config'

describe('site referrer policy', () => {
  it('prevents prefill and report URLs from becoming referrers on later safe pages', async () => {
    const headers = await nextConfig.headers?.()
    expect(headers).toContainEqual({
      source: '/:path*',
      headers: [{ key: 'Referrer-Policy', value: 'strict-origin' }],
    })
    expect(headers).toContainEqual({
      source: '/giveaway/:path*',
      headers: [
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      ],
    })
  })
})
