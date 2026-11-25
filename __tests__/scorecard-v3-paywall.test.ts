import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '@/app/(marketing)/scorecard/[prospectId]/v3/route'
import { GET as GET_TEASER } from '@/app/(marketing)/scorecard/[prospectId]/teaser/route'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderV3Html } from '@/lib/scorecard/autoflow/html'
import { renderTeaserHtml } from '@/lib/scorecard/autoflow/teaser'
import { injectGoogleTagManager } from '@/lib/analytics/gtm'
import { stripLegacyReportAnalytics } from '@/lib/scorecard/autoflow/report-security'
import { applyScorecardCanonical, scorecardCanonicalUrlForProspectId } from '@/lib/scorecard-slugs'

const mocks = vi.hoisted(() => ({ select: vi.fn(), limit: vi.fn() }))
vi.mock('@/db', () => ({
  db: { select: mocks.select.mockImplementation(() => ({
    from: () => ({ where: () => ({ limit: mocks.limit }) }),
  })) },
}))

const ID = 'a0c399f0-18ad-4979-a6f7-e0db895e9470'
const PAID_MARKERS = ['PAID_STORED_HTML', 'PAID_FINDING_4', 'PAID_FINDING_5',
  'PAID_AI_PROMPT', 'PAID_AI_ANSWER', 'PAID_AI_COMPETITOR', 'PAID_MAP_KEYWORD',
  'PAID_MAP_LEADER', 'PAID_COMPETITOR', 'PAID_DIRECTORY', 'PAID_DIRECTORY_NOTE',
  'PAID_PLAN_TITLE', 'PAID_PLAN_BODY', 'PAID_APPENDIX', 'PAID_DEGRADATION',
  'PAID_SITE_TITLE', 'PAID_SITE_H1']

function sensitiveReport() {
  const report = fixtureV3Report(ID)
  report.findings = Array.from({ length: 5 }, (_, i) => ({
    title: i < 3 ? `FREE_FINDING_${i + 1}` : `PAID_FINDING_${i + 1}`,
    fact: `Fact ${i + 1}`, why: `Why ${i + 1}`, receipt: `Receipt ${i + 1}`,
  }))
  report.ai = [{ engine: 'chatgpt', kind: 'buyer', checked: true, answered: true,
    mentioned: false, prompt: 'PAID_AI_PROMPT', text: 'PAID_AI_ANSWER',
    namedInstead: ['PAID_AI_COMPETITOR'], fetchedAt: report.capturedAt }]
  report.mapsGrid.keywords = [{ keyword: 'PAID_MAP_KEYWORD', leader: 'PAID_MAP_LEADER',
    leaderPoints: 25, points: 25, foundPoints: 0, grid: [] }]
  report.competitors = [{ name: 'PAID_COMPETITOR', rating: 4.5, reviewCount: 20, photos: 3 }]
  report.directories = [{ name: 'PAID_DIRECTORY', key: 'private', major: true,
    status: 'found', note: 'PAID_DIRECTORY_NOTE' }]
  report.plan = [{ title: 'PAID_PLAN_TITLE', body: 'PAID_PLAN_BODY' }]
  report.notCheckedYet = ['PAID_APPENDIX']
  report.degradations = [{ item: 'PAID_DEGRADATION', reason: 'Details' }]
  if (report.site) {
    report.site.htmlAvailable = true
    report.site.title = 'PAID_SITE_TITLE'
    report.site.h1 = 'PAID_SITE_H1'
  }
  return report
}

function readyRow() {
  const payload = sensitiveReport()
  const html = renderV3Html(payload).replace('</body>', '<div>PAID_STORED_HTML</div></body>')
  return { html, payload, status: 'ready', unlockedAt: null as Date | null }
}

async function get(id = ID, query = '') {
  return GET(new Request(`https://serviceghost.ai/scorecard/${id}/v3${query}`), {
    params: Promise.resolve({ prospectId: id }),
  })
}

function assertNoPaidContent(html: string) {
  for (const marker of PAID_MARKERS) expect(html.includes(marker), `leaked ${marker}`).toBe(false)
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.limit.mockResolvedValue([readyRow()])
})

afterEach(() => vi.unstubAllEnvs())

