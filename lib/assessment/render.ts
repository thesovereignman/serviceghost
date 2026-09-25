import { fetchPublicResource, normalizePublicWebsite } from './collector'
import type { CheckObservation, RenderedPageEvidence } from './types'

export const RENDER_LIMITS = Object.freeze({ width: 390, height: 844, requests: 40, totalBytes: 4_000_000, resourceBytes: 400_000, timeMs: 15_000 })
export interface RenderResult { observations: CheckObservation[]; limitations: string[]; measurement?: RenderedPageEvidence }
type ResourceFetcher = typeof fetchPublicResource
const PLAYWRIGHT_MODULE = 'playwright'

async function withinDeadline<T>(promise: Promise<T>, deadline: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>
  try {
    return await Promise.race([promise, new Promise<never>((_resolve, reject) => { timer = setTimeout(() => reject(new Error('Mobile rendering reached its time limit.')), Math.max(1, deadline - Date.now())) })])
  } finally { clearTimeout(timer!) }
}

/**
 * Chromium never receives a route.continue() path. Public resources are fetched
 * by the pinned-IP transport and fulfilled into an isolated, nonpersistent
 * context. A dead proxy is an additional fail-closed boundary for browser traffic
 * outside Playwright routing (for example speculative connections).
 */
export async function collectRenderedEvidence(websiteUrl: string, options: {
  fetchResource?: ResourceFetcher; executablePath?: string
} = {}): Promise<RenderResult> {
  const url = normalizePublicWebsite(websiteUrl).href
  const deadline = Date.now() + RENDER_LIMITS.timeMs
  const fetchResource = options.fetchResource ?? fetchPublicResource
  const result: RenderResult = { observations: [], limitations: [] }
  let browser: import('playwright').Browser | undefined
  try {
    // Playwright is a dev/test dependency only (founder decision D6: no runtime
    // browser on Vercel). The import is left unbundled; where the package is
    // absent this records a rendering limitation instead of failing collection.
    const { chromium } = (await import(/* webpackIgnore: true */ PLAYWRIGHT_MODULE)) as typeof import('playwright')
    browser = await chromium.launch({
      headless: true,
      chromiumSandbox: true,
      ...(options.executablePath || process.env.SG_ASSESSMENT_CHROMIUM_PATH ? { executablePath: options.executablePath || process.env.SG_ASSESSMENT_CHROMIUM_PATH } : {}),
      timeout: Math.min(5_000, RENDER_LIMITS.timeMs),
      args: [
        '--disable-background-networking', '--disable-component-update', '--disable-default-apps',
        '--disable-extensions', '--disable-sync', '--no-first-run', '--disable-quic',
        '--disable-domain-reliability', '--force-webrtc-ip-handling-policy=disable_non_proxied_udp',
        '--proxy-bypass-list=<-loopback>',
        '--js-flags=--max-old-space-size=128',
      ],
    })
    const context = await browser.newContext({
      viewport: { width: RENDER_LIMITS.width, height: RENDER_LIMITS.height },
      isMobile: true, hasTouch: true, deviceScaleFactor: 1,
      serviceWorkers: 'block', acceptDownloads: false,
      proxy: { server: 'http://127.0.0.1:9' },
      permissions: [],
    })
    await context.addInitScript(() => {
      // No camera/microphone/peer-to-peer or application-created websocket path.
      Object.defineProperty(window, 'RTCPeerConnection', { value: undefined, configurable: false })
      Object.defineProperty(window, 'webkitRTCPeerConnection', { value: undefined, configurable: false })
    })
    let incomplete = false
    await context.routeWebSocket('**/*', (socket) => { incomplete = true; return socket.close() })
    const page = await context.newPage()
    context.on('page', (otherPage) => { if (otherPage !== page) void otherPage.close() })
    let requests = 0
    let availableBytes = RENDER_LIMITS.totalBytes
    const critical = new Set(['document', 'stylesheet', 'script', 'font', 'xhr', 'fetch'])
    await context.route('**/*', async (route) => {
      const request = route.request()
      const resourceType = request.resourceType()
      let reserved = 0
      try {
        const target = normalizePublicWebsite(request.url())
        // Only the initial main document can navigate. No iframe, popup, meta
        // refresh, form submission or script-driven navigation is followed.
        if (request.method() !== 'GET' ||
          (request.isNavigationRequest() && (request.frame() !== page.mainFrame() || target.href !== url)) ||
          !['document', 'stylesheet', 'script', 'image', 'font', 'xhr', 'fetch', 'other'].includes(resourceType) ||
          ++requests > RENDER_LIMITS.requests || Date.now() >= deadline || availableBytes <= 0) {
          if (critical.has(resourceType)) incomplete = true
          await route.abort('blockedbyclient')
          return
        }
        reserved = Math.min(RENDER_LIMITS.resourceBytes, availableBytes)
        availableBytes -= reserved
        const resource = await fetchResource(target.href, { deadline, maxBytes: reserved })
        const body = resource.bodyBytes ?? Buffer.from(resource.body)
        availableBytes += Math.max(0, reserved - body.length)
        reserved = 0
        if (body.length > RENDER_LIMITS.resourceBytes || resource.status !== 200) {
          if (critical.has(resourceType)) incomplete = true
          await route.abort('failed')
          return
        }
        if (resource.url !== target.href) {
          // Preserve the final URL as the base for relative CSS imports and
          // other subresources. The next browser request is intercepted again.
          await route.fulfill({ status: 302, headers: { location: normalizePublicWebsite(resource.url).href }, body: '' })
          return
        }
        // Preserve only representation/security policy headers. Never relay
        // Set-Cookie, redirects, authentication or hop-by-hop headers.
        const headers: Record<string, string> = {}
        for (const name of ['content-type', 'content-security-policy', 'x-content-type-options', 'access-control-allow-origin']) {
          if (resource.headers[name]) headers[name] = resource.headers[name]
        }
        await route.fulfill({ status: 200, headers, body })
      } catch {
        // Failed responses retain their byte reservation: their full allowance
        // may already have been read by the transport before rejection.
        if (critical.has(resourceType)) incomplete = true
        await route.abort('failed').catch(() => undefined)
      }
    })
    const remaining = () => Math.max(1, deadline - Date.now())
    await page.goto(url, { waitUntil: 'load', timeout: remaining() })
    await withinDeadline(page.evaluate(() => document.fonts.ready.then(() => true)), deadline)
    if (incomplete) throw new Error('Some resources required for a reliable mobile rendering were unavailable or blocked.')
    const measurement = await withinDeadline(page.evaluate(({ width, height }) => {
      let firstScreenAction: string | null = null
      for (const link of Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href]'))) {
        const href = link.getAttribute('href') ?? ''
        const label = (link.innerText || link.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()
        if (!/^(?:tel:|mailto:)/i.test(href) && !/\b(?:contact|book|booking|quote|estimate|schedule|appointment|enquiry|inquiry|request)\b/i.test(`${href.replace(/[-_/]/g, ' ')} ${label}`)) continue
        const style = getComputedStyle(link)
        const rect = link.getBoundingClientRect()
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0 || rect.width < 24 || rect.height < 24 || rect.left < 0 || rect.right > width || rect.top < 0 || rect.bottom > height) continue
        const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
        if (!hit || (hit !== link && !link.contains(hit))) continue
        firstScreenAction = (label || 'Contact link').slice(0, 160)
        break
      }
      return {
        viewportWidth: width, viewportHeight: height,
        scrollWidth: Math.max(document.documentElement.scrollWidth, document.body?.scrollWidth ?? 0),
        bodyFontSize: parseFloat(getComputedStyle(document.body).fontSize),
        visibleTextLength: (document.body?.innerText ?? '').replace(/\s+/g, ' ').trim().length,
        firstScreenAction,
      }
    }, { width: RENDER_LIMITS.width, height: RENDER_LIMITS.height }), deadline)
    if (Date.now() >= deadline || incomplete || measurement.visibleTextLength < 20 || !Number.isFinite(measurement.bodyFontSize)) throw new Error('The mobile page did not provide a complete usable rendering.')
    result.measurement = { ...measurement, completedAt: new Date().toISOString() }
    const layoutPass = measurement.scrollWidth <= RENDER_LIMITS.width + 1 && measurement.bodyFontSize >= 12
    result.observations = [
      {
        id: 'render-mobile-layout', checkId: 'mobile_layout', result: layoutPass ? 'pass' : 'fail', sourceUrl: url, basis: 'rendered',
        snippet: `At a ${RENDER_LIMITS.width} × ${RENDER_LIMITS.height} mobile viewport, the page width was ${measurement.scrollWidth}px and the body font was ${measurement.bodyFontSize}px.`,
        limitations: ['A single browser/viewport was checked. This tests overflow and base text size, not every accessibility or usability requirement.'],
      },
      {
        id: 'render-first-screen', checkId: 'first_screen_action', result: measurement.firstScreenAction ? 'pass' : 'fail', sourceUrl: url, basis: 'rendered',
        snippet: measurement.firstScreenAction ? `The contact action “${measurement.firstScreenAction}” was unobstructed in the first mobile screen.` : `No recognized contact link with an unobstructed 24px target was found in the first ${RENDER_LIMITS.width} × ${RENDER_LIMITS.height} mobile screen.`,
        limitations: ['No link was clicked or form submitted. A later screen or custom interactive control may offer another contact path.'],
      },
    ]
    return result
  } catch (error) {
    result.limitations.push(error instanceof Error ? error.message.split('\n')[0].slice(0, 250) : 'Mobile rendering was unavailable.')
    return result
  } finally { await browser?.close().catch(() => undefined) }
}

