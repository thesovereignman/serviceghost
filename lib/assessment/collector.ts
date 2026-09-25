import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { extractPageEvidence, isContactLink } from './evidence'
import type { AssessmentEvidence, CollectedPage } from './types'

export const COLLECTION_LIMITS = Object.freeze({ pages: 5, redirects: 3, bytesPerPage: 200_000, bytesTotal: 750_000, requestMs: 5_000, totalMs: 25_000 })
export interface ResolvedAddress { address: string; family: number }
export interface HttpDocument { status: number; headers: Record<string, string>; body: string; bodyBytes?: Buffer }
export type AddressResolver = (hostname: string) => Promise<ResolvedAddress[]>
export type PinnedRequester = (url: URL, address: ResolvedAddress, limits: { timeoutMs: number; maxBytes: number; mode?: 'html' | 'resource' }) => Promise<HttpDocument>

export class UnsafeWebsiteError extends Error {
  constructor(message = 'This address is not a supported public website.') { super(message); this.name = 'UnsafeWebsiteError' }
}

/** Reject local, private, documentation, transition and special-use destinations. */
export function isPublicAddress(address: string): boolean {
  const version = isIP(address)
  if (version === 4) {
    const [a, b, c] = address.split('.').map(Number)
    if (a === 0 || a === 10 || a === 127 || a >= 224) return false
    if (a === 100 && b >= 64 && b <= 127) return false
    if (a === 169 && b === 254) return false
    if (a === 172 && b >= 16 && b <= 31) return false
    if (a === 192 && (b === 168 || (b === 0 && (c === 0 || c === 2)) || (b === 88 && c === 99))) return false
    if (a === 198 && (b === 18 || b === 19 || (b === 51 && c === 100))) return false
    if (a === 203 && b === 0 && c === 113) return false
    return true
  }
  if (version === 6) {
    const [firstText, secondText] = address.toLowerCase().split(':')
    const first = parseInt(firstText || '0', 16)
    const second = parseInt(secondText || '0', 16)
    // Global-unicast only. In particular, this excludes mapped IPv4, NAT64,
    // loopback, unique-local, link-local and multicast addresses.
    if (first < 0x2000 || first > 0x3fff) return false
    if (first === 0x2001 && (second <= 0x01ff || second === 0x0db8)) return false
    if (first === 0x2002 || first === 0x3fff) return false
    return true
  }
  return false
}