describe('V3 route paid-content boundary', () => {
  it('returns only the free preview, with a visible checkout link and scroll sentinel', async () => {
    const response = await get()
    const html = await response.text()
    expect(response.status).toBe(200)
    assertNoPaidContent(html)
    for (let n = 1; n <= 3; n++) {
      expect(html).toContain(`FREE_FINDING_${n}`)
      expect(html).toContain(`Fact ${n}`)
      expect(html).toContain(`Why ${n}`)
      expect(html).toContain(`Receipt ${n}`)
    }
    expect(html).toContain(`href="/api/scorecard/unlock?id=${ID}"`)
    expect(html).toContain('Unlock the full report: $97</a>')
    expect(html).toContain('id="leak3-sentinel"')
    expect(html).not.toContain('id="ai"')
    expect(response.headers.get('cache-control')).toContain('no-store')
  })

  it('does not unlock content or claim payment succeeded from a URL flag', async () => {
    const response = await get(ID, '?unlocked=true')
    const html = await response.text()
    assertNoPaidContent(html)
    expect(html).not.toContain('Report unlocked!')
    expect(html).not.toContain('unlock_success_viewed')
  })

  it('keeps a valid preview when an unmeasured category has a null score', async () => {
    const row = readyRow()
    row.payload.businessName = 'Business with an unmeasured category'
    const category = row.payload.result.scores.details.reviews
    category.score = null
    category.measuredMax = 0
    category.checks = category.checks.map(check => ({ ...check, status: 'n/a', points: 0 }))
    const categories = Object.values(row.payload.result.scores.details)
    const earned = categories.reduce((sum, item) => sum + (item.score ?? 0), 0)
    const measuredMax = categories.reduce((sum, item) => sum + item.measuredMax, 0)
    row.payload.result.scores.total = Math.round(earned / measuredMax * 100)
    mocks.limit.mockResolvedValue([row])

    const response = await get()
    const html = await response.text()
    expect(response.status).toBe(200)
    expect(html).toContain(row.payload.businessName)
    expect(html).toContain(`${earned} of ${measuredMax} pts measured`)
    expect(html).toContain('FREE_FINDING_1')
    expect(html).toContain('FREE_FINDING_3')
    expect(html).not.toContain('The preview is currently unavailable.')
    assertNoPaidContent(html)
  })

  it('keeps the checkout section free of the former locked-section blur overlay', async () => {
    const html = await (await get()).text()
    expect(html).toContain('<section class="card preview-checkout" id="unlock">')
    expect(html).toContain(`href="/api/scorecard/unlock?id=${ID}"`)
    // Includes CSS embedded in the injected React script, not just style tags.
    expect(html).not.toContain('.scorecard-locked section')
  })

  it('preserves the complete stored HTML only for an unlocked report', async () => {
    mocks.limit.mockResolvedValue([{ ...readyRow(), unlockedAt: new Date() }])
    const response = await get(ID, '?unlocked=true')
    const html = await response.text()
    for (const marker of PAID_MARKERS) expect(html).toContain(marker)
    expect(html).toContain('Report unlocked!')
    expect(html).not.toContain('phc_old')
    expect(response.headers.get('cache-control')).toContain('no-store')
    expect(response.headers.get('content-security-policy')).toContain("connect-src 'self'")
  })

  it('replaces a historical PostHog bootstrap with the current tracked one (approved Nov 4, 2026)', async () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_public_test')
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_HOST', 'https://us.i.posthog.com')
    const legacyScript = `<script>
!function(t,e){window.posthog=e;e.init=function(){}}(document,window.posthog||[]);
posthog.init('phc_old',{api_host:'https://us.i.posthog.com'})
</script>`
    const row = readyRow()
    mocks.limit.mockResolvedValue([{
      ...row,
      html: row.html.replace('</head>', `${legacyScript}</head>`),
      unlockedAt: new Date(),
    }])
    const response = await get()
    const html = await response.text()
    expect(html).toContain('PAID_STORED_HTML')
    expect(html).not.toContain('phc_old')
    expect(html).toContain('data-sg-scorecard-analytics')
    expect(html).toContain('phc_public_test')
    expect(html).toContain('"page_type":"full"')
    expect(html).toContain("var tabs=document.querySelectorAll('.tab')")
    const policy = response.headers.get('content-security-policy') ?? ''
    expect(policy).toContain("script-src 'self' 'unsafe-inline' https://unpkg.com https://us.i.posthog.com https://us-assets.i.posthog.com")
    expect(policy).toContain("connect-src 'self' https://us.i.posthog.com https://us-assets.i.posthog.com")
    expect(policy.match(/https:\/\/[^\s;]+/g)?.every((o) =>
      o === 'https://unpkg.com'
      || /posthog\.com$/.test(o)
      || /googletagmanager\.com$/.test(o)
      || /google-analytics\.com$/.test(o)
      || /analytics\.google\.com$/.test(o)
    )).toBe(true)
    expect(policy).toContain('https://www.googletagmanager.com')
    expect(policy).toContain('https://www.google-analytics.com')
  })

  it('injects PostHog with the GPC, webdriver, headless and internal guards on static v3 pages', async () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_public_test')
    const id = '12bfea1c-86a5-4297-8490-121f13545816'
    const response = await get(id)
    expect(response.status).toBe(200)
    const html = await response.text()
    const head = html.slice(0, html.search(/<\/head\s*>/i))
    expect(head).toContain('data-sg-scorecard-analytics')
    expect(head).toContain('GTM-KFQ9MKGD')
    expect(head).toContain('gtm.start')
    const bodyAt = html.search(/<body\b/i)
    expect(html.slice(bodyAt, bodyAt + 400)).toContain('https://www.googletagmanager.com/ns.html?id=GTM-KFQ9MKGD')
    expect(html).toContain('"scorecard_id":"12bfea1c-86a5-4297-8490-121f13545816"')
    expect(html).toContain('"prospect":"afirma"')
    expect(html).toContain('"page_type":"teaser"')
    expect(html).toContain('n.globalPrivacyControl===true')
    expect(html).toContain('n.webdriver===true')
    expect(html).toContain('HeadlessChrome')
    expect(html).toContain("localStorage.setItem(LS,'1')")
    expect(html).toContain('maskAllInputs:true')
    for (const name of ['scorecard_fix_my_leaks_click', 'scorecard_unlock_click', 'scorecard_phone_click',
      'scorecard_locked_section_click', 'scorecard_recap_video_view', "'scorecard_scroll_'"]) {
      expect(html).toContain(name)
    }
    const script = /<script data-sg-scorecard-analytics>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? ''
    expect(() => new Function(script)).not.toThrow()
    expect(response.headers.get('content-security-policy')).toContain('https://us.i.posthog.com')
  })

  it('serves static v3 pages without analytics when no PostHog key is configured', async () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', '')
    const response = await get('12bfea1c-86a5-4297-8490-121f13545816')
    const html = await response.text()
    expect(html).not.toContain('data-sg-scorecard-analytics')
    expect(html).toContain('GTM-KFQ9MKGD')
  })

  it('applies the report CSP, including GTM and excluding PostHog, to raw teaser responses', async () => {
    const response = await GET_TEASER(
      new Request(`https://serviceghost.ai/scorecard/${ID}/teaser`),
      { params: Promise.resolve({ prospectId: ID }) },
    )
    expect(response.status).toBe(200)
    const policy = response.headers.get('content-security-policy')
    expect(policy).toContain("script-src 'self' 'unsafe-inline' https://unpkg.com")
    expect(policy).toContain('https://www.googletagmanager.com')
    expect(policy).toContain('https://www.google-analytics.com')
    expect(policy).toContain("connect-src 'self'")
    expect(policy).not.toContain('posthog.com')
  })

  it.each([null, {}, { businessName: 'PARTIAL_UNTRUSTED_PAYLOAD', findings: 'bad' }])(
    'fails closed with an available checkout when the locked payload is invalid: %j', async payload => {
      mocks.limit.mockResolvedValue([{ ...readyRow(), payload }])
      const response = await get()
      const html = await response.text()
      expect(response.status).toBe(200)
      assertNoPaidContent(html)
      expect(html).not.toContain('PARTIAL_UNTRUSTED_PAYLOAD')
      expect(html).toContain(`href="/api/scorecard/unlock?id=${ID}"`)
      expect(response.headers.get('cache-control')).toContain('no-store')
    },
  )

  it('can show an unpaid preview without using the stored full HTML', async () => {
    mocks.limit.mockResolvedValue([{ ...readyRow(), html: null }])
    const response = await get()
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('FREE_FINDING_1')
  })

  it.each([{ rows: [] }, { rows: [{ ...readyRow(), status: 'running' }] }])('does not serve unavailable reports', async ({ rows }) => {
    mocks.limit.mockResolvedValue(rows)
    const response = await get()
    expect(response.status).toBe(404)
    expect(await response.text()).toBe('')
    expect(response.headers.get('cache-control')).toContain('no-store')
  })

  it.each([
    ['51d29370-2667-4876-b062-d6fce081b48f', 'advanced-prop-tech-teaser'],
    ['3a6bc142-42f8-410e-836e-1f6306191df7', 'advanced-prop-tech-full'],
    ['4116f401-2738-4d10-85c0-6bd50363568e', 'clean-as-new-teaser'],
    ['48b57233-e408-47cb-bb45-4c3595d9fee5', 'clean-as-new-full'],
    ['e334a160-ca64-46e5-a369-7d1c90f9c533', 'bayline-mobile-notary-teaser'],
    ['b06f2649-755d-4e07-b76c-56dc09d0e69a', 'bayline-mobile-notary-full'],
  ])('preserves the static bearer-key mapping for %s', async (id, file) => {
    const response = await get(id)
    expect(response.status).toBe(200)
    let expected = await readFile(join(process.cwd(), `content/scorecard-v3/${file}.html`), 'utf8')
    const canonical = scorecardCanonicalUrlForProspectId(id)
    if (canonical) expected = applyScorecardCanonical(expected, canonical)
    expect(await response.text()).toBe(injectGoogleTagManager(stripLegacyReportAnalytics(expected)))
    expect(mocks.select).not.toHaveBeenCalled()
  })
})

