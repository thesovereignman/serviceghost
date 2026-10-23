import { vi } from 'vitest'

// Provider fetch injection never replaces the production website transport.
// Mock that module explicitly here so pipeline fixtures stay entirely offline.
vi.mock('@/lib/security/public-network', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/security/public-network')>()
  return {
    ...actual,
    fetchPublicWebsite: async (url: string) => {
      const finalUrl = url.replace(/^http:/, 'https:')
      const response = await mockFetch()(finalUrl)
      return { url: finalUrl, status: response.status, headers: response.headers, body: await response.text() }
    },
  }
})

vi.mock('../../fetchers/dns', () => ({
  checkEmailAuth: async () => ({ spf: false, dkim: false, dmarc: false }),
}))

export function dfsOk(extra: Record<string, unknown> = {}) {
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

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

export function mockFetch(opts?: { onDfs?: (url: string, body: string) => void }): typeof fetch {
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
      opts?.onDfs?.(url, typeof init?.body === 'string' ? init.body : '')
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

export const PIPELINE_INPUT = {
  leadId: '11111111-1111-4111-8111-111111111111',
  website: 'https://harborhvac.test',
  contactName: 'Pat',
  costCapUsd: 1,
  now: new Date('2026-10-08T17:00:00.000Z'),
  login: 'user',
  password: 'pass',
} as const

export function withoutSpend(html: string): string {
  return html.replace(/DataForSEO spend this run: \$[0-9.]+/, 'DataForSEO spend this run: $COST')
}
