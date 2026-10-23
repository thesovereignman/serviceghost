import { EventEmitter } from 'node:events'
import { PassThrough } from 'node:stream'
import type { IncomingMessage, RequestOptions } from 'node:http'
import type { LookupAddress } from 'node:dns'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ lookup: vi.fn(), request: vi.fn() }))
vi.mock('node:dns/promises', () => ({ lookup: mocks.lookup }))
vi.mock('node:http', () => ({ request: mocks.request }))
vi.mock('node:https', () => ({ request: mocks.request }))

import { fetchPublicWebsite, isPublicAddress } from '../public-network'

class FakeResponse extends PassThrough {
  statusCode = 200
  headers: IncomingMessage['headers'] = {}
  complete = false
}

class FakeRequest extends EventEmitter {
  destroyed = false
  end = vi.fn()
  destroy = vi.fn(() => { this.destroyed = true; return this })
}

interface Exchange {
  url: URL
  options: RequestOptions & { rejectUnauthorized: boolean }
  request: FakeRequest
  response: FakeResponse
  addresses: LookupAddress[]
}
const exchanges: Exchange[] = []
let plans: Array<(exchange: Exchange) => void> = []
const PUBLIC = [{ address: '93.184.216.34', family: 4 }]

function respond(status = 200, headers: IncomingMessage['headers'] = {}, body = 'Public homepage') {
  plans.push(({ response }) => {
    response.statusCode = status
    response.headers = headers
    // Headers need to exist before the request callback, which is scheduled next.
    queueMicrotask(() => {
      if (!response.destroyed) {
        response.complete = true
        response.end(body)
      }
    })
  })
}

beforeEach(() => {
  mocks.lookup.mockReset().mockResolvedValue(PUBLIC)
  mocks.request.mockReset().mockImplementation((url: URL, options: Exchange['options'], callback: (res: IncomingMessage) => void) => {
    const request = new FakeRequest()
    const response = new FakeResponse()
    const exchange: Exchange = { url, options, request, response, addresses: [] }
    exchanges.push(exchange)
    request.end.mockImplementation(() => {
      queueMicrotask(() => {
        if (request.destroyed) return
        options.lookup!(url.hostname, { all: true }, (error, addresses) => {
          if (error) { request.emit('error', error); return }
          exchange.addresses = addresses as LookupAddress[]
          const plan = plans.shift()
          if (!plan) throw new Error('Unexpected network request in offline test')
          plan(exchange)
          callback(response as unknown as IncomingMessage)
        })
      })
    })
    return request
  })
  exchanges.length = 0
  plans = []
})

afterEach(() => vi.useRealTimers())

describe('public IP policy', () => {
  it.each([
    '0.0.0.0', '0.1.2.3', '10.1.2.3', '100.64.0.1', '100.127.255.254',
    '127.0.0.1', '169.254.169.254', '172.16.0.1', '172.31.255.254',
    '192.0.0.9', '192.0.2.4', '192.88.99.1', '192.168.0.1', '198.18.0.1',
    '198.19.255.255', '198.51.100.5', '203.0.113.7', '224.0.0.1',
    '240.1.1.1', '255.255.255.255', '168.63.129.16',
    '::', '::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:8.8.8.8',
    '::127.0.0.1', '64:ff9b::a00:1', '64:ff9b:1::1', '100::1',
    'fc00::1', 'fd12::1', 'fe80::1', 'ff02::1', '2001::a00:1',
    '2001:10::1', '2001:db8::1', '2002:a00:1::1', '3fff:fff::1',
    'fe80::1%eth0', 'not-an-ip',
  ])('blocks special-use address %s', (ip) => expect(isPublicAddress(ip)).toBe(false))

  it.each(['8.8.8.8', '93.184.216.34', '100.63.255.255', '100.128.0.1', '172.15.0.1', '172.32.0.1', '2001:4860:4860::8888', '2606:4700:4700::1111'])('allows public address %s', (ip) => {
    expect(isPublicAddress(ip)).toBe(true)
  })
})

