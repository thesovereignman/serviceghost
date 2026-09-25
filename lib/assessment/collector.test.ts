import assert from 'node:assert/strict'
import test from 'node:test'
import { collectAssessmentEvidence, fetchPublicDocument, isPublicAddress, normalizePublicWebsite, UnsafeWebsiteError } from './collector'
import type { PinnedRequester } from './collector'
import { scoreAssessment } from './rubric'

const publicResolver = async () => [{ address: '8.8.8.8', family: 4 }]
const html = '<h1>Plumbing in Tampa</h1><p>Serving Tampa, FL</p><a href="/contact">Contact us</a><blockquote>Helpful team. <cite>Jane Smith</cite></blockquote>'

test('blocks private/special IPv4 and IPv6, including mapped and transition addresses', () => {
  for (const address of ['0.0.0.0', '10.0.0.1', '127.0.0.1', '169.254.169.254', '172.16.0.1', '192.168.1.1', '100.64.1.1', '198.18.0.1', '192.0.2.1', '224.0.0.1', '::1', '::', '::ffff:127.0.0.1', '::ffff:7f00:1', 'fc00::1', 'fe80::1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001:db8::1', '2001::1', '3fff::1']) {
    assert.equal(isPublicAddress(address), false, address)
  }
  assert.equal(isPublicAddress('8.8.8.8'), true)
  assert.equal(isPublicAddress('2606:4700:4700::1111'), true)
  assert.equal(isPublicAddress('2001:4860:4860::8888'), true)
})

test('rejects URL credentials, non-web schemes, unusual ports and alternate loopback notation', () => {
  for (const url of ['http://user:pass@example.com', 'file:///etc/passwd', 'https://example.com:8080', 'http://2130706433', 'http://0x7f000001', 'http://[::ffff:127.0.0.1]', 'https://localhost', 'http://x.local', 'https://example.com\\@127.0.0.1']) {
    assert.throws(() => normalizePublicWebsite(url), UnsafeWebsiteError, url)
  }
  assert.equal(normalizePublicWebsite('example.com').href, 'https://example.com/')
})

test('pins the public DNS answer and rejects a mixed public/private answer before connecting', async () => {
  const seen: string[] = []
  const request: PinnedRequester = async (_url, address) => { seen.push(address.address); return { status: 200, headers: {}, body: html } }
  await fetchPublicDocument('https://example.com', { resolve: publicResolver, request })
  assert.deepEqual(seen, ['8.8.8.8'])
  await assert.rejects(fetchPublicDocument('https://example.com', { resolve: async () => [...await publicResolver(), { address: '10.0.0.1', family: 4 }], request }), UnsafeWebsiteError)
  assert.equal(seen.length, 1)
})

test('checks every redirect destination and never requests private IPv6 or DNS-rebound targets', async () => {
  let requests = 0
  const request: PinnedRequester = async () => { requests++; return { status: 302, headers: { location: 'http://[::ffff:7f00:1]/secret' }, body: '' } }
  await assert.rejects(fetchPublicDocument('https://example.com', { resolve: publicResolver, request }), UnsafeWebsiteError)
  assert.equal(requests, 1)
  let lookups = 0
  await assert.rejects(fetchPublicDocument('https://example.com', {
    resolve: async () => ++lookups === 1 ? publicResolver() : [{ address: '127.0.0.1', family: 4 }],
    request: async () => ({ status: 302, headers: { location: '/again' }, body: '' }),
  }), UnsafeWebsiteError)
  assert.equal(lookups, 2)
})

test('enforces redirect and same-origin boundaries', async () => {
  let requests = 0
  await assert.rejects(fetchPublicDocument('https://example.com', { resolve: publicResolver, request: async () => { requests++; return { status: 302, headers: { location: '/again' }, body: '' } } }), /redirect limit/)
  assert.equal(requests, 4)
  await assert.rejects(fetchPublicDocument('https://example.com', { sameOrigin: 'https://example.com', resolve: publicResolver, request: async () => ({ status: 302, headers: { location: 'https://other.example.com/contact' }, body: '' }) }), UnsafeWebsiteError)
})

test('public collection is useful but leaves unmeasured checks unknown without padded findings', async () => {
  const evidence = await collectAssessmentEvidence('https://example.com', { resolve: publicResolver, request: async () => ({ status: 200, headers: {}, body: html }) })
  const result = scoreAssessment(evidence)
  assert.equal(evidence.eligibility, 'eligible')
  assert.equal(evidence.pages.length, 2)
  assert.equal(result.score, null)
  assert.equal(result.findings.length, 0)
  assert.ok(result.strengths.length > 0)
  for (const id of ['mobile_layout', 'mobile_performance', 'identity', 'first_screen_action']) assert.equal(result.checks.find((item) => item.id === id)?.status, 'unknown')
})

test('a broken contact destination is a sourced finding, not a lost-revenue claim', async () => {
  const evidence = await collectAssessmentEvidence('https://example.com', { resolve: publicResolver, request: async (url) => ({ status: url.pathname === '/contact' ? 404 : 200, headers: {}, body: url.pathname === '/contact' ? '' : html }) })
  const result = scoreAssessment(evidence)
  assert.equal(result.findings.length, 1)
  assert.equal(result.findings[0].checkId, 'contact_destination')
  assert.match(result.findings[0].observation, /HTTP 404/)
  assert.ok(!/revenue|jobs lost|calls unanswered/.test(result.findings[0].observation))
})

test('collection never follows more than five pages or external links', async () => {
  const requests: string[] = []
  const manyLinks = html + Array.from({ length: 20 }, (_, index) => `<a href="/service-${index}">Service ${index}</a>`).join('') + '<a href="https://other.example.com/contact">Outside contact</a>'
  const evidence = await collectAssessmentEvidence('https://example.com', { resolve: publicResolver, request: async (url) => { requests.push(url.href); return { status: 200, headers: {}, body: manyLinks } } })
  assert.equal(requests.length, 5)
  assert.equal(evidence.pages.length, 5)
  assert.ok(requests.every((url) => new URL(url).origin === 'https://example.com'))
})

test('identity consistency is only a repeated published name, never verified ownership', async () => {
  const page = html + '<p>Acme Plumbing</p><script type="application/ld+json">{"@type":"LocalBusiness","name":"Acme Plumbing"}</script>'
  const evidence = await collectAssessmentEvidence('https://example.com', { resolve: publicResolver, request: async () => ({ status: 200, headers: {}, body: page }) })
  const identity = scoreAssessment(evidence).checks.find((check) => check.id === 'identity')
  assert.equal(identity?.status, 'pass')
  assert.equal(identity?.explanation, 'Acme Plumbing')
  assert.equal(evidence.observations.find((item) => item.checkId === 'identity')?.relatedSourceUrls?.length, 2)
})

test('the transport rejects an oversized body even when an injected requester ignores its limit', async () => {
  await assert.rejects(fetchPublicDocument('https://example.com', { resolve: publicResolver, maxBytes: 10, request: async () => ({ status: 200, headers: {}, body: 'x'.repeat(11) }) }), /size limit/)
})

test('parked pages and blocked addresses are review cases without scores', async () => {
  const parked = await collectAssessmentEvidence('https://example.com', { resolve: publicResolver, request: async () => ({ status: 200, headers: {}, body: '<h1>This domain is for sale</h1>' }) })
  assert.equal(parked.eligibility, 'ineligible')
  assert.equal(scoreAssessment(parked).score, null)
  const blocked = await collectAssessmentEvidence('http://127.0.0.1')
  assert.equal(blocked.eligibility, 'unknown')
  assert.ok(blocked.pages[0].error)
})