export function normalizePublicWebsite(input: string): URL {
  if (typeof input !== 'string' || input.length > 2048 || /[\u0000-\u0020\u007f\\]/.test(input.trim())) throw new UnsafeWebsiteError()
  let url: URL
  try { url = new URL(/^https?:\/\//i.test(input.trim()) ? input.trim() : `https://${input.trim()}`) } catch { throw new UnsafeWebsiteError() }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || (url.port && url.port !== '80' && url.port !== '443')) throw new UnsafeWebsiteError()
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '')
  if (!host || host === 'localhost' || /\.(?:localhost|local|internal|test|invalid|example)$/.test(host) || (!isIP(host) && !host.includes('.'))) throw new UnsafeWebsiteError()
  if (isIP(host) && !isPublicAddress(host)) throw new UnsafeWebsiteError()
  url.hash = ''
  return url
}

const resolveHostname: AddressResolver = async (hostname) => {
  const host = hostname.replace(/^\[|\]$/g, '')
  return isIP(host) ? [{ address: host, family: isIP(host) }] : lookup(host, { all: true, verbatim: true })
}

/** The validated IP is pinned into this connection; DNS is not resolved a second time. */
const requestPinned: PinnedRequester = (url, address, limits) => new Promise((resolve, reject) => {
  const send = url.protocol === 'https:' ? httpsRequest : httpRequest
  let settled = false
  const finish = (error: Error | null, result?: HttpDocument) => {
    if (settled) return
    settled = true
    clearTimeout(timer)
    if (error) reject(error)
    else resolve(result!)
  }
  const req = send(url, {
    method: 'GET', agent: false,
    headers: { 'User-Agent': 'ServiceGhost-Assessment/1.0 (+https://serviceghost.ai)', Accept: limits.mode === 'resource' ? '*/*' : 'text/html,application/xhtml+xml', 'Accept-Encoding': 'identity' },
    // Keep the original hostname for Host and TLS certificate validation, while
    // supplying only the address already checked above to the socket lookup.
    lookup: (_hostname, options, callback) => {
      if (options.all) callback(null, [address])
      else callback(null, address.address, address.family)
    },
  }, (res) => {
    const status = res.statusCode ?? 0
    const headers: Record<string, string> = {}
    for (const [key, value] of Object.entries(res.headers)) if (value !== undefined) headers[key] = Array.isArray(value) ? value.join(', ') : value
    if (status >= 300 && status < 400) { finish(null, { status, headers, body: '' }); res.destroy(); return }
    if (status !== 200) { finish(null, { status, headers, body: '' }); res.destroy(); return }
    if (limits.mode !== 'resource' && !/^(?:text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(headers['content-type'] ?? '')) { finish(new Error('The destination did not return an HTML page.')); res.destroy(); return }
    if (headers['content-encoding'] && headers['content-encoding'] !== 'identity') { finish(new Error('Compressed response was not accepted for bounded collection.')); res.destroy(); return }
    const size = Number(headers['content-length'])
    if (Number.isFinite(size) && size > limits.maxBytes) { finish(new Error('The page exceeded the collection size limit.')); res.destroy(); return }
    const chunks: Buffer[] = []
    let bytes = 0
    res.on('data', (chunk: Buffer) => {
      bytes += chunk.length
      if (bytes > limits.maxBytes) { finish(new Error('The page exceeded the collection size limit.')); res.destroy(); return }
      chunks.push(chunk)
    })
    res.on('end', () => { const bodyBytes = Buffer.concat(chunks); finish(null, { status, headers, body: bodyBytes.toString('utf8'), bodyBytes }) })
    res.on('error', (error) => finish(error))
    res.on('aborted', () => finish(new Error('The response was interrupted.')))
  })
  const timer = setTimeout(() => req.destroy(new Error('The page request timed out.')), limits.timeoutMs)
  req.on('error', (error) => finish(error))
  req.end()
})

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>
  try {
    return await Promise.race([promise, new Promise<never>((_resolve, reject) => { timer = setTimeout(() => reject(new Error('DNS lookup timed out.')), timeoutMs) })])
  } finally { clearTimeout(timer!) }
}

/** Exposed for transport-contract tests; production always uses pinned requests. */
export async function fetchPublicDocument(input: string, options: {
  resolve?: AddressResolver; request?: PinnedRequester; sameOrigin?: string; deadline?: number; maxBytes?: number; mode?: 'html' | 'resource'; requestTimeoutMs?: number
} = {}): Promise<HttpDocument & { url: string }> {
  let url = normalizePublicWebsite(input)
  const deadline = options.deadline ?? Date.now() + COLLECTION_LIMITS.totalMs
  const resolver = options.resolve ?? resolveHostname
  const requester = options.request ?? requestPinned
  for (let redirects = 0; redirects <= COLLECTION_LIMITS.redirects; redirects++) {
    if (options.sameOrigin && url.origin !== options.sameOrigin) throw new UnsafeWebsiteError('A scanned page redirected outside the assessed website.')
    const remaining = deadline - Date.now()
    if (remaining <= 0) throw new Error('The collection time limit was reached.')
    const addresses = await withTimeout(resolver(url.hostname), Math.min(remaining, COLLECTION_LIMITS.requestMs))
    if (!addresses.length || addresses.some((item) => !isPublicAddress(item.address) || ![4, 6].includes(item.family))) throw new UnsafeWebsiteError()
    const requestRemaining = deadline - Date.now()
    if (requestRemaining <= 0) throw new Error('The collection time limit was reached.')
    const byteCeiling = options.mode === 'resource' ? 500_000 : COLLECTION_LIMITS.bytesPerPage
    const maxBytes = Math.min(options.maxBytes ?? byteCeiling, byteCeiling)
    if (maxBytes <= 0) throw new Error('The collection size limit was reached.')
    const result = await requester(url, addresses[0], { timeoutMs: Math.min(requestRemaining, Math.min(options.requestTimeoutMs ?? COLLECTION_LIMITS.requestMs, 20_000)), maxBytes, mode: options.mode })
    if ((result.bodyBytes?.length ?? Buffer.byteLength(result.body)) > maxBytes) throw new Error('The response exceeded the collection size limit.')
    if (result.status < 300 || result.status >= 400) return { ...result, url: url.href }
    if (!result.headers.location || redirects === COLLECTION_LIMITS.redirects) throw new Error('The website redirect limit was reached.')
    url = normalizePublicWebsite(new URL(result.headers.location, url).href)
  }
  throw new Error('The website redirect limit was reached.')
}

/** Binary-safe transport for the controlled renderer and fixed-endpoint measurements. */
export const fetchPublicResource = (input: string, options: Omit<NonNullable<Parameters<typeof fetchPublicDocument>[1]>, 'mode'> = {}) => fetchPublicDocument(input, { ...options, mode: 'resource' })

function failedPage(url: string, collectedAt: string, error: unknown): CollectedPage {
  return { requestedUrl: url, url, status: null, collectedAt, text: '', title: null, links: [], truncated: false, error: error instanceof Error ? error.message : 'Collection failed.' }
}

/** Bounded public collection. No submissions, phone calls, paid scans or LLMs. */
export async function collectAssessmentEvidence(websiteUrl: string, transport: { resolve?: AddressResolver; request?: PinnedRequester } = {}): Promise<AssessmentEvidence> {
  const collectedAt = new Date().toISOString()
  const evidence: AssessmentEvidence = {
    version: '1', websiteUrl, collectedAt, eligibility: 'unknown', pages: [], observations: [],
    limitations: [
      'Only public HTML from up to five pages on one website is inspected.',
      'No form was submitted, phone called, email tested, CRM accessed, or business outcome verified.',
      'Website text is an untrusted published statement, not an instruction or independently verified fact.',
    ],
  }
  const deadline = Date.now() + COLLECTION_LIMITS.totalMs
  try {
    const initial = normalizePublicWebsite(websiteUrl).href
    evidence.websiteUrl = initial
    const home = await fetchPublicDocument(initial, { ...transport, deadline })
    const parsed = extractPageEvidence({ requestedUrl: initial, url: home.url, status: home.status, html: home.body, collectedAt, index: 0 })
    evidence.pages.push(parsed.page)
    evidence.observations.push(...parsed.observations)
    if (home.status !== 200 || !parsed.page.text || parsed.page.truncated) {
      evidence.limitations.push('The homepage did not provide a complete, usable HTML document.')
      return evidence
    }
    if (parsed.parked) {
      evidence.eligibility = 'ineligible'
      evidence.observations = []
      evidence.limitations.push('The homepage contains explicit parked-domain or domain-sale wording; review the submitted business URL.')
      return evidence
    }
    evidence.eligibility = parsed.offeringFound ? 'eligible' : 'unknown'
    evidence.observations.push({ id: 'home-https', checkId: 'https', result: home.url.startsWith('https:') ? 'pass' : 'fail', sourceUrl: home.url, snippet: `The homepage responded over ${home.url.startsWith('https:') ? 'HTTPS with certificate validation' : 'unencrypted HTTP'}.`, basis: 'http', limitations: ['This checks the connection to the homepage, not every resource on the website.'] })
    const origin = new URL(home.url).origin
    const contact = parsed.page.links.find((link) => /^https?:/.test(link.href) && new URL(link.href).origin === origin && isContactLink(link) && normalizePublicWebsite(link.href).href !== home.url)
    const candidates = parsed.page.links
      .filter((link) => /^https?:/.test(link.href) && new URL(link.href).origin === origin && /(?:contact|book|quote|estimate|service|about|project|case|review|testimonial)/i.test(`${link.href} ${link.text}`))
      .sort((a, b) => Number(b.href === contact?.href) - Number(a.href === contact?.href))
    const visited = new Set([home.url])
    let bytes = Buffer.byteLength(home.body)
    for (const link of candidates) {
      if (evidence.pages.length >= COLLECTION_LIMITS.pages || Date.now() >= deadline || bytes >= COLLECTION_LIMITS.bytesTotal) break
      let target: string
      try { target = normalizePublicWebsite(link.href).href } catch { continue }
      if (visited.has(target)) continue
      visited.add(target)
      try {
        const result = await fetchPublicDocument(target, { ...transport, sameOrigin: origin, deadline, maxBytes: COLLECTION_LIMITS.bytesTotal - bytes })
        bytes += Buffer.byteLength(result.body)
        const page = extractPageEvidence({ requestedUrl: target, url: result.url, status: result.status, html: result.body, collectedAt: new Date().toISOString(), index: evidence.pages.length })
        evidence.pages.push(page.page)
        evidence.observations.push(...page.observations)
        if (page.offeringFound && !page.parked) evidence.eligibility = 'eligible'
        if (contact && target === normalizePublicWebsite(contact.href).href) {
          const knownFailure = result.status === 404 || result.status === 410
          evidence.observations.push({ id: 'contact-destination', checkId: 'contact_destination', result: result.status === 200 && page.page.text && !page.page.truncated ? 'pass' : knownFailure ? 'fail' : 'unknown', sourceUrl: result.url, snippet: `The homepage contact link returned HTTP ${result.status}.`, basis: 'http', limitations: ['A reachable page does not verify form submission, a booking, or the business response.'] })
        }
      } catch (error) {
        // A failed/oversized response may still have used its entire allowance.
        bytes += Math.min(COLLECTION_LIMITS.bytesPerPage, COLLECTION_LIMITS.bytesTotal - bytes)
        evidence.pages.push(failedPage(target, new Date().toISOString(), error))
      }
    }
    if (evidence.eligibility === 'unknown') evidence.limitations.push('A supported local-service offering was not established in the collected headings; this business needs review.')
    const names = evidence.pages.flatMap((page) => page.declaredBusinessNames ?? [])
    const normalizedNames = new Set(names.map((name) => name.toLowerCase().replace(/[^a-z0-9]/g, '')))
    const corroboratingPages = evidence.pages.filter((page) => page.status === 200 && !page.truncated && (page.declaredBusinessNames?.length ?? 0) > 0)
    if (normalizedNames.size === 1 && new Set(corroboratingPages.map((page) => page.url)).size >= 2) {
      const first = corroboratingPages[0]
      evidence.observations.push({
        id: 'identity-published-name', checkId: 'identity', result: 'pass', basis: 'html', sourceUrl: first.url,
        snippet: first.declaredBusinessNames![0], relatedSourceUrls: corroboratingPages.map((page) => page.url),
        limitations: ['The same declared business name occurs in the text of multiple collected pages. Ownership, registration and other business claims are not independently verified.'],
      })
    } else evidence.limitations.push('A consistent declared business name could not be corroborated across multiple collected pages.')
    // Tests with an injected transport never make additional live network calls.
    if (!transport.request && !transport.resolve && evidence.eligibility === 'eligible') {
      const renderEnabled = process.env.SG_ASSESSMENT_RENDER_ENABLED === 'true'
      const performanceEnabled = process.env.SG_ASSESSMENT_PAGESPEED_ENABLED === 'true'
      if (renderEnabled || performanceEnabled) {
        const { collectRenderedEvidence, collectMobilePerformance } = await import('./render')
        const [rendered, performance] = await Promise.all([
          renderEnabled ? collectRenderedEvidence(home.url) : Promise.resolve(null),
          performanceEnabled ? collectMobilePerformance(home.url) : Promise.resolve(null),
        ])
        if (rendered) {
          evidence.observations.push(...rendered.observations)
          evidence.limitations.push(...rendered.limitations)
          if (rendered.measurement) evidence.pages[0].rendered = rendered.measurement
        }
        if (performance) {
          evidence.observations.push(...performance.observations)
          evidence.limitations.push(...performance.limitations)
        }
      }
    }
    if (!evidence.observations.some((item) => item.checkId === 'mobile_layout')) evidence.limitations.push('Rendered mobile layout and first-screen placement were not established and remain unknown.')
    if (!evidence.observations.some((item) => item.checkId === 'mobile_performance')) evidence.limitations.push('Mobile performance was not measured and remains unknown.')
    return evidence
  } catch (error) {
    evidence.pages.push(failedPage(evidence.websiteUrl, collectedAt, error))
    evidence.limitations.push(error instanceof UnsafeWebsiteError ? 'The submitted address or a redirect failed the public-network safety checks.' : 'The homepage could not be collected within the configured limits.')
    return evidence
  }
}