describe('untrusted URL transport', () => {
  it.each([
    'http://127.0.0.1/', 'https://10.0.0.1/', 'http://169.254.169.254/latest',
    'http://127.1/', 'http://2130706433/', 'http://0177.0.0.1/', 'http://0x7f000001/',
    'http://[::1]/', 'http://[::ffff:127.0.0.1]/', 'http://[::ffff:a00:1]/',
    'http://[fe80::1]/', 'https://[fc00::1]/', 'https://[2002:7f00:1::]/',
    'ftp://public.test/', 'file:///etc/passwd', 'https://user:pass@public.test/',
    'https://public.test:80/', 'http://public.test:443/', 'http://public.test:8080/',
    'https://public.test:8443/', 'this is not a url',
  ])('blocks %s before DNS or any request', async (url) => {
    await expect(fetchPublicWebsite(url)).rejects.toThrow()
    expect(mocks.lookup).not.toHaveBeenCalled()
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it.each([
    [], [{ address: '10.0.0.1', family: 4 }],
    [...PUBLIC, { address: '192.168.1.1', family: 4 }],
    [...PUBLIC, { address: '::ffff:127.0.0.1', family: 6 }],
    [...PUBLIC, { address: 'fc00::1', family: 6 }],
    [{ address: '8.8.8.8', family: 6 }], [{ address: 'garbage', family: 4 }],
  ].map((addresses) => ({ addresses })))('rejects the whole DNS answer set if any address is unsafe: $addresses', async ({ addresses }) => {
    mocks.lookup.mockResolvedValue(addresses)
    await expect(fetchPublicWebsite('https://public.test')).rejects.toThrow(/DNS/)
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it('pins validated answers without re-resolution while preserving Host and TLS hostname checks', async () => {
    mocks.lookup.mockResolvedValueOnce(PUBLIC).mockResolvedValue([{ address: '127.0.0.1', family: 4 }])
    respond(200, { 'content-type': 'text/html' }, '<title>Safe site</title>')
    const result = await fetchPublicWebsite('https://public.test:443/page#fragment')
    expect(result).toMatchObject({ url: 'https://public.test/page', status: 200, body: '<title>Safe site</title>' })
    expect(result.headers.get('content-type')).toBe('text/html')
    expect(mocks.lookup).toHaveBeenCalledExactlyOnceWith('public.test', { all: true, verbatim: true })
    const exchange = exchanges[0]
    expect(exchange.url.hostname).toBe('public.test')
    expect(exchange.addresses).toEqual(PUBLIC)
    expect(exchange.options).toMatchObject({ agent: false, rejectUnauthorized: true, maxHeaderSize: 16_384 })
    expect(exchange.options).not.toHaveProperty('checkServerIdentity')
    expect(exchange.options.headers).toMatchObject({ Connection: 'close', 'Accept-Encoding': 'identity' })
    const callback = vi.fn()
    exchange.options.lookup!('public.test', { all: false, family: 4 }, callback)
    expect(callback).toHaveBeenCalledWith(null, PUBLIC[0].address, 4)
    exchange.options.lookup!('public.test', { all: true }, callback)
    expect(callback).toHaveBeenLastCalledWith(null, PUBLIC)
    expect(mocks.lookup).toHaveBeenCalledTimes(1)
  })

  it('accepts public IPv4 and IPv6 literals without any DNS resolution', async () => {
    respond(); respond()
    await fetchPublicWebsite('https://8.8.8.8/')
    await fetchPublicWebsite('https://[2606:4700:4700::1111]/')
    expect(mocks.lookup).not.toHaveBeenCalled()
    expect(exchanges[1].addresses).toEqual([{ address: '2606:4700:4700::1111', family: 6 }])
  })

  it('revalidates relative, HTTP-to-HTTPS and HTTPS-to-HTTP redirects and destroys interim streams', async () => {
    respond(301, { location: 'https://public.test/start' })
    respond(302, { location: '../next' })
    respond(307, { location: 'http://other.test/final' })
    respond(200, {}, 'Final body')
    const result = await fetchPublicWebsite('http://public.test/')
    expect(result).toMatchObject({ url: 'http://other.test/final', body: 'Final body' })
    expect(exchanges.map(({ url }) => url.href)).toEqual([
      'http://public.test/', 'https://public.test/start', 'https://public.test/next', 'http://other.test/final',
    ])
    expect(mocks.lookup).toHaveBeenCalledTimes(4)
    for (const { response, request } of exchanges.slice(0, -1)) {
      expect(response.destroyed).toBe(true)
      expect(request.destroy).toHaveBeenCalled()
    }
  })

  it.each(['http://127.0.0.1', '//169.254.169.254/latest', 'https://[::ffff:7f00:1]', 'ftp://public.test', 'https://public.test:444', 'https://name:password@public.test'])('blocks unsafe redirect %s before a second request', async (target) => {
    respond(302, { location: target })
    await expect(fetchPublicWebsite('https://public.test')).rejects.toThrow()
    expect(exchanges).toHaveLength(1)
    expect(exchanges[0].response.destroyed).toBe(true)
  })

  it('blocks a public hostname that resolves privately on a later redirect hop', async () => {
    mocks.lookup.mockResolvedValueOnce(PUBLIC).mockResolvedValueOnce([{ address: '10.0.0.1', family: 4 }])
    respond(302, { location: '/next' })
    await expect(fetchPublicWebsite('https://public.test')).rejects.toThrow(/DNS/)
    expect(mocks.lookup).toHaveBeenCalledTimes(2)
    expect(exchanges).toHaveLength(1)
  })

  it('enforces the hop limit and destroys the last redirect body', async () => {
    respond(302, { location: '/next' })
    await expect(fetchPublicWebsite('https://public.test', { maxRedirects: 0 })).rejects.toThrow(/redirect limit/)
    expect(exchanges).toHaveLength(1)
    expect(exchanges[0].response.destroyed).toBe(true)
  })

  it('keeps HEAD across redirects and closes without waiting for a body', async () => {
    respond(308, { location: '/final' })
    plans.push(({ response }) => { response.statusCode = 404; response.headers = { 'content-length': '99999999' } })
    const result = await fetchPublicWebsite('https://public.test', { method: 'HEAD' })
    expect(result).toMatchObject({ url: 'https://public.test/final', status: 404, body: '' })
    expect(exchanges.every(({ options }) => options.method === 'HEAD')).toBe(true)
    expect(exchanges.every(({ response }) => response.destroyed)).toBe(true)
  })

  it('enforces declared body size before buffering', async () => {
    plans.push(({ response }) => { response.headers = { 'content-length': '100' } })
    await expect(fetchPublicWebsite('https://public.test', { maxBytes: 8 })).rejects.toThrow(/byte limit/)
    expect(exchanges[0].response.destroyed).toBe(true)
    expect(exchanges[0].request.destroy).toHaveBeenCalled()
  })

  it('counts streamed bytes, not UTF-8 characters, and cancels the stream on overflow', async () => {
    plans.push(({ response }) => {
      queueMicrotask(() => { response.write(Buffer.from('éé')); response.write(Buffer.from('éé')); })
    })
    await expect(fetchPublicWebsite('https://public.test', { maxBytes: 6 })).rejects.toThrow(/byte limit/)
    expect(exchanges[0].response.destroyed).toBe(true)
    expect(exchanges[0].request.destroy).toHaveBeenCalled()
  })

  it('accepts a body exactly at the byte bound', async () => {
    respond(200, {}, 'éé')
    expect((await fetchPublicWebsite('https://public.test', { maxBytes: 4 })).body).toBe('éé')
  })

  it('aborts stalled DNS on the total deadline and never connects after late resolution', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    let resolveDns!: (addresses: LookupAddress[]) => void
    mocks.lookup.mockImplementation(() => new Promise((resolve) => { resolveDns = resolve }))
    const result = fetchPublicWebsite('https://public.test', { timeoutMs: 30 })
    const assertion = expect(result).rejects.toThrow(/timed out/)
    await vi.advanceTimersByTimeAsync(30)
    await assertion
    resolveDns(PUBLIC)
    await Promise.resolve()
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it('cancels pending DNS on caller abort', async () => {
    mocks.lookup.mockImplementation(() => new Promise(() => {}))
    const controller = new AbortController()
    const result = fetchPublicWebsite('https://public.test', { signal: controller.signal })
    controller.abort()
    await expect(result).rejects.toThrow(/abort/i)
    expect(mocks.request).not.toHaveBeenCalled()
  })

  it('cancels an unfinished response body on the total deadline', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    plans.push(() => {})
    const result = fetchPublicWebsite('https://public.test', { timeoutMs: 30 })
    const assertion = expect(result).rejects.toThrow(/timed out/)
    await vi.advanceTimersByTimeAsync(30)
    await assertion
    expect(exchanges[0].response.destroyed).toBe(true)
    expect(exchanges[0].request.destroy).toHaveBeenCalled()
  })

  it('uses one deadline across DNS, redirects and body reads', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    mocks.lookup.mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve(PUBLIC), 12)))
    respond(302, { location: '/next' })
    plans.push(() => {})
    const result = fetchPublicWebsite('https://public.test', { timeoutMs: 30 })
    const assertion = expect(result).rejects.toThrow(/timed out/)
    await vi.advanceTimersByTimeAsync(30)
    await assertion
    expect(exchanges).toHaveLength(2)
    expect(exchanges.every(({ request }) => request.destroyed)).toBe(true)
    expect(exchanges.every(({ response }) => response.destroyed)).toBe(true)
  })

  it('cancels a connection stalled before response headers', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const request = new FakeRequest()
    mocks.request.mockReturnValue(request)
    const result = fetchPublicWebsite('https://public.test', { timeoutMs: 30 })
    const assertion = expect(result).rejects.toThrow(/timed out/)
    await vi.advanceTimersByTimeAsync(30)
    await assertion
    expect(request.destroy).toHaveBeenCalled()
  })

  it('cancels an unfinished body on caller abort', async () => {
    const controller = new AbortController()
    plans.push(() => queueMicrotask(() => controller.abort()))
    await expect(fetchPublicWebsite('https://public.test', { signal: controller.signal })).rejects.toThrow(/abort/i)
    expect(exchanges[0].response.destroyed).toBe(true)
    expect(exchanges[0].request.destroy).toHaveBeenCalled()
  })

  it('does not request an already-aborted operation', async () => {
    await expect(fetchPublicWebsite('https://public.test', { signal: AbortSignal.abort() })).rejects.toThrow(/abort/i)
    expect(mocks.lookup).not.toHaveBeenCalled()
    expect(mocks.request).not.toHaveBeenCalled()
  })
})