describe('V3 renderer', () => {
  it.each(['missing', 'failed', 'legacy'] as const)(
    'does not claim missing website capabilities from a %s inspection', mode => {
      const payload = sensitiveReport()
      if (mode === 'missing') {
        payload.site = null
      } else if (payload.site) {
        payload.site.htmlAvailable = false
        payload.site.hasTelLink = false
        payload.site.hasForm = false
        payload.site.telInHeader = false
        payload.site.viewportOk = false
        payload.site.chatVendors = []
        if (mode === 'legacy') Reflect.deleteProperty(payload.site, 'htmlAvailable')
      }
      const html = renderV3Html(payload)
      expect(html).toContain('Phone links: Not checked yet')
      expect(html).toContain('Quote form: Not checked yet')
      expect(html).toContain('Tap-to-call in header/nav: Not checked yet')
      expect(html).toContain('Viewport meta: Not checked yet')
      expect(html).toContain('Chat: Not checked yet')
      expect(html).not.toContain('No tel: link on the page we fetched.')
      expect(html).not.toContain('No quote form on the homepage we fetched.')
      expect(html).not.toContain('Chat: none detected')
      expect(html).not.toContain('PAID_SITE_TITLE')
      expect(html).not.toContain('PAID_SITE_H1')
    },
  )

  it('preserves inspected website capability results when HTML is available', () => {
    const payload = sensitiveReport()
    if (!payload.site) throw new Error('Fixture must contain a site inspection')
    payload.site.hasTelLink = false
    payload.site.hasForm = false
    payload.site.telInHeader = false
    payload.site.viewportOk = true
    payload.site.chatVendors = []
    const html = renderV3Html(payload)
    expect(html).toContain('PAID_SITE_TITLE')
    expect(html).toContain('PAID_SITE_H1')
    expect(html).toContain('No tel: link on the page we fetched.')
    expect(html).toContain('No quote form on the homepage we fetched.')
    expect(html).toContain('Tap-to-call in header/nav: no')
    expect(html).toContain('Viewport meta: fits a phone width')
    expect(html).toContain('Chat: none detected')
  })

  it('does not load analytics in new full or preview report HTML', () => {
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_public_test')
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_HOST', 'https://analytics.local.test')
    const preview = renderV3Html(sensitiveReport(), { locked: true })
    const full = renderV3Html(sensitiveReport())
    for (const html of [preview, full]) {
      expect(html).not.toContain('posthog.init')
      expect(html).not.toContain('analytics.local.test')
      expect(html).not.toContain('phc_public_test')
    }
    assertNoPaidContent(preview)
  })

  it('normalizes a malicious stored teaser color before interpolating CSS', () => {
    const payload = sensitiveReport()
    payload.brandColor = '#fff}</style><script src="https://us.i.posthog.com/static/array.js"></script><style>{'
    const teaser = renderTeaserHtml(payload)
    expect(teaser).toContain('--brand:#1F6A96;')
    expect(teaser).not.toContain('us.i.posthog.com')
  })

  it('honors locked while keeping the runner default as a full report', () => {
    const payload = sensitiveReport()
    const preview = renderV3Html(payload, { locked: true })
    assertNoPaidContent(preview)
    expect(preview).toContain('FREE_FINDING_1')
    expect(preview).toContain('id="leak3-sentinel"')
    expect(renderV3Html(payload)).toContain('PAID_AI_ANSWER')
    expect(renderV3Html(payload, { locked: false })).toContain('PAID_PLAN_BODY')
  })
})
