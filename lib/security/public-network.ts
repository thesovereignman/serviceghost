import { lookup } from 'node:dns/promises'
import type { LookupAddress } from 'node:dns'
import { request as httpRequest, type IncomingMessage } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { isIP, type LookupFunction } from 'node:net'

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])
const MAX_BYTES = 800_000
const MAX_REDIRECTS = 5
const MAX_TIMEOUT_MS = 15_000

export class PublicNetworkError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'PublicNetworkError'
  }
}

export interface PublicResponse {
  url: string
  status: number
  headers: Headers
  body: string
}

interface PublicRequestOptions {
  method?: 'GET' | 'HEAD'
  userAgent?: string
  accept?: string
  signal?: AbortSignal
  timeoutMs?: number
  maxBytes?: number
  maxRedirects?: number
}

/** Conservative global-unicast policy: no private, reserved or transition IPs. */
export function isPublicAddress(address: string): boolean {
  const family = isIP(address)
  if (family === 4) {
    const [a, b, c] = address.split('.').map(Number)
    return !(
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 0 && (c === 0 || c === 2)) ||
      (a === 192 && b === 88 && c === 99) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      (a === 198 && b === 51 && c === 100) ||
      (a === 203 && b === 0 && c === 113) ||
      // Azure's platform endpoint is not part of an IANA private range.
      address === '168.63.129.16'
    )
  }
  if (family !== 6 || address.includes('%')) return false

  // Restrict IPv6 to 2000::/3. This also rejects all IPv4-mapped/compatible,
  // NAT64, local, link-local, unspecified and multicast addresses.
  const [head, tail = ''] = address.toLowerCase().split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const words = address.includes('::')
    ? [...left, ...Array(8 - left.length - right.length).fill('0'), ...right]
    : left
  const first = parseInt(words[0], 16)
  const second = parseInt(words[1], 16)
  if (first < 0x2000 || first > 0x3fff) return false
  return !(
    (first === 0x2001 && second <= 0x01ff) || // IETF protocol assignments, incl. Teredo
    (first === 0x2001 && second === 0x0db8) || // documentation
    first === 0x2002 || // 6to4 can embed non-public IPv4 addresses
    (first === 0x3fff && second <= 0x0fff) // documentation
  )
}

function hostnameOf(url: URL): string {
  return url.hostname.replace(/^\[|\]$/g, '')
}