/** One free PSI request to a fixed Google endpoint; no API key enters evidence. */
export async function collectMobilePerformance(websiteUrl: string, options: {
  apiKey?: string; fetchResource?: ResourceFetcher
} = {}): Promise<{ observations: CheckObservation[]; limitations: string[] }> {
  const apiKey = options.apiKey ?? process.env.PAGESPEED_API_KEY
  if (!apiKey) return { observations: [], limitations: ['Mobile performance measurement is unavailable because its API key is not configured.'] }
  const website = normalizePublicWebsite(websiteUrl)
  const endpoint = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed')
  endpoint.search = new URLSearchParams({
    url: website.href, strategy: 'mobile', category: 'performance', key: apiKey,
    fields: 'lighthouseResult(categories(performance(score)),finalUrl,fetchTime)',
  }).toString()
  try {
    const response = await (options.fetchResource ?? fetchPublicResource)(endpoint.href, { sameOrigin: endpoint.origin, deadline: Date.now() + 20_000, requestTimeoutMs: 20_000, maxBytes: 100_000 })
    if (response.status !== 200) throw new Error('Measurement unavailable')
    const data = JSON.parse(response.body) as { lighthouseResult?: { categories?: { performance?: { score?: number } }; finalUrl?: string; fetchTime?: string } }
    const lighthouse = data.lighthouseResult
    const value = lighthouse?.categories?.performance?.score
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1 || !lighthouse?.finalUrl || normalizePublicWebsite(lighthouse.finalUrl).origin !== website.origin) throw new Error('Measurement could not be matched to the website')
    const score = Math.round(value * 100)
    return { observations: [{
      id: 'pagespeed-mobile', checkId: 'mobile_performance', result: score >= 50 ? 'pass' : 'fail', sourceUrl: website.href,
      snippet: `Google PageSpeed returned a mobile laboratory performance score of ${score}/100.`,
      value: score, basis: 'pagespeed', limitations: ['A single laboratory run does not measure real customer conversion, revenue or every device.'],
    }], limitations: [] }
  } catch {
    return { observations: [], limitations: ['The mobile performance request did not return a usable, website-matched measurement.'] }
  }
}
