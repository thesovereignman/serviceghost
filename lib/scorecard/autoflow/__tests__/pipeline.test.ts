import { describe, expect, it } from 'vitest'
import { runV3Pipeline } from '../pipeline'
import { renderV3Html } from '../html'
import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_E164,
} from '../constants'
import { mockFetch, PIPELINE_INPUT } from './mock-network'

describe('runV3Pipeline with mocked network', () => {
  it('captures the lead site, scores measured checks only, and never invents GBP data', async () => {
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })

    expect(report.version).toBe('3.0')
    expect(report.websiteLabel).toContain('harborhvac.test')
    expect(report.result.findings.sslValid.value).toBe(true)
    expect(report.result.findings.tapToCall.value).toBe(true)
    expect(report.result.findings.bookingForm.value).toBe('form_only')
    expect(report.gbp.exists).toBe(false)
    expect(report.ai.some((a) => a.engine === 'perplexity' && !a.checked)).toBe(true)
    expect(report.notCheckedYet.join(' ')).toMatch(/Perplexity/i)
    expect(report.verdict).not.toMatch(/\u2014/)
    expect(report.costUsd).toBeGreaterThanOrEqual(0)
    expect(report.costUsd).toBeLessThanOrEqual(1)

    const html = renderV3Html(report)
    expect(html).toContain(BOOKING_IFRAME_SRC)
    expect(html).toContain(BOOK_URL)
    expect(html).toContain(`tel:${CONTACT_PHONE_E164}`)
    expect(html).not.toMatch(/\u2014/)
    expect(html).not.toMatch(/lorem/i)
    expect(html).toContain('Not checked yet')
  })

  it('does not throw when DataForSEO is all skipped under a tiny cap', async () => {
    const report = await runV3Pipeline({
      leadId: '22222222-2222-4222-8222-222222222222',
      website: 'https://harborhvac.test',
      fetchImpl: mockFetch(),
      costCapUsd: 0.0001,
      now: new Date('2026-10-08T17:00:00.000Z'),
      login: 'user',
      password: 'pass',
    })
    expect(report.result.scores.total).toBeGreaterThanOrEqual(0)
    expect(report.degradations.length).toBeGreaterThan(0)
    expect(report.gbp.exists).toBe(false)
  })

  it('does not call backlinks/summary/live and skips ranked_keywords when organic ranks exist', async () => {
    const urls: string[] = []
    const report = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch({ onDfs: (url) => urls.push(url) }),
    })
    expect(urls.some((u) => u.includes('backlinks/summary'))).toBe(false)
    expect(urls.some((u) => u.includes('ranked_keywords'))).toBe(false)
    expect(report.result.findings.organicRank.value.keywords.length).toBeGreaterThan(0)
    expect(report.costLog.some((e) => e.endpoint.includes('backlinks'))).toBe(false)
  })

  it('reuses checkpointed pulls on a re-run so DataForSEO is not paid twice', async () => {
    const first = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch(),
    })
    expect(first.pulls && Object.keys(first.pulls).length).toBeGreaterThan(0)

    let dfsCalls = 0
    const second = await runV3Pipeline({
      ...PIPELINE_INPUT,
      fetchImpl: mockFetch({ onDfs: () => { dfsCalls += 1 } }),
      pulls: first.pulls,
    })
    expect(dfsCalls).toBe(0)
    expect(second.costUsd).toBe(0)
    expect(JSON.stringify(second.result.scores)).toBe(JSON.stringify(first.result.scores))
    expect(second.verdict).toBe(first.verdict)
    expect(second.ai.map((c) => `${c.engine}:${c.prompt}:${c.mentioned}`)).toEqual(
      first.ai.map((c) => `${c.engine}:${c.prompt}:${c.mentioned}`)
    )
  })
})
