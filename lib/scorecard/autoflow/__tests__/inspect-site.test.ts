import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/security/public-network', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/security/public-network')>(),
  fetchPublicWebsite: vi.fn(),
}))

import { fetchPublicWebsite, PublicNetworkError } from '@/lib/security/public-network'
import { inspectSite } from '../inspect-site'

const fetchSite = vi.mocked(fetchPublicWebsite)

beforeEach(() => { fetchSite.mockReset() })

describe('safe homepage inspection', () => {
  it('extracts public homepage metadata through the bounded transport', async () => {
    fetchSite.mockResolvedValue({
      url: 'https://public.test/', status: 200, headers: new Headers(),
      body: '<title>Public Plumbing | Dallas</title><meta name="viewport" content="width=device-width"><header><a href="tel:2145551212">Call</a></header><h1>Expert plumbing</h1><form><input name="email"></form>',
    })
    const result = await inspectSite('public.test')
    expect(result).toMatchObject({ htmlAvailable: true, title: 'Public Plumbing | Dallas', h1: 'Expert plumbing', hasTelLink: true, hasForm: true, sslValid: true, httpsRedirect: true, finalUrl: 'https://public.test/' })
    expect(fetchSite).toHaveBeenCalledWith('http://public.test', expect.objectContaining({ method: 'GET', timeoutMs: 12000 }))
    expect(fetchSite).toHaveBeenCalledWith('https://public.test', expect.objectContaining({ method: 'GET', timeoutMs: 15000 }))
  })

  it.each([new PublicNetworkError('Blocked target'), new Error('ENOTFOUND'), new DOMException('Timed out', 'TimeoutError')])('leaves SSL unknown when inspection cannot complete: %s', async (error) => {
    fetchSite.mockRejectedValue(error)
    const result = await inspectSite('https://public.test')
    expect(result.sslValid).toBeNull()
    expect(result.httpsRedirect).toBeNull()
    expect(result.title).toBeNull()
    expect(result.htmlAvailable).toBe(false)
  })

  it('only marks SSL invalid on certificate evidence', async () => {
    fetchSite.mockRejectedValue(Object.assign(new Error('expired certificate'), { code: 'CERT_HAS_EXPIRED' }))
    expect((await inspectSite('https://public.test')).sslValid).toBe(false)
  })

  it('does not call an HTTPS-to-HTTP downgrade valid SSL', async () => {
    fetchSite.mockResolvedValue({ url: 'http://public.test/', status: 200, headers: new Headers({ location: 'https://public.test/' }), body: '<title>HTTP site</title>' })
    const result = await inspectSite('https://public.test')
    expect(result.sslValid).toBeNull()
    expect(result.httpsRedirect).toBe(false)
    expect(result.finalUrl).toBe('http://public.test/')
  })

  it('does not infer invalid TLS from an HTTP error status', async () => {
    fetchSite.mockResolvedValue({ url: 'https://public.test/', status: 404, headers: new Headers(), body: '' })
    expect((await inspectSite('https://public.test')).sslValid).toBe(true)
  })

  it.each([
    { status: 403, type: 'text/html', body: '<h1>Forbidden</h1>' },
    { status: 404, type: 'text/html', body: '<h1>Page not found</h1>' },
    { status: 503, type: 'text/html', body: '<h1>Maintenance</h1>' },
    { status: 200, type: 'application/json', body: '{"status":"ok"}' },
    { status: 204, type: 'text/html', body: '' },
  ])('marks unsuccessful or non-HTML responses unavailable: $status $type', async ({ status, type, body }) => {
    fetchSite.mockResolvedValue({ url: 'https://public.test/', status, headers: new Headers({ 'content-type': type }), body })
    const result = await inspectSite('https://public.test')
    expect(result.htmlAvailable).toBe(false)
    expect(result.title).toBeNull()
    expect(result.h1).toBeNull()
    expect(result.sslValid).toBe(true)
  })

  it('does not turn an unsupported scheme into a different hostname', async () => {
    fetchSite.mockRejectedValue(new PublicNetworkError('Blocked protocol'))
    await inspectSite('ftp://public.test/')
    expect(fetchSite.mock.calls.every(([url]) => url === 'ftp://public.test/')).toBe(true)
  })

  it('does not inspect compressed bytes when a server ignores Accept-Encoding: identity', async () => {
    fetchSite.mockResolvedValue({
      url: 'https://public.test/', status: 200,
      headers: new Headers({ 'content-type': 'text/html', 'content-encoding': 'gzip' }),
      body: '\u001f\ufffd\b\0compressed data',
    })
    const result = await inspectSite('https://public.test')
    expect(result.htmlAvailable).toBe(false)
    expect(result.sslValid).toBe(true)
    expect(result.title).toBeNull()
  })
})