function checkedUrl(value: string | URL): URL {
  const url = new URL(value)
  if (
    !['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
    url.port || !url.hostname
  ) {
    throw new PublicNetworkError('Only HTTP(S) URLs with default ports and no credentials are allowed')
  }
  const host = hostnameOf(url)
  if (isIP(host) && !isPublicAddress(host)) {
    throw new PublicNetworkError('Non-public website address blocked')
  }
  url.hash = ''
  return url
}

function abortReason(signal: AbortSignal): Error {
  return signal.reason instanceof Error ? signal.reason : new DOMException('Request aborted', 'AbortError')
}

/** lookup() itself cannot be cancelled, but a late DNS result can never start a socket. */
async function publicAddresses(host: string, signal: AbortSignal): Promise<LookupAddress[]> {
  signal.throwIfAborted()
  const family = isIP(host)
  const addresses = family ? [{ address: host, family }] : await new Promise<LookupAddress[]>((resolve, reject) => {
    const onAbort = () => reject(abortReason(signal))
    signal.addEventListener('abort', onAbort, { once: true })
    lookup(host, { all: true, verbatim: true }).then(resolve, reject).finally(() => {
      signal.removeEventListener('abort', onAbort)
    })
  })
  signal.throwIfAborted()
  if (!addresses.length || addresses.some(({ address, family: reportedFamily }) =>
    !isPublicAddress(address) || reportedFamily !== isIP(address)
  )) {
    throw new PublicNetworkError('Website DNS includes a non-public or invalid address')
  }
  return addresses
}

function pinnedLookup(addresses: LookupAddress[]): LookupFunction {
  return (_host, options, callback) => {
    // No second DNS lookup. Both normal and autoSelectFamily connections use
    // exactly the already-validated answer set, even if DNS changes meanwhile.
    const requestedFamily = options.family === 'IPv4' ? 4 : options.family === 'IPv6' ? 6 : options.family
    const matches = requestedFamily ? addresses.filter((a) => a.family === requestedFamily) : addresses
    if (!matches.length) {
      callback(new PublicNetworkError('No validated address for the requested family'), [])
    } else if (options.all) {
      callback(null, matches.map((a) => ({ ...a })))
    } else {
      callback(null, matches[0].address, matches[0].family)
    }
  }
}

function responseHeaders(response: IncomingMessage): Headers {
  const headers = new Headers()
  for (const [name, value] of Object.entries(response.headers)) {
    if (Array.isArray(value)) value.forEach((entry) => headers.append(name, entry))
    else if (value !== undefined) headers.set(name, value)
  }
  return headers
}

async function requestHop(
  url: URL,
  addresses: LookupAddress[],
  options: PublicRequestOptions,
  signal: AbortSignal,
  maxBytes: number,
): Promise<PublicResponse> {
  signal.throwIfAborted()
  return new Promise((resolve, reject) => {
    let response: IncomingMessage | undefined
    let settled = false
    const finish = (error?: Error, result?: PublicResponse) => {
      if (settled) return
      settled = true
      signal.removeEventListener('abort', onAbort)
      if (error) {
        response?.destroy()
        req.destroy()
        reject(error)
      } else {
        resolve(result!)
      }
    }
    const onAbort = () => finish(abortReason(signal))
    const request = url.protocol === 'https:' ? httpsRequest : httpRequest
    // Keep the original hostname for Host, SNI and Node's certificate checks.
    // agent:false prevents connection reuse bypassing this hop's DNS check.
    const req = request(url, {
      method: options.method ?? 'GET',
      agent: false,
      lookup: pinnedLookup(addresses),
      rejectUnauthorized: true,
      maxHeaderSize: 16_384,
      headers: {
        'User-Agent': options.userAgent ?? 'ServiceGhost-SiteInspection/1.0',
        Accept: options.accept ?? 'text/html',
        'Accept-Encoding': 'identity',
        Connection: 'close',
      },
    }, (res) => {
      response = res
      if (settled) {
        res.destroy()
        return
      }
      res.on('error', (error) => finish(error))
      res.on('aborted', () => finish(new Error('Website response was interrupted')))
      const result: PublicResponse = {
        url: url.href,
        status: res.statusCode ?? 0,
        headers: responseHeaders(res),
        body: '',
      }
      if (options.method === 'HEAD' || (REDIRECT_STATUSES.has(result.status) && result.headers.has('location'))) {
        // Do not drain an unbounded redirect response or a misbehaving HEAD.
        finish(undefined, result)
        res.destroy()
        req.destroy()
        return
      }
      const declaredBytes = Number(result.headers.get('content-length'))
      if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
        finish(new PublicNetworkError('Website response exceeds byte limit'))
        return
      }
      const chunks: Buffer[] = []
      let bytes = 0
      res.on('data', (chunk: Buffer) => {
        if (settled) return
        bytes += chunk.length
        if (bytes > maxBytes) {
          finish(new PublicNetworkError('Website response exceeds byte limit'))
          return
        }
        chunks.push(chunk)
      })
      res.on('end', () => {
        result.body = Buffer.concat(chunks).toString('utf8')
        finish(undefined, result)
      })
      res.on('close', () => {
        if (!res.complete) finish(new Error('Website response closed before completion'))
      })
    })
    req.on('error', (error) => finish(error))
    signal.addEventListener('abort', onAbort, { once: true })
    if (signal.aborted) onAbort()
    else req.end()
  })
}

function bounded(value: number | undefined, maximum: number, minimum = 1): number {
  if (value === undefined) return maximum
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new PublicNetworkError('Invalid public request limit')
  }
  return value
}

/** Server-only transport for untrusted website URLs. Never substitute global fetch. */
export async function fetchPublicWebsite(url: string, options: PublicRequestOptions = {}): Promise<PublicResponse> {
  const maxBytes = bounded(options.maxBytes, MAX_BYTES)
  const maxRedirects = bounded(options.maxRedirects, MAX_REDIRECTS, 0)
  const timeoutMs = bounded(options.timeoutMs, MAX_TIMEOUT_MS)
  if (options.method && options.method !== 'GET' && options.method !== 'HEAD') {
    throw new PublicNetworkError('Unsupported public request method')
  }
  const controller = new AbortController()
  const abort = () => controller.abort(options.signal?.reason)
  options.signal?.addEventListener('abort', abort, { once: true })
  if (options.signal?.aborted) abort()
  const timeout = setTimeout(() => controller.abort(new DOMException('Website request timed out', 'TimeoutError')), timeoutMs)
  try {
    let current = checkedUrl(url)
    for (let redirects = 0; ; redirects += 1) {
      const addresses = await publicAddresses(hostnameOf(current), controller.signal)
      const response = await requestHop(current, addresses, options, controller.signal, maxBytes)
      const location = response.headers.get('location')
      if (!REDIRECT_STATUSES.has(response.status) || !location) return response
      if (redirects >= maxRedirects) throw new PublicNetworkError('Website exceeded redirect limit')
      current = checkedUrl(new URL(location, current))
    }
  } finally {
    clearTimeout(timeout)
    options.signal?.removeEventListener('abort', abort)
  }
}

/** Only certificate-validation failures establish an invalid certificate. */
export function isCertificateError(error: unknown): boolean {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : null
  return typeof code === 'string' && new Set([
    'CERT_HAS_EXPIRED', 'CERT_NOT_YET_VALID', 'CERT_REVOKED',
    'DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN',
    'UNABLE_TO_GET_ISSUER_CERT', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY',
    'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'ERR_TLS_CERT_ALTNAME_INVALID',
  ]).has(code)
}
