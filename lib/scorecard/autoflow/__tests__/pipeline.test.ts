import { describe, expect, it } from 'vitest'
import { runV3Pipeline } from '../pipeline'
import { renderV3Html } from '../html'
import {
  BOOK_URL,
  BOOKING_IFRAME_SRC,
  CONTACT_PHONE_E164,
} from '../constants'

function dfsOk(extra: Record<string, unknown> = {}) {
  return {
    status_code: 20000,
    cost: 0.002,
    tasks: [
      {
        status_code: 20000,
        cost: 0.002,
        result: [
          {
            datetime: '2026-10-08 12:00:00 +00:00',
            items: [],
            items_count: 0,
            keyword: 'plumber',
            ...extra,
          },
        ],
        data: { keyword: 'plumber' },
      },
    ],
  }
}

function mockFetch(): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input)
    if (url.includes('dns.google')) {
      const name = new URL(url).searchParams.get('name') ?? ''
      const type = new URL(url).searchParams.get('type')
      if (type === 'TXT' && !name.startsWith('_dmarc')) {
        return json({ Status: 0, Answer: [{ name, type: 16, TTL: 60, data: 'v=spf1 include:_spf.google.com ~all' }] })
      }
      if (name.startsWith('_dmarc')) {
        return json({ Status: 0, Answer: [{ name, type: 16, TTL: 60, data: 'v=DMARC1; p=none' }] })
      }
      if (type === 'MX') {
        return json({ Status: 0, Answer: [{ name, type: 15, TTL: 60, data: '1 aspmx.l.google.com.' }] })
      }
      return json({ Status: 0, Answer: [] })
    }
    if (url.includes('api.dataforseo.com')) {
      return json(dfsOk())
    }
    if (url.startsWith('http://')) {
      return new Response('', { status: 301, headers: { location: url.replace('http://', 'https://') } })
    }
    const html = `<!doctype html><html><head>
      <title>Harbor HVAC | Dallas</title>
      <meta name="viewport" content="width=device-width">
      <script type="application/ld+json">{"@type":"HVACBusiness","name":"Harbor HVAC"}</script>
      </head><body>
      <header><a href="tel:+12145551212">Call</a></header>
      <h1>Dallas AC repair</h1>
      <form><input name="email"><button>Get a quote</button></form>
      Dallas, TX 75201
      </body></html>`
    return new Response(html, { status: 200, headers: { 'content-type': 'text/html' } })
  }) as typeof fetch
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('runV3Pipeline with mocked network', () => {
  it('captures the lead site, scores measured checks only, and never invents GBP data', async () => {
    const report = await runV3Pipeline({
      leadId: '11111111-1111-4111-8111-111111111111',
      website: 'https://harborhvac.test',
      contactName: 'Pat',
      fetchImpl: mockFetch(),
      costCapUsd: 1,
      now: new Date('2026-10-08T17:00:00.000Z'),
      login: 'user',
      password: 'pass',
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
})
