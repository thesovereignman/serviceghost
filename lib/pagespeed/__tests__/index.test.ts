import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/security/public-network', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/security/public-network')>(),
  fetchPublicWebsite: vi.fn(),
}))

import { fetchPublicWebsite, PublicNetworkError } from '@/lib/security/public-network'
import { getPagespeedScore } from '../index'

const publicFetch = vi.mocked(fetchPublicWebsite)
const apiFetch = vi.fn()

beforeEach(() => {
  vi.stubEnv('PAGESPEED_API_KEY', 'offline-test-key')
  vi.stubGlobal('fetch', apiFetch)
  publicFetch.mockReset()
  apiFetch.mockReset().mockImplementation(async (value: string) => {
    const url = new URL(value)
    if (url.origin !== 'https://www.googleapis.com') throw new Error('Unexpected direct website fetch')
    const score = url.searchParams.get('strategy') === 'mobile' ? 0.43 : 0.61
    return new Response(JSON.stringify({ lighthouseResult: { categories: { performance: { score } } } }))
  })
})

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals() })

describe('PageSpeed SSL boundary', () => {
  it('keeps the fixed Google API transport and uses the safe transport for the website HEAD', async () => {
    publicFetch.mockResolvedValue({ url: 'https://public.test/', status: 200, headers: new Headers(), body: '' })
    expect(await getPagespeedScore('http://public.test/')).toEqual({ mobile: 43, desktop: 61, sslValid: true })
    expect(apiFetch).toHaveBeenCalledTimes(2)
    expect(publicFetch).toHaveBeenCalledExactlyOnceWith('https://public.test/', expect.objectContaining({ method: 'HEAD', signal: expect.any(AbortSignal), timeoutMs: 8000 }))
  })

  it.each([new PublicNetworkError('Blocked private redirect'), new Error('DNS failed'), new DOMException('Aborted', 'AbortError')])('leaves SSL unknown on security or network failure: %s', async (error) => {
    publicFetch.mockRejectedValue(error)
    expect((await getPagespeedScore('https://public.test')).sslValid).toBeNull()
  })

  it('leaves SSL unknown after an HTTP downgrade', async () => {
    publicFetch.mockResolvedValue({ url: 'http://public.test/', status: 200, headers: new Headers(), body: '' })
    expect((await getPagespeedScore('https://public.test')).sslValid).toBeNull()
  })

  it('accepts a valid TLS certificate even when the server returns 404', async () => {
    publicFetch.mockResolvedValue({ url: 'https://public.test/', status: 404, headers: new Headers(), body: '' })
    expect((await getPagespeedScore('https://public.test')).sslValid).toBe(true)
  })

  it('returns invalid SSL only for a certificate-validation failure', async () => {
    publicFetch.mockRejectedValue(Object.assign(new Error('hostname mismatch'), { code: 'ERR_TLS_CERT_ALTNAME_INVALID' }))
    expect((await getPagespeedScore('https://public.test')).sslValid).toBe(false)
  })

  it('makes no calls without a PageSpeed key', async () => {
    vi.stubEnv('PAGESPEED_API_KEY', '')
    expect(await getPagespeedScore('https://public.test')).toEqual({ mobile: null, desktop: null, sslValid: null })
    expect(publicFetch).not.toHaveBeenCalled()
    expect(apiFetch).not.toHaveBeenCalled()
  })
})
