import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import test from 'node:test'
import { chromium } from 'playwright'
import { collectMobilePerformance, collectRenderedEvidence } from './render'
import { collectAssessmentEvidence } from './collector'
import { scoreAssessment } from './rubric'

const browserAvailable = existsSync(process.env.SG_ASSESSMENT_CHROMIUM_PATH || chromium.executablePath())
// Locally a missing browser skips the three rendering tests. In CI (or with
// SG_REQUIRE_BROWSER=1) a missing browser is a failure, never a silent pass:
// install it with `npx playwright install --with-deps chromium`.
if (!browserAvailable && (process.env.CI || process.env.SG_REQUIRE_BROWSER === '1')) {
  throw new Error('Chromium is not installed; run `npx playwright install --with-deps chromium`')
}
const page = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-size:16px;margin:16px}a{display:inline-block;padding:16px}</style></head><body><h1>Acme Plumbing</h1><p>Serving Tampa, FL</p><a href="/contact">Contact us</a><blockquote>Helpful team.<cite>Jane Smith</cite></blockquote><script type="application/ld+json">{"@type":"LocalBusiness","name":"Acme Plumbing"}</script></body></html>'

test('real Chromium rendering can complete mobile checks without any website network access', { skip: !browserAvailable }, async () => {
  const requests: string[] = []
  const result = await collectRenderedEvidence('https://example.com/', { fetchResource: async (url) => { requests.push(url); return { status: 200, headers: { 'content-type': 'text/html' }, body: page, url } } })
  assert.ok(result.measurement, result.limitations.join('; '))
  assert.equal(result.observations.find((item) => item.checkId === 'mobile_layout')?.result, 'pass')
  assert.equal(result.observations.find((item) => item.checkId === 'first_screen_action')?.result, 'pass')
  assert.ok(requests.every((url) => url.startsWith('https://example.com/')))
})

test('renderer refuses form-like POSTs and private destinations', { skip: !browserAvailable }, async () => {
  const requests: string[] = []
  const hostile = page.replace('</body>', '<script>fetch("/submit",{method:"POST",body:"not-allowed"}).catch(()=>{});fetch("http://127.0.0.1/secret").catch(()=>{});new WebSocket("wss://example.com/socket")</script></body>')
  const result = await collectRenderedEvidence('https://example.com/', { fetchResource: async (url) => { requests.push(url); return { status: 200, headers: { 'content-type': 'text/html' }, body: hostile, url } } })
  assert.ok(!requests.some((url) => url.includes('/submit') || url.includes('127.0.0.1') || url.includes('/socket')))
  assert.equal(result.observations.length, 0)
  assert.ok(result.limitations.length > 0)
})

test('PageSpeed makes only one bounded request to the fixed endpoint and excludes the key from evidence', async () => {
  const requests: string[] = []
  const result = await collectMobilePerformance('https://example.com/', { apiKey: 'test-only-secret', fetchResource: async (url, options) => {
    requests.push(url)
    assert.equal(options?.sameOrigin, 'https://www.googleapis.com')
    assert.equal(options?.maxBytes, 100_000)
    assert.equal(options?.requestTimeoutMs, 20_000)
    return { status: 200, headers: {}, body: JSON.stringify({ lighthouseResult: { finalUrl: 'https://example.com/', categories: { performance: { score: 0.94 } } } }), url }
  } })
  assert.equal(requests.length, 1)
  assert.equal(new URL(requests[0]).hostname, 'www.googleapis.com')
  assert.equal(result.observations[0].value, 94)
  assert.ok(!JSON.stringify(result).includes('test-only-secret'))
})

test('unmatched and failed performance results remain unknown, without retries', async () => {
  let requests = 0
  const result = await collectMobilePerformance('https://example.com/', { apiKey: 'unused', fetchResource: async (url) => {
    requests++
    return { status: 200, headers: {}, body: JSON.stringify({ lighthouseResult: { finalUrl: 'https://other.example.com/', categories: { performance: { score: 1 } } } }), url }
  } })
  assert.equal(requests, 1)
  assert.equal(result.observations.length, 0)
})

test('all ten checks are computable from collected public, rendered and measured evidence', { skip: !browserAvailable }, async () => {
  const evidence = await collectAssessmentEvidence('https://example.com/', { resolve: async () => [{ address: '8.8.8.8', family: 4 }], request: async () => ({ status: 200, headers: {}, body: page }) })
  const rendered = await collectRenderedEvidence('https://example.com/', { fetchResource: async (url) => ({ status: 200, headers: { 'content-type': 'text/html' }, body: page, url }) })
  const performance = await collectMobilePerformance('https://example.com/', { apiKey: 'unused', fetchResource: async (url) => ({ status: 200, headers: {}, body: JSON.stringify({ lighthouseResult: { finalUrl: 'https://example.com/', categories: { performance: { score: 1 } } } }), url }) })
  evidence.pages[0].rendered = rendered.measurement
  evidence.observations.push(...rendered.observations, ...performance.observations)
  const result = scoreAssessment(evidence)
  assert.equal(result.score, 100, JSON.stringify({ checks: result.checks, limitations: rendered.limitations }))
  assert.equal(result.coverage.assessed, 10)
  assert.equal(result.findings.length, 0)
})
