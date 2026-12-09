import { createHash } from 'node:crypto'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import type { GrowPreviewPublication } from './grow-preview-publications'

const fixture = vi.hoisted(() => ({
  teaser: '00000000-0000-4000-8000-000000000001', full: '00000000-0000-4000-8000-000000000002',
  path: 'content/scorecard-v3/fixture-teaser.html', other: 'content/scorecard-v3/other-teaser.html',
  body: '', otherBody: '',
}))
vi.mock('node:fs/promises', () => ({ readFile: (file: string) => {
  if (file.endsWith(fixture.path)) return Promise.resolve(fixture.body)
  if (file.endsWith(fixture.other)) return Promise.resolve(fixture.otherBody)
  throw new Error('Unexpected artifact path')
} }))
vi.mock('./static-v3-pages', () => ({ STATIC_V3_PAGES: {
  [fixture.teaser]: fixture.path, [fixture.full]: 'content/scorecard-v3/fixture-full.html', other: fixture.other,
} }))
const entry = { prospectId: fixture.teaser, slug: 'fixture-score', kind: 'teaser' as const, businessName: 'Fixture' }
vi.mock('@/lib/scorecard-slugs', async original => {
  const real = await original<typeof import('@/lib/scorecard-slugs')>()
  return { ...real, SCORECARD_SLUG_BY_PROSPECT_ID: { [fixture.teaser]: {
    prospectId: fixture.teaser, slug: 'fixture-score', kind: 'teaser', businessName: 'Fixture',
  }, [fixture.full]: { kind: 'full' } } }
})
import { verifiedGrowPreview } from './grow-preview-proof'
import { renderStaticScorecardSlug } from './static-v3-html'
import { evaluateGrow } from './grow-builder/evaluate.mjs'
import { renderReport, teaserTitle } from './grow-builder/render.mjs'

const live = vi.fn<typeof fetch>()
const official = 'https://serviceghost.ai/fixture-score'
const site = 'https://fixture.example.com'
const payment = 'https://buy.stripe.com/fixtureOnly123'
const proof = (options: Partial<GrowPreviewPublication> = {}): GrowPreviewPublication => ({
  teaserId: fixture.teaser, score: 47, title: 'Fixture scorecard', businessHost: 'fixture.example.com',
  artifactSha256: createHash('sha256').update(fixture.body).digest('hex'), ...options,
})
const headers = { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' }
const published = () => renderStaticScorecardSlug(fixture.body, fixture.path, entry)
describe('reviewed Grow publications', () => {
  beforeEach(() => {
    fixture.body = `<html><head><title>Fixture scorecard</title><meta name="sg-grow-preview" content="fixture.example.com|${fixture.teaser}|47/100"></head><body><p>Score 47/100. Request the full report.</p></body></html>`
    fixture.otherBody = ''
    live.mockReset().mockImplementation(async () => new Response(published(), { headers }))
    vi.stubGlobal('fetch', live)
  })
  afterEach(() => vi.unstubAllGlobals())
  it('verifies a reviewed local teaser against the exact live HTTPS page, without following redirects', async () => {
    expect(await verifiedGrowPreview(site, proof())).toBe(official)
    expect(live).toHaveBeenCalledWith(official, expect.objectContaining({ redirect: 'error', credentials: 'omit' }))
  })
  it('verifies a rendered measured-zero teaser and holds a rendered teaser with no measured checks', async () => {
    const business = { host: new URL(site).hostname, name: 'Fixture', market: 'Fresno', trade: 'Bookshop' }
    const asOf = '2025-08-02'
    const packet = { business, asOf, mode: 'fixture', sources: [{
      host: business.host, id: 'mobile', kind: 'site', title: 'Archived mobile inspection',
      observedAt: asOf, reference: 'sources/mobile.json', observations: { tapToCall: false },
    }] }
    const options = { teaser: true, teaserId: fixture.teaser, approvedForPreview: new Set(['mobile']) }
    const zero = evaluateGrow(packet, business.host)
    expect([zero.score, zero.measuredCount, zero.possible]).toEqual([0, 1, 4])
    fixture.body = renderReport(zero, options)
    expect(await verifiedGrowPreview(site, proof({ score: 0, title: teaserTitle(zero) }))).toBe(official)

    live.mockClear()
    const empty = evaluateGrow({ ...packet, sources: [] }, business.host)
    expect(empty.score).toBeNull()
    fixture.body = renderReport(empty, options)
    // Even a reviewed manifest that incorrectly labels this as zero cannot release it.
    expect(await verifiedGrowPreview(site, proof({ score: 0, title: teaserTitle(empty) }))).toBeNull()
    expect(live).not.toHaveBeenCalled()
  })
  it('rejects the wrong business, full ID, different hash, missing score, title, marker and paid-report references', async () => {
    for (const change of [{ businessHost: 'wrong.example.com' }, { teaserId: fixture.full },
      { title: 'Another business' }, { score: 97 }, { artifactSha256: 'a'.repeat(64) }]) {
      expect(await verifiedGrowPreview(site, proof(change))).toBeNull()
    }
    const original = fixture.body
    for (const bad of [original.replace('sg-grow-preview', 'missing'), original.replace('Score 47/100.', 'Score withheld.'),
      original + fixture.full, original + '<a href="/fixture-full-report">Read</a>']) {
      fixture.body = bad
      expect(await verifiedGrowPreview(site, proof())).toBeNull()
    }
    expect(live).not.toHaveBeenCalled()
  })
  it('rejects the retired shared checkout even when a receipt approves it', async () => {
    const shared = 'https://buy.stripe.com/14AfZi4k61LO9Gm3EM33W0c'
    const original = fixture.body
    for (const checkout of [shared, shared.toLowerCase(), shared + '/', shared + '?campaign=direct', shared.replace('buy.', 'BUY.')]) {
      fixture.body = original + '<a href="' + checkout + '">Pay</a>'
      expect(await verifiedGrowPreview(site, proof({ approvedCheckoutUrl: checkout }))).toBeNull()
    }
    expect(live).not.toHaveBeenCalled()
  })
  it('holds missing or stale production HTML and accepts only a separately approved dedicated checkout', async () => {
    live.mockResolvedValueOnce(new Response(null, { status: 404 }))
    live.mockResolvedValueOnce(new Response('stale', { headers }))
    expect(await verifiedGrowPreview(site, proof())).toBeNull()
    expect(await verifiedGrowPreview(site, proof())).toBeNull()
    fixture.body += `<a href="${payment}">Buy full report</a>`
    expect(await verifiedGrowPreview(site, proof())).toBeNull()
    expect(await verifiedGrowPreview(site, proof({ approvedCheckoutUrl: payment }))).toBe(official)
    fixture.otherBody = fixture.body
    expect(await verifiedGrowPreview(site, proof({ approvedCheckoutUrl: payment }))).toBeNull()
    expect(await verifiedGrowPreview(site, proof({ approvedCheckoutUrl: payment + '/else' }))).toBeNull()
  })
})
