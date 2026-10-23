/**
 * PageSpeed Insights client.
 *
 * Calls the public PSI v5 API for both mobile and desktop strategies in
 * parallel, plus a tiny HEAD request to check whether the URL responds
 * over HTTPS with a valid cert.
 *
 * Built to be defensive: an 8s timeout per request, returns nulls (not
 * throws) on any failure — the webhook caller treats nulls as "no signal"
 * and qualify() handles that gracefully.
 */

import { fetchPublicWebsite, isCertificateError } from '@/lib/security/public-network'

const PSI_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed'

export interface PagespeedResult {
  mobile: number | null
  desktop: number | null
  sslValid: boolean | null
}

interface PsiRunResult {
  lighthouseResult?: {
    categories?: {
      performance?: {
        score?: number | null
      }
    }
  }
}

async function runPsi(
  url: string,
  strategy: 'mobile' | 'desktop',
  apiKey: string,
  signal: AbortSignal
): Promise<number | null> {
  const params = new URLSearchParams({
    url,
    strategy,
    category: 'performance',
    key: apiKey,
  })

  const res = await fetch(`${PSI_ENDPOINT}?${params}`, { signal })
  if (!res.ok) return null

  const data = (await res.json()) as PsiRunResult
  const score = data.lighthouseResult?.categories?.performance?.score
  // PSI returns a 0–1 fraction; we store it as 0–100 like Lighthouse UI.
  return typeof score === 'number' ? Math.round(score * 100) : null
}

async function checkSsl(url: string, signal: AbortSignal): Promise<boolean | null> {
  try {
    const trimmed = url.trim()
    const httpsUrl = /^https?:\/\//i.test(trimmed)
      ? trimmed.replace(/^http:\/\//i, 'https://')
      : /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed.replace(/^\/\//, '')}`
    const res = await fetchPublicWebsite(httpsUrl, { method: 'HEAD', signal, timeoutMs: 8000 })
    // An HTTP downgrade does not establish a valid HTTPS endpoint. HTTP status
    // does not indicate certificate validity: even a 404 can have valid TLS.
    return res.url.startsWith('https://') ? true : null
  } catch (error) {
    return isCertificateError(error) ? false : null
  }
}

/**
 * Run a full PageSpeed + SSL pass on a website URL. Returns nulls on
 * any sub-failure rather than throwing — qualify() interprets nulls
 * conservatively (no score boost from missing data).
 */
export async function getPagespeedScore(websiteUrl: string): Promise<PagespeedResult> {
  if (!websiteUrl || !process.env.PAGESPEED_API_KEY) {
    return { mobile: null, desktop: null, sslValid: null }
  }

  const apiKey = process.env.PAGESPEED_API_KEY
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8000)

  try {
    const [mobile, desktop, sslValid] = await Promise.all([
      runPsi(websiteUrl, 'mobile', apiKey, controller.signal).catch(() => null),
      runPsi(websiteUrl, 'desktop', apiKey, controller.signal).catch(() => null),
      checkSsl(websiteUrl, controller.signal).catch(() => null),
    ])

    return { mobile, desktop, sslValid }
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Concurrency-limited parallel runner. Used by the webhook to score
 * up to ~50 prospects at once without overwhelming the PSI API
 * (which rate-limits at ~25k queries/day, ~400 qpm).
 */
export async function scoreManyWithLimit<T>(
  items: T[],
  fn: (item: T) => Promise<PagespeedResult>,
  concurrency = 3
): Promise<PagespeedResult[]> {
  const results: PagespeedResult[] = new Array(items.length)
  let cursor = 0

  async function worker() {
    while (true) {
      const idx = cursor++
      if (idx >= items.length) return
      try {
        results[idx] = await fn(items[idx])
      } catch {
        results[idx] = { mobile: null, desktop: null, sslValid: null }
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, worker)
  await Promise.all(workers)
  return results
}
