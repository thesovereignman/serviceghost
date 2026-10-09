/**
 * Scorecard 3.0 live pipeline. Pulls what it can under the cost cap, marks the rest
 * "Not checked yet", and never invents ranks, reviews, or quotes.
 */

import { checkEmailAuth } from '../fetchers/dns'
import { parseAIOverviewFromSERP, parseChatGPTResponse } from '../parsers/dataforseo-ai'
import { parseGBPResponse } from '../parsers/dataforseo-gbp'
import {
  extractTop3Competitors,
  findBusinessInMaps,
  parseMapsResponse,
  type ParsedMapsResult,
} from '../parsers/dataforseo-maps'
import { parseReviewsResponse } from '../parsers/dataforseo-reviews'
import { scoreUltimate } from '../scoring'
import type { AIVisibilityResult, CompetitorData, ScorecardFindings } from '../types'
import { DataForSeoClient } from './client'
import { DIRECTORY_ROWS, SCORECARD_V3_VERSION } from './constants'
import { buildFindings, buildPlan, buildVerdict, buildWorking, ptStamp } from './copy'
import type { DfsCacheStore } from './dfs-cache'
import { zoomFromSpacingMiles } from './dfs-pricing'
import { isPerplexityEnabled, isScorecardSeoDataEnabled, resolveScorecardTier } from './enabled'
import { emptyFindings, finding, rescoreDetails, setCheckNa } from './findings'
import { inspectSite } from './inspect-site'
import { locationName, pickKeywords } from './keywords'
import type { PullCache } from './pulls'
import {
  LEGACY_PLAN,
  UNSCORED_NOTE,
  planForTier,
  type ScorecardTrigger,
  type SeoTierPlan,
} from './tiers'
import type {
  AiCard,
  DirectoryRow,
  MapsGridKeyword,
  SeoCompetitorStat,
  SeoExtras,
  SeoUnscoredCheck,
  SiteInspection,
  V3Degradation,
  V3ReportPayload,
} from './types'

export interface PipelineInput {
  leadId: string
  website: string
  contactName?: string | null
  fetchImpl?: typeof fetch
  costCapUsd?: number
  now?: Date
  /** Test-only. Production reads DATAFORSEO_LOGIN / DATAFORSEO_PASSWORD. */
  login?: string
  password?: string
  pulls?: PullCache
  onPullsUpdate?: (pulls: PullCache) => void | Promise<void>
  sleep?: (ms: number) => Promise<void>
  reviewsMaxWaitMs?: number
  /** Phase 2a. Production reads SCORECARD_SEO_DATA_ENABLED. */
  seoDataEnabled?: boolean
  trigger?: ScorecardTrigger
  dfsCache?: DfsCacheStore
  queuedMaxWaitMs?: number
}

export async function runV3Pipeline(input: PipelineInput): Promise<V3ReportPayload> {
  const now = (input.now ?? new Date()).toISOString()
  const fetchImpl = input.fetchImpl ?? fetch
  const seoOn = input.seoDataEnabled ?? isScorecardSeoDataEnabled()
  const tier = seoOn ? resolveScorecardTier(input.trigger ?? 'inbound') : null
  const plan: SeoTierPlan = seoOn && tier ? planForTier(tier) : LEGACY_PLAN
  const queuedWait = input.queuedMaxWaitMs ?? input.reviewsMaxWaitMs ?? 90_000
  const client = new DataForSeoClient({
    fetch: fetchImpl,
    costCapUsd: input.costCapUsd,
    login: input.login,
    password: input.password,
    pulls: input.pulls,
    onPullsUpdate: input.onPullsUpdate,
    sleep: input.sleep,
    dfsCache: seoOn ? input.dfsCache : undefined,
  })
  const degradations: V3Degradation[] = [
    {
      item: 'Homepage and Maps screenshots',
      reason: 'No headed browser on the server. Cover and job-capture shots are rendered from stored HTML and rank data.',
    },
    {
      item: 'After-hours call test and website reply-speed test',
      reason: 'Operator-only. Never run from a form submit or a Vercel preview.',
    },
    {
      item: 'Bing Maps',
      reason: 'The live 3.0 build used Treg. Treg is out of scope here, so Bing Maps is Not checked yet.',
    },
  ]

  const websiteUrl = input.website.startsWith('http') ? input.website : `https://${input.website}`
  const websiteLabel = websiteUrl.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')

  const [siteResult, emailResult] = await Promise.allSettled([
    inspectSite(websiteUrl, fetchImpl),
    checkEmailAuth(websiteLabel),
  ])
  const site: SiteInspection | null = siteResult.status === 'fulfilled' ? siteResult.value : null
  if (siteResult.status === 'rejected') {
    degradations.push({
      item: 'Homepage fetch',
      reason: siteResult.reason instanceof Error ? siteResult.reason.message : 'Homepage fetch failed',
    })
  }
  let emailAuth = { spf: false, dkim: false, dmarc: false }
  if (emailResult.status === 'fulfilled') {
    emailAuth = emailResult.value
  } else {
    degradations.push({ item: 'Email auth DNS', reason: 'DNS lookup failed' })
  }

  const businessName =
    site?.businessNameGuess ||
    site?.h1 ||
    site?.title?.split(/[|\-–]/)[0]?.trim() ||
    input.contactName ||
    websiteLabel

  const findings = emptyFindings(now)
  applySiteFindings(findings, site, emailAuth, now, websiteUrl)

  const gbp = await lookupGbp(client, businessName, site)
  let city = site?.cityGuess ?? parseCity(gbp.address)
  let state = site?.stateGuess ?? parseState(gbp.address)
  let sampleArea = false
  let lat: number | null = gbp.lat
  let lng: number | null = gbp.lng

  if (!city) {
    sampleArea = true
    city = 'Atlanta'
    state = 'GA'
    if (lat == null) {
      lat = 33.748752
      lng = -84.3876845
    }
    degradations.push({
      item: 'Location',
      reason: 'No city on the site or Google profile, so local searches used a labelled sample area (Atlanta, Georgia).',
    })
  }

  const loc = locationName(city, state)
  const keywords = pickKeywords({
    businessName,
    site,
    gbpCategory: gbp.category,
    city: sampleArea ? null : city,
  })

  applyGbpFindings(findings, gbp, now)

  const mapsKeywords = keywords.maps.slice(0, plan.mapsTop20)
  const organicKeywords = keywords.google.slice(0, plan.organicAio)
  const brandSearch = `${businessName}${city && !sampleArea ? ` ${city}` : ''}`
  const chatgptPrompts: Array<{ q: string; kind: 'buyer' | 'brand' }> = [
    ...keywords.buyerQuestions.slice(0, plan.chatgptBuyer).map((q) => ({ q, kind: 'buyer' as const })),
    ...(plan.chatgptBrand ? [{ q: keywords.brandQuestion, kind: 'brand' as const }] : []),
  ]
  const geminiPrompts: Array<{ q: string; kind: 'buyer' | 'brand' }> = []
  if (plan.gemini > 0) {
    geminiPrompts.push(
      ...keywords.buyerQuestions.slice(0, Math.max(0, plan.gemini - 1)).map((q) => ({
        q,
        kind: 'buyer' as const,
      }))
    )
    if (geminiPrompts.length < plan.gemini) {
      geminiPrompts.push({ q: keywords.brandQuestion, kind: 'brand' })
    }
  }

  const mapsP = Promise.all(
    mapsKeywords.map(async (kw) => {
      const raw = await client.postPreferQueued(
        'serp/google/maps/live/advanced',
        [{ keyword: kw, location_name: loc, language_code: 'en', depth: 20, device: 'desktop', os: 'windows' }],
        { queued: plan.preferQueued, maxWaitMs: queuedWait, intervalMs: 50 }
      )
      if (!raw) return null
      try {
        return { keyword: kw, parsed: parseMapsResponse(raw) }
      } catch {
        return null
      }
    })
  )

  const organicP = Promise.all(
    organicKeywords.map(async (kw) => {
      const raw = await client.postPreferQueued(
        'serp/google/organic/live/advanced',
        [
          {
            keyword: kw,
            location_name: loc,
            language_code: 'en',
            depth: 20,
            device: 'desktop',
            load_async_ai_overview: true,
          },
        ],
        { queued: plan.preferQueued, maxWaitMs: queuedWait, intervalMs: 50 }
      )
      if (!raw) {
        return { card: uncheckedCard('google_ai_overview', kw, 'buyer'), rank: null, hadRaw: false }
      }
      const aio = parseAIOverviewFromSERP(raw, websiteLabel)
      const mentioned = aio.mentioned || mentionsName(aiOverviewBlob(raw), businessName)
      return {
        card: {
          engine: 'google_ai_overview' as const,
          prompt: kw,
          kind: 'buyer' as const,
          answered: true,
          mentioned,
          namedInstead: aio.businessesNamed.filter((n) => !namesMatch(n, businessName)),
          text: mentioned
            ? `Named ${businessName} in the AI Overview.`
            : aio.businessesNamed.slice(0, 4).join(', ') || null,
          fetchedAt: now,
          checked: true,
        },
        rank: organicRankForDomain(raw, websiteLabel),
        hadRaw: true,
      }
    })
  )

  const brandP = plan.chatgptBrand
    ? client.postPreferQueued(
        'serp/google/organic/live/advanced',
        [
          {
            keyword: brandSearch,
            location_name: loc,
            language_code: 'en',
            depth: 10,
            load_async_ai_overview: true,
          },
        ],
        { queued: plan.preferQueued, maxWaitMs: queuedWait, intervalMs: 50 }
      )
    : Promise.resolve(null)

  const chatgptP = Promise.all(
    chatgptPrompts.map(({ q, kind }) =>
      llmCard(client, 'chatgpt', q, kind, loc, businessName, websiteLabel, now, plan.preferQueued, queuedWait)
    )
  )
  const geminiP = Promise.all(
    geminiPrompts.map(({ q, kind }) =>
      llmCard(client, 'gemini', q, kind, loc, businessName, websiteLabel, now, plan.preferQueued, queuedWait)
    )
  )
  const directoriesP = checkDirectories(client, businessName, city, loc, gbp.exists, {
    skipSiteSearch: !plan.siteDirectories,
    queued: plan.preferQueued,
    maxWaitMs: queuedWait,
  })
  const speedP = pullSpeed(websiteUrl, fetchImpl, client, now, findings, {
    extraPages: Math.max(0, plan.lighthousePages - 1),
    desktop: plan.lighthouseDevices === 2,
    site,
  })
  const gridP =
    plan.gridKeywords > 0
      ? pullGrid(
          client,
          keywords.maps.slice(0, plan.gridKeywords),
          lat,
          lng,
          businessName,
          websiteLabel,
          { queued: plan.preferQueued, maxWaitMs: queuedWait }
        )
      : Promise.resolve({ keywords: [] as MapsGridKeyword[] })

  const reviewsP = (async () => {
    if (!plan.reviewsOwn) return null
    let placeId = gbp.placeId
    if (!placeId || !gbp.exists) {
      const mapsHits = await mapsP
      const mapsReady = mapsHits.filter((x): x is { keyword: string; parsed: ParsedMapsResult } => x != null)
      const primary = mapsReady[0]?.parsed
      const mapsSelf = primary
        ? (findBusinessInMaps(primary, businessName) ?? findByDomain(primary, websiteLabel))
        : null
      placeId = gbp.placeId || mapsSelf?.item.placeId || null
    }
    if (!placeId) return null
    const reviewsRaw = await client.postAndGet(
      'business_data/google/reviews/task_post',
      (id) => `business_data/google/reviews/task_get/${id}`,
      [
        {
          place_id: placeId,
          location_name: loc,
          language_code: 'en',
          depth: 50,
          sort_by: 'newest',
        },
      ],
      { maxWaitMs: input.reviewsMaxWaitMs ?? 90_000, intervalMs: 2_000 }
    )
    if (!reviewsRaw) return null
    return parseReviewsResponse(reviewsRaw)
  })()

  const [mapsHits, organicParts, brandSerp, chatgptCards, geminiCards, directories, speed, mapsGrid, reviewsHit] =
    await Promise.all([mapsP, organicP, brandP, chatgptP, geminiP, directoriesP, speedP, gridP, reviewsP])

  const mapsByKeyword = mapsHits.filter((x): x is { keyword: string; parsed: ParsedMapsResult } => x != null)

  const primaryMaps = mapsByKeyword[0]?.parsed
  const self = primaryMaps ? findBusinessInMaps(primaryMaps, businessName) ?? findByDomain(primaryMaps, websiteLabel) : null
  const competitors = primaryMaps
    ? extractTop3Competitors(primaryMaps, businessName).map((c, i) => {
        const item = primaryMaps.items.find((it) => it.placeId === c.placeId || it.name === c.name)
        return {
          rank: i + 1,
          placeId: c.placeId ?? '',
          name: c.name ?? 'Unknown',
          rating: c.rating ?? 0,
          reviewCount: c.reviewCount ?? 0,
          reviewVelocity90d: 0,
          ownerResponseRate: 0,
          photos: c.photos ?? 0,
          hasBooking: false,
          hasChat: false,
          psiScore: null,
          domain: item?.domain ?? undefined,
        }
      })
    : []
  findings.competitors = competitors as CompetitorData[]
  if (competitors.length > 0) {
    const competitorMedian = median(competitors.map((c) => c.reviewCount))
    const count =
      findings.reviewCount.source === 'not-checked' && self?.item.reviewCount != null
        ? self.item.reviewCount
        : findings.reviewCount.value.count
    findings.reviewCount = finding(
      { count, competitorMedian },
      self && findings.reviewCount.source === 'not-checked' ? 'dataforseo:maps' : findings.reviewCount.source,
      now
    )
  }

  if (mapsByKeyword.length) {
    const ranks = mapsByKeyword.map(({ keyword, parsed }) => {
      const hit = findBusinessInMaps(parsed, businessName) ?? findByDomain(parsed, websiteLabel)
      return { keyword, rank: hit?.rank ?? null }
    })
    const valid = ranks.map((r) => r.rank).filter((n): n is number => n != null)
    findings.mapPackRank = finding(
      { keywords: ranks, avgRank: valid.length ? valid.reduce((a, b) => a + b, 0) / valid.length : null },
      'dataforseo:maps',
      now
    )
  }

  if (self && !gbp.exists) {
    applyMapsAsGbp(findings, self.item, now)
  }

  if (reviewsHit) {
    const competitorMedian =
      competitors.length > 0
        ? median(competitors.map((c) => c.reviewCount))
        : findings.reviewCount.value.competitorMedian
    findings.reviewCount = finding(
      { count: reviewsHit.totalReviews, competitorMedian },
      'dataforseo:reviews',
      now
    )
    findings.starRating = finding(reviewsHit.rating ?? 0, 'dataforseo:reviews', now)
    findings.reviewVelocity = finding(
      { last90Days: reviewsHit.reviewsLast90Days, competitorMedian: 0 },
      'dataforseo:reviews',
      now
    )
    findings.ownerResponseRate = finding(reviewsHit.ownerReplyRate, 'dataforseo:reviews', now)
  }

  const aiCards: AiCard[] = []
  const organicRanks: Array<{ keyword: string; rank: number | null }> = []
  for (const part of organicParts) {
    aiCards.push(part.card)
    if (part.hadRaw) organicRanks.push({ keyword: part.card.prompt, rank: part.rank })
  }

  findings.organicRank = finding(
    {
      keywords: organicRanks,
      hasTop10: organicRanks.some((r) => r.rank != null && r.rank <= 10),
      hasTop20: organicRanks.some((r) => r.rank != null && r.rank <= 20),
    },
    'dataforseo:organic',
    now
  )

  if (brandSerp) {
    const aio = parseAIOverviewFromSERP(brandSerp, websiteLabel)
    aiCards.push({
      engine: 'google_ai_overview',
      prompt: brandSearch,
      kind: 'brand',
      answered: true,
      mentioned: aio.mentioned || mentionsName(aiOverviewBlob(brandSerp), businessName),
      namedInstead: aio.businessesNamed,
      text: null,
      fetchedAt: now,
      checked: true,
    })
  }

  aiCards.push(...chatgptCards, ...geminiCards)

  const perplexityWanted = plan.perplexity > 0 && (seoOn || isPerplexityEnabled())
  if (perplexityWanted) {
    const pPrompts: Array<{ q: string; kind: 'buyer' | 'brand' }> = [
      ...keywords.buyerQuestions.slice(0, Math.max(0, plan.perplexity - 1)).map((q) => ({
        q,
        kind: 'buyer' as const,
      })),
    ]
    if (pPrompts.length < plan.perplexity) {
      pPrompts.push({ q: keywords.brandQuestion, kind: 'brand' })
    }
    for (const { q, kind } of pPrompts) {
      aiCards.push(await perplexityCard(client, q, kind, loc, businessName, websiteLabel, now))
    }
  } else if (isPerplexityEnabled()) {
    degradations.push({
      item: 'Perplexity',
      reason: 'SCORECARD_PERPLEXITY_ENABLED is on, but this build still skips Perplexity unless SCORECARD_SEO_DATA_ENABLED is also on (Standard/Full tiers).',
    })
    for (const q of keywords.buyerQuestions.slice(0, 4)) {
      aiCards.push(uncheckedCard('perplexity', q, 'buyer'))
    }
    aiCards.push(uncheckedCard('perplexity', keywords.brandQuestion, 'brand'))
  } else {
    degradations.push({
      item: 'Perplexity answers',
      reason: 'Skipped. The live 3.0 used DataForSEO ai_optimization/perplexity/llm_responses/live (~$0.006 each). Leave SCORECARD_PERPLEXITY_ENABLED off unless Jason has OK’d that spend.',
    })
    for (const q of keywords.buyerQuestions.slice(0, 4)) {
      aiCards.push(uncheckedCard('perplexity', q, 'buyer'))
    }
    aiCards.push(uncheckedCard('perplexity', keywords.brandQuestion, 'brand'))
  }

  const mentions: AIVisibilityResult['mentions'] = aiCards
    .filter((c) => c.checked && c.kind === 'buyer')
    .map((c) => ({
      source:
        c.engine === 'google_ai_overview'
          ? 'google_ai_overview'
          : c.engine === 'chatgpt'
            ? 'openai'
            : 'perplexity',
      query: c.prompt,
      mentioned: c.mentioned,
      competitors: c.namedInstead,
    }))
  // Gemini is displayed but not in the v2 rubric (openai | perplexity | google_ai_overview).
  findings.aiVisibility = finding(
    { mentions, totalMentions: mentions.filter((m) => m.mentioned).length },
    'dataforseo:ai',
    now
  )

  const foundNames = directories.filter((d) => d.status === 'found').map((d) => d.name)
  findings.citations = finding(
    { found: foundNames, total: foundNames.length },
    'dataforseo:directories',
    now
  )

  const napSources = [
    site?.addressGuess || site?.phones[0]
      ? {
          source: 'website',
          name: businessName,
          address: site?.addressGuess ?? '',
          phone: site?.phones[0] ?? '',
        }
      : null,
    gbp.address || gbp.phone
      ? {
          source: 'gbp',
          name: gbp.name ?? businessName,
          address: gbp.address ?? '',
          phone: gbp.phone ?? '',
        }
      : null,
  ].filter(Boolean) as ScorecardFindings['napConsistency']['value']['sources']

  let mismatches: number | null = null
  if (napSources.length >= 2) {
    mismatches = 0
    const a = napSources[0]!
    const b = napSources[1]!
    if (digits(a.phone) && digits(b.phone) && digits(a.phone) !== digits(b.phone)) mismatches += 1
    if (a.address && b.address && normalizeAddr(a.address) !== normalizeAddr(b.address)) mismatches += 1
  }
  findings.napConsistency = finding({ sources: napSources, mismatches }, 'site+gbp', now)

  const seoExtras = await pullSeoExtras({
    client,
    plan,
    seoOn,
    tier,
    websiteUrl,
    websiteLabel,
    fetchImpl,
    loc,
    keywords: [...keywords.google.slice(0, 3), ...keywords.maps.slice(0, 3)].filter(
      (k, i, arr) => arr.indexOf(k) === i
    ),
    competitors,
    gbpPlaceId: gbp.placeId || self?.item.placeId || null,
    site,
    queuedWait,
  })

  if (seoExtras.ownReferringDomains != null) {
    findings.domainAuthority = finding(
      { domains: seoExtras.ownReferringDomains, competitorMedian: null },
      'dataforseo:backlinks',
      now
    )
  }

  const rankedLimit = plan.rankedKeywordsLimit
  const shouldRanked =
    rankedLimit > 0 && (!plan.rankedKeywordsOnlyIfOrganicEmpty || findings.organicRank.value.keywords.length === 0)
  if (shouldRanked) {
    const ranked = await client.post('dataforseo_labs/google/ranked_keywords/live', [
      { target: websiteLabel, language_code: 'en', limit: rankedLimit },
    ])
    if (ranked) {
      const items = (readPath(ranked, ['tasks', '0', 'result', '0', 'items']) as unknown[]) ?? []
      seoExtras.rankedKeywordsCount = items.length
      if (!seoOn && items.length && findings.organicRank.value.keywords.length === 0) {
        findings.servicePages = finding(Math.min(items.length, 10), 'dataforseo:labs', now)
      }
    }
  }

  if (site) {
    const hrefs = (site as SiteInspection).finalUrl
    const pageGuess = countServicePages(site)
    if (findings.servicePages.value == null) {
      findings.servicePages = finding(pageGuess, 'html:hrefs', now, 'low', hrefs)
    }
  }

  const paid = findings.tracking.value?.includes('Google Ads') ?? null
  findings.paidAds = finding(paid, site ? 'html:tags' : 'not-checked', now, 'low')

  let scores = scoreUltimate(findings)
  applyNaPostfixes(scores.details, findings, mapsByKeyword.length === 0, mapsGrid.keywords.length === 0, {
    forceUnscoredSeo: seoOn,
  })
  scores = rescoreDetails(scores.details)

  const v3Findings = buildFindings({
    findings,
    ai: aiCards,
    mapsGrid,
    site,
    businessName,
    measuredAtLabel: ptStamp(now),
  })
  const buyerAi = aiCards.filter((a) => a.kind === 'buyer' && a.checked)
  const payload: V3ReportPayload = {
    version: SCORECARD_V3_VERSION,
    leadId: input.leadId,
    businessName,
    website: websiteUrl,
    websiteLabel,
    trade: keywords.trade,
    market: sampleArea
      ? `Sample area: ${city}, ${state} (no city named on the site)`
      : `${city}, ${state}`,
    sampleArea,
    city,
    state,
    capturedAt: now.slice(0, 10),
    generatedAt: now,
    measuredAtLabel: ptStamp(now),
    verdict: buildVerdict({ businessName, findings, ai: aiCards, site }),
    working: buildWorking(findings),
    findings: v3Findings,
    plan: buildPlan({
      findings,
      aiNamed: buyerAi.filter((a) => a.mentioned).length,
      aiAsked: buyerAi.length,
    }),
    result: {
      findings,
      scores,
      primaryLeak: v3Findings[0]?.title ?? buildVerdict({ businessName, findings, ai: aiCards, site }),
      competitors: findings.competitors,
      rubricVersion: 'v2-phase1-rebalanced',
    },
    site,
    ai: aiCards,
    directories,
    mapsGrid: {
      centerLabel: sampleArea ? `sample centre, downtown ${city}` : `${city}, ${state}`,
      lat,
      lng,
      spacingMiles: 2,
      keywords: mapsGrid.keywords,
    },
    competitors: competitors.map((c) => ({
      name: c.name,
      rating: c.rating,
      reviewCount: c.reviewCount,
      photos: c.photos,
    })),
    gbp: {
      exists: gbp.exists,
      claimed: gbp.exists ? gbp.claimed : null,
      name: gbp.name,
      category: gbp.category,
      hours: gbp.hours,
      photos: gbp.photos,
      rating: gbp.rating,
      reviewCount: gbp.reviewCount,
      placeId: gbp.placeId,
      address: gbp.address,
      phone: gbp.phone,
      website: gbp.website,
    },
    speed,
    costUsd: client.totalCost,
    costLog: client.log,
    pulls: client.getPulls(),
    notCheckedYet: collectNotChecked(scores.details, aiCards, directories, degradations),
    degradations,
    brandColor: site?.themeColor && /^#?[0-9a-f]{3,8}$/i.test(site.themeColor) ? site.themeColor : '#1F6A96',
    seoExtras: seoOn ? seoExtras : null,
  }

  return payload
}

function applySiteFindings(
  findings: ScorecardFindings,
  site: SiteInspection | null,
  emailAuth: { spf: boolean; dkim: boolean; dmarc: boolean },
  now: string,
  websiteUrl: string
) {
  findings.emailAuth = finding(emailAuth, 'dns.google', now, 'high')
  if (!site) return
  findings.tapToCall = finding(site.telInHeader, 'html:tel', now, 'medium', websiteUrl)
  findings.bookingForm = finding(
    site.hasBookingWidget && site.hasForm ? 'form_and_booking' : site.hasForm ? 'form_only' : 'none',
    'html:form',
    now,
    'medium',
    websiteUrl
  )
  findings.chatWidget = finding(site.chatVendors.length > 0, 'html:chat', now, 'medium')
  findings.clearOffer = finding(site.hasClearCta ? 'one' : 'none', 'html:cta', now, 'low')
  findings.sslValid = finding(
    site.sslValid === true && site.httpsRedirect !== false,
    'https-fetch',
    now,
    'high'
  )
  findings.mobileFriendly = finding(site.viewportOk, 'html:viewport', now, 'medium')
  findings.schemaMarkup = finding(site.schemaTypes.length > 0, 'html:jsonld', now, 'high')
  findings.tracking = finding(site.tracking, 'html:tags', now, 'medium')
  findings.techBasics = finding({ cms: site.cms, brokenLinks: null }, 'html:fingerprint', now, 'low')
}

interface GbpHit {
  exists: boolean
  claimed: boolean
  name: string | null
  category: string | null
  hours: boolean
  photos: number
  rating: number | null
  reviewCount: number | null
  placeId: string | null
  address: string | null
  phone: string | null
  website: string | null
  lat: number | null
  lng: number | null
  description: boolean
  services: boolean
}

async function lookupGbp(
  client: DataForSeoClient,
  businessName: string,
  site: SiteInspection | null
): Promise<GbpHit> {
  const empty: GbpHit = {
    exists: false,
    claimed: false,
    name: null,
    category: null,
    hours: false,
    photos: 0,
    rating: null,
    reviewCount: null,
    placeId: null,
    address: null,
    phone: null,
    website: null,
    lat: null,
    lng: null,
    description: false,
    services: false,
  }
  const keyword = site?.cityGuess ? `${businessName} ${site.cityGuess}` : businessName
  const raw = await client.post('business_data/google/my_business_info/live', [
    {
      keyword,
      location_name: locationName(site?.cityGuess ?? null, site?.stateGuess ?? null),
      language_code: 'en',
    },
  ])
  if (!raw) return empty
  const parsed = parseGBPResponse(raw)
  if (!parsed.exists) return empty
  const item = (readPath(raw, ['tasks', '0', 'result', '0', 'items', '0']) ?? {}) as Record<string, unknown>
  return {
    exists: true,
    claimed: parsed.isClaimed,
    name: parsed.name,
    category: parsed.categories[0] ?? null,
    hours: parsed.hasHours,
    photos: parsed.photos,
    rating: parsed.rating,
    reviewCount: parsed.reviewCount,
    placeId: parsed.placeId,
    address: parsed.address,
    phone: parsed.phone,
    website: parsed.website,
    lat: typeof item.latitude === 'number' ? item.latitude : null,
    lng: typeof item.longitude === 'number' ? item.longitude : null,
    description: Boolean(parsed.description),
    services: Boolean(item.services),
  }
}

function applyGbpFindings(findings: ScorecardFindings, gbp: GbpHit, now: string) {
  if (!gbp.exists) {
    findings.gbpExists = finding('none', 'dataforseo:gbp', now, 'high')
    return
  }
  findings.gbpExists = finding(gbp.claimed ? 'claimed' : 'unclaimed', 'dataforseo:gbp', now, 'high')
  findings.gbpCategories = finding(
    { primary: gbp.category, secondary: [] },
    'dataforseo:gbp',
    now
  )
  findings.gbpHours = finding(gbp.hours, 'dataforseo:gbp', now)
  findings.gbpPhotos = finding(gbp.photos, 'dataforseo:gbp', now)
  findings.gbpPosts = finding(null, 'dataforseo:gbp', now) // posts rarely in this payload
  findings.gbpDetails = finding(
    { description: gbp.description, website: Boolean(gbp.website), services: gbp.services },
    'dataforseo:gbp',
    now
  )
  if (gbp.reviewCount != null) {
    findings.reviewCount = finding(
      { count: gbp.reviewCount, competitorMedian: 0 },
      'dataforseo:gbp',
      now
    )
  }
  if (gbp.rating != null) findings.starRating = finding(gbp.rating, 'dataforseo:gbp', now)
}

function applyMapsAsGbp(
  findings: ScorecardFindings,
  item: ParsedMapsResult['items'][0],
  now: string
) {
  findings.gbpExists = finding(item.isClaimed ? 'claimed' : 'unclaimed', 'dataforseo:maps', now)
  findings.gbpCategories = finding(
    { primary: item.categories[0] ?? null, secondary: item.categories.slice(1) },
    'dataforseo:maps',
    now
  )
  findings.gbpHours = finding(item.hours != null, 'dataforseo:maps', now)
  findings.gbpPhotos = finding(item.photos, 'dataforseo:maps', now)
}

async function llmCard(
  client: DataForSeoClient,
  engine: 'chatgpt' | 'gemini',
  prompt: string,
  kind: 'buyer' | 'brand',
  loc: string,
  businessName: string,
  domain: string,
  now: string,
  queued = false,
  maxWaitMs = 90_000
): Promise<AiCard> {
  const endpoint =
    engine === 'chatgpt'
      ? 'ai_optimization/chat_gpt/llm_scraper/live/advanced'
      : 'ai_optimization/gemini/llm_scraper/live/advanced'
  const raw = await client.postPreferQueued(
    endpoint,
    [{ keyword: prompt, location_name: loc, language_code: 'en' }],
    { queued, maxWaitMs, intervalMs: 50 }
  )
  if (!raw) return uncheckedCard(engine, prompt, kind)
  const parsed = parseChatGPTResponse(raw, domain)
  const blob = JSON.stringify(raw)
  const text = extractLlmText(raw)
  const mentioned = parsed.mentioned || mentionsName(blob, businessName) || mentionsName(blob, domain)
  return {
    engine,
    prompt,
    kind,
    answered: Boolean(text),
    mentioned,
    namedInstead: parsed.businessesNamed.filter((n) => !namesMatch(n, businessName)),
    text,
    fetchedAt: now,
    checked: true,
  }
}

function uncheckedCard(
  engine: AiCard['engine'],
  prompt: string,
  kind: AiCard['kind']
): AiCard {
  return {
    engine,
    prompt,
    kind,
    answered: false,
    mentioned: false,
    namedInstead: [],
    text: null,
    fetchedAt: null,
    checked: false,
  }
}

function extractLlmText(raw: unknown): string | null {
  const asObj = raw as Record<string, unknown>
  const items = readPath(asObj, ['tasks', '0', 'result', '0', 'items']) as unknown[] | undefined
  if (Array.isArray(items) && items[0] && typeof items[0] === 'object') {
    const first = items[0] as Record<string, unknown>
    if (typeof first.markdown === 'string') return first.markdown.slice(0, 4000)
    if (typeof first.text === 'string') return first.text.slice(0, 4000)
    const sections = readPath(first, ['sections']) as Array<{ text?: string }> | undefined
    if (sections?.length) return sections.map((s) => s.text ?? '').join('\n').slice(0, 4000)
  }
  const content = readPath(asObj, ['tasks', '0', 'result', '0', 'content'])
  return typeof content === 'string' ? content.slice(0, 4000) : null
}

async function checkDirectories(
  client: DataForSeoClient,
  businessName: string,
  city: string | null,
  loc: string,
  gbpExists: boolean,
  opts: { skipSiteSearch?: boolean; queued?: boolean; maxWaitMs?: number } = {}
): Promise<DirectoryRow[]> {
  const rows = await Promise.all(
    DIRECTORY_ROWS.map(async (dir): Promise<DirectoryRow | null> => {
      if (dir.check === 'gbp') {
        return {
          key: dir.key,
          name: dir.name,
          major: dir.major,
          status: gbpExists ? 'found' : 'not_found',
          note: gbpExists
            ? 'Google Business Profile found'
            : 'No Google Business Profile found (DataForSEO business lookup + Maps search)',
        }
      }
      if (dir.check === 'skip-treg') {
        return {
          key: dir.key,
          name: dir.name,
          major: dir.major,
          status: 'not_checked',
          note: "Not checked yet. The live 3.0 used Treg for Bing Maps; that pull is skipped here.",
        }
      }
      if (dir.check === 'feed') {
        return {
          key: dir.key,
          name: dir.name,
          major: dir.major,
          status: 'cant_check',
          note: "Can't check without a listings feed",
        }
      }
      if (!dir.domain) return null
      if (opts.skipSiteSearch) {
        return {
          key: dir.key,
          name: dir.name,
          major: dir.major,
          status: 'not_checked',
          note: 'Not checked yet (lean SEO tier skips directory site: searches)',
        }
      }
      const q = `site:${dir.domain} "${businessName}"${city ? ` ${city}` : ''}`
      const raw = await client.postPreferQueued(
        'serp/google/organic/live/advanced',
        [{ keyword: q, location_name: loc, language_code: 'en', depth: 10 }],
        { queued: Boolean(opts.queued), maxWaitMs: opts.maxWaitMs ?? 90_000, intervalMs: 50 }
      )
      if (!raw) {
        return {
          key: dir.key,
          name: dir.name,
          major: dir.major,
          status: 'not_checked',
          note: 'Not checked yet (cost cap or API error)',
        }
      }
      const items =
        (readPath(raw, ['tasks', '0', 'result', '0', 'items']) as Array<{
          url?: string
          title?: string
          type?: string
        }>) ?? []
      const organic = items.filter((i) => i.type === 'organic' || i.url)
      const hit = organic.find(
        (i) => i.url?.includes(dir.domain!) && mentionsName(JSON.stringify(i), businessName)
      )
      return {
        key: dir.key,
        name: dir.name,
        major: dir.major,
        status: hit ? 'found' : 'not_found',
        note: hit
          ? `Found on ${dir.domain}`
          : `Google search of ${dir.domain} for "${businessName}" found no listing`,
        listingName: hit?.title ?? null,
      }
    })
  )
  return rows.filter((row): row is DirectoryRow => row != null)
}

async function pullGrid(
  client: DataForSeoClient,
  keywords: string[],
  lat: number | null,
  lng: number | null,
  businessName: string,
  domain: string,
  opts: { queued?: boolean; maxWaitMs?: number } = {}
): Promise<{ keywords: MapsGridKeyword[] }> {
  const list = keywords.filter(Boolean)
  if (lat == null || lng == null || !list.length) return { keywords: [] }
  const out: MapsGridKeyword[] = []
  for (const keyword of list) {
    const one = await pullOneGrid(client, keyword, lat, lng, businessName, domain, opts)
    if (one) out.push(one)
  }
  return { keywords: out }
}

async function pullOneGrid(
  client: DataForSeoClient,
  keyword: string,
  lat: number,
  lng: number,
  businessName: string,
  domain: string,
  opts: { queued?: boolean; maxWaitMs?: number }
): Promise<MapsGridKeyword | null> {
  const spacingMiles = 2
  const zoom = zoomFromSpacingMiles(spacingMiles)
  const points: Array<{ r: number; c: number; la: number; ln: number }> = []
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      points.push({
        r,
        c,
        la: lat + (2 - r) * 0.029,
        ln: lng + (c - 2) * 0.035,
      })
    }
  }
  const mapsLive = 'serp/google/maps/live/advanced'
  const mapsPost = 'serp/google/maps/task_post'
  const estimateEndpoint = opts.queued ? mapsPost : mapsLive
  if (!client.canAfford(estimateEndpoint, points.map((p) => ({ priority: opts.queued ? 2 : undefined, keyword: p })))) {
    client.skip(estimateEndpoint, '5x5 grid skipped: over cost cap')
    return null
  }

  const grid: Array<Array<number | null>> = Array.from({ length: 5 }, () => Array(5).fill(null))
  const leaderCount = new Map<string, number>()
  let foundPoints = 0

  const batchSize = 5
  const batches: Array<typeof points> = []
  for (let i = 0; i < points.length; i += batchSize) {
    batches.push(points.slice(i, i + batchSize))
  }
  const raws = await Promise.all(
    batches.map((batch) => {
      const tasks = batch.map((p) => ({
        keyword,
        location_coordinate: `${p.la.toFixed(6)},${p.ln.toFixed(6)},${zoom}z`,
        language_code: 'en',
        depth: 20,
        device: 'desktop',
        os: 'windows',
        ...(opts.queued ? { priority: 2 } : {}),
      }))
      return client.postPreferQueued(mapsLive, tasks, {
        queued: Boolean(opts.queued),
        maxWaitMs: opts.maxWaitMs ?? 90_000,
        intervalMs: 50,
      })
    })
  )
  raws.forEach((raw, batchIdx) => {
    const batch = batches[batchIdx]
    if (!raw || !batch) return
    const tasks = (readPath(raw, ['tasks']) as unknown[]) ?? []
    tasks.forEach((task, idx) => {
      const point = batch[idx]
      if (!point) return
      try {
        const parsed = parseMapsResponse({ tasks: [task] })
        const hit = findBusinessInMaps(parsed, businessName) ?? findByDomain(parsed, domain)
        grid[point.r]![point.c] = hit?.rank ?? null
        if (hit) foundPoints += 1
        const leader = parsed.items[0]?.name
        if (leader) leaderCount.set(leader, (leaderCount.get(leader) ?? 0) + 1)
      } catch {
        grid[point.r]![point.c] = null
      }
    })
  })

  let leader: string | null = null
  let leaderPoints = 0
  for (const [name, n] of leaderCount) {
    if (n > leaderPoints) {
      leader = name
      leaderPoints = n
    }
  }

  return {
    keyword,
    points: 25,
    foundPoints,
    leader,
    leaderPoints,
    grid,
  }
}

async function pullSpeed(
  websiteUrl: string,
  fetchImpl: typeof fetch,
  client: DataForSeoClient,
  now: string,
  findings: ScorecardFindings,
  extra: { extraPages?: number; desktop?: boolean; site?: SiteInspection | null } = {}
): Promise<V3ReportPayload['speed']> {
  const key = process.env.PAGESPEED_API_KEY
  if (key) {
    try {
      const params = new URLSearchParams({
        url: websiteUrl,
        strategy: 'mobile',
        category: 'performance',
        key,
      })
      const res = await fetchImpl(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${params}`, {
        signal: AbortSignal.timeout(20_000),
      })
      if (res.ok) {
        const json = (await res.json()) as {
          lighthouseResult?: {
            categories?: { performance?: { score?: number } }
            audits?: Record<string, { numericValue?: number }>
          }
        }
        const score = json.lighthouseResult?.categories?.performance?.score
        const mobile = typeof score === 'number' ? Math.round(score * 100) : null
        const lcp = json.lighthouseResult?.audits?.['largest-contentful-paint']?.numericValue ?? null
        const cls = json.lighthouseResult?.audits?.['cumulative-layout-shift']?.numericValue ?? null
        const inp = json.lighthouseResult?.audits?.['interaction-to-next-paint']?.numericValue ?? null
        let passed = 0
        if (lcp != null && lcp <= 2500) passed += 1
        if (cls != null && cls <= 0.1) passed += 1
        if (inp != null && inp <= 200) passed += 1
        findings.mobilePerformance = finding(mobile, 'pagespeed-insights', now, 'high', websiteUrl)
        findings.coreWebVitals = finding(
          { lcp: lcp ?? 0, inp, cls: cls ?? 0, passed },
          'pagespeed-insights',
          now,
          'medium',
          websiteUrl
        )
        return { mobileScore: mobile, desktopScore: null, lcpMs: lcp, cls, source: 'PageSpeed Insights API' }
      }
    } catch {
      /* fall through */
    }
  }

  const lh = await client.post('on_page/lighthouse/live/json', [
    { url: websiteUrl, for_mobile: true, categories: ['performance'] },
  ])
  if (lh) {
    const cat = readPath(lh, ['tasks', '0', 'result', '0', 'categories', 'performance', 'score']) as number | undefined
    const mobile = typeof cat === 'number' ? Math.round(cat * 100) : null
    findings.mobilePerformance = finding(mobile, 'dataforseo:lighthouse', now, 'medium', websiteUrl)
    if (extra.extraPages || extra.desktop) {
      await sampleExtraLighthouse(client, websiteUrl, extra)
    }
    return { mobileScore: mobile, desktopScore: null, lcpMs: null, cls: null, source: 'DataForSEO Lighthouse' }
  }

  return { mobileScore: null, desktopScore: null, lcpMs: null, cls: null, source: null }
}

async function sampleExtraLighthouse(
  client: DataForSeoClient,
  websiteUrl: string,
  extra: { extraPages?: number; desktop?: boolean; site?: SiteInspection | null }
): Promise<void> {
  const origin = websiteUrl.replace(/\/$/, '')
  const extras = extra.extraPages ?? 0
  const pages = [websiteUrl]
  const hrefs = extra.site ? collectSameOriginHrefs(extra.site) : []
  for (const href of hrefs) {
    if (pages.length >= 1 + extras) break
    if (!pages.includes(href)) pages.push(href)
  }
  while (pages.length < 1 + extras) {
    pages.push(`${origin}/`)
    break
  }
  const uniquePages = [...new Set(pages)].slice(0, Math.max(1, 1 + extras))
  for (const url of uniquePages) {
    if (url === websiteUrl) continue
    await client.post('on_page/lighthouse/live/json', [
      { url, for_mobile: true, categories: ['performance'] },
    ])
    if (extra.desktop) {
      await client.post('on_page/lighthouse/live/json', [
        { url, for_mobile: false, categories: ['performance'] },
      ])
    }
  }
  if (extra.desktop) {
    await client.post('on_page/lighthouse/live/json', [
      { url: websiteUrl, for_mobile: false, categories: ['performance'] },
    ])
  }
}

function applyNaPostfixes(
  details: import('../types').ScorecardScores['details'],
  findings: ScorecardFindings,
  mapsSkipped: boolean,
  gridSkipped: boolean,
  opts: { forceUnscoredSeo?: boolean } = {}
) {
  if (findings.gbpPosts.value === null || opts.forceUnscoredSeo) {
    setCheckNa(details, 'googleBusinessProfile', 'Posts (last 30 days)')
  }
  if (findings.competitors.length === 0) {
    setCheckNa(details, 'reviews', 'Review count vs market')
  }
  if (findings.ownerResponseRate.source === 'not-checked' || findings.reviewCount.value.count === 0) {
    setCheckNa(details, 'reviews', 'Owner response rate')
  }
  if (
    opts.forceUnscoredSeo ||
    findings.reviewVelocity.source === 'not-checked' ||
    findings.reviewVelocity.value.competitorMedian === 0
  ) {
    setCheckNa(details, 'reviews', 'New reviews (90 days)')
  }
  if (findings.napConsistency.value.mismatches === null) {
    setCheckNa(details, 'localVisibility', 'NAP consistency')
  }
  if (mapsSkipped) setCheckNa(details, 'localVisibility', 'Map pack rank (avg)')
  if (gridSkipped) {
    /* grid is display-only; map pack may still be scored from top-20 */
  }
  if (opts.forceUnscoredSeo || findings.domainAuthority.value.competitorMedian === null) {
    setCheckNa(details, 'onlineFootprint', 'Domain authority')
  }
  if (findings.socialAccounts.value == null) {
    setCheckNa(details, 'onlineFootprint', 'Social accounts')
  }
  if (opts.forceUnscoredSeo || findings.techBasics.value.brokenLinks == null) {
    setCheckNa(details, 'websiteQuality', 'Tech basics (no broken links)')
  }
  if (findings.paidAds.value == null) setCheckNa(details, 'marketingSignals', 'Paid ads presence')
}

async function perplexityCard(
  client: DataForSeoClient,
  prompt: string,
  kind: 'buyer' | 'brand',
  loc: string,
  businessName: string,
  domain: string,
  now: string
): Promise<AiCard> {
  const raw = await client.post('ai_optimization/perplexity/llm_responses/live', [
    { user_prompt: prompt, location_name: loc, language_code: 'en' },
  ])
  if (!raw) return uncheckedCard('perplexity', prompt, kind)
  const blob = JSON.stringify(raw)
  const text = extractLlmText(raw)
  const mentioned = mentionsName(blob, businessName) || mentionsName(blob, domain)
  return {
    engine: 'perplexity',
    prompt,
    kind,
    answered: Boolean(text),
    mentioned,
    namedInstead: [],
    text,
    fetchedAt: now,
    checked: true,
  }
}

function emptySeoExtras(tier: SeoExtras['tier'], enabled: boolean): SeoExtras {
  return {
    enabled,
    tier,
    gbpPostsLast30: null,
    competitorReviews: [],
    competitorBacklinks: [],
    ownReferringDomains: null,
    ownOrganicKeywords: null,
    ownOrganicTraffic: null,
    rankedKeywordsCount: null,
    keywordVolumes: [],
    brokenLinks: null,
    checks: [],
  }
}

function unscored(id: SeoUnscoredCheck['id'], label: string, value: string): SeoUnscoredCheck {
  return { id, label, value, note: UNSCORED_NOTE }
}

async function pullSeoExtras(args: {
  client: DataForSeoClient
  plan: SeoTierPlan
  seoOn: boolean
  tier: SeoExtras['tier']
  websiteUrl: string
  websiteLabel: string
  fetchImpl: typeof fetch
  loc: string
  keywords: string[]
  competitors: CompetitorData[]
  gbpPlaceId: string | null
  site: SiteInspection | null
  queuedWait: number
}): Promise<SeoExtras> {
  const extras = emptySeoExtras(args.tier, args.seoOn)
  if (!args.seoOn) return extras
  const { client, plan } = args

  if (plan.gbpUpdates && args.gbpPlaceId) {
    const raw = await client.postAndGet(
      'business_data/google/my_business_updates/task_post',
      (id) => `business_data/google/my_business_updates/task_get/${id}`,
      [
        {
          place_id: args.gbpPlaceId,
          location_name: args.loc,
          language_code: 'en',
          depth: 20,
          priority: 2,
        },
      ],
      { maxWaitMs: args.queuedWait, intervalMs: 50 }
    )
    extras.gbpPostsLast30 = countGbpPostsLast30(raw)
  }

  if (plan.reviewsCompetitors > 0) {
    const top = args.competitors.filter((c) => c.placeId).slice(0, plan.reviewsCompetitors)
    for (const comp of top) {
      const raw = await client.postAndGet(
        'business_data/google/reviews/task_post',
        (id) => `business_data/google/reviews/task_get/${id}`,
        [
          {
            place_id: comp.placeId,
            location_name: args.loc,
            language_code: 'en',
            depth: 50,
            sort_by: 'newest',
          },
        ],
        { maxWaitMs: args.queuedWait, intervalMs: 50 }
      )
      const parsed = raw ? parseReviewsResponse(raw) : null
      extras.competitorReviews.push({
        name: comp.name,
        placeId: comp.placeId,
        reviewCount: parsed?.totalReviews ?? comp.reviewCount,
        reviewsLast90Days: parsed?.reviewsLast90Days ?? null,
      })
    }
  }

  if (plan.backlinksOwn) {
    const raw = await client.post('backlinks/summary/live', [
      { target: args.websiteLabel, include_subdomains: true },
    ])
    const referring = readPath(raw, ['tasks', '0', 'result', '0', 'referring_domains']) as number | undefined
    extras.ownReferringDomains = typeof referring === 'number' ? referring : null
  }

  if (plan.domainRankOwn) {
    const overview = parseDomainRank(
      await client.post('dataforseo_labs/google/domain_rank_overview/live', [
        { target: args.websiteLabel, language_code: 'en' },
      ])
    )
    extras.ownOrganicKeywords = overview.keywords
    extras.ownOrganicTraffic = overview.traffic
  }

  if (plan.competitorBacklinks > 0) {
    const top = args.competitors.slice(0, plan.competitorBacklinks)
    for (const comp of top) {
      const domain = competitorDomain(comp)
      if (!domain) continue
      const raw = await client.post('backlinks/summary/live', [{ target: domain, include_subdomains: true }])
      const referring = readPath(raw, ['tasks', '0', 'result', '0', 'referring_domains']) as number | undefined
      extras.competitorBacklinks.push({
        name: comp.name,
        referringDomains: typeof referring === 'number' ? referring : null,
      })
    }
  }

  if (plan.competitorDomainRank > 0) {
    const top = args.competitors.slice(0, plan.competitorDomainRank)
    for (const comp of top) {
      const domain = competitorDomain(comp)
      if (!domain) continue
      const overview = parseDomainRank(
        await client.post('dataforseo_labs/google/domain_rank_overview/live', [
          { target: domain, language_code: 'en' },
        ])
      )
      const existing = extras.competitorBacklinks.find((c) => c.name === comp.name)
      if (existing) {
        existing.organicKeywords = overview.keywords
        existing.organicTraffic = overview.traffic
      } else {
        extras.competitorBacklinks.push({
          name: comp.name,
          organicKeywords: overview.keywords,
          organicTraffic: overview.traffic,
        })
      }
    }
  }

  if (plan.referringDomainsLimit > 0) {
    const raw = await client.post('backlinks/referring_domains/live', [
      { target: args.websiteLabel, include_subdomains: true, limit: plan.referringDomainsLimit },
    ])
    const items = (readPath(raw, ['tasks', '0', 'result', '0', 'items']) as unknown[]) ?? []
    if (extras.ownReferringDomains == null) extras.ownReferringDomains = items.length
  }

  if (plan.keywordOverviewCount > 0 && args.keywords.length) {
    const kws = args.keywords.slice(0, plan.keywordOverviewCount)
    const raw = await client.post('dataforseo_labs/google/keyword_overview/live', [
      { keywords: kws, language_code: 'en', location_code: 2840 },
    ])
    const items =
      (readPath(raw, ['tasks', '0', 'result', '0', 'items']) as Array<{
        keyword?: string
        keyword_info?: { search_volume?: number }
        search_volume?: number
      }>) ?? []
    extras.keywordVolumes = kws.map((keyword) => {
      const hit = items.find((i) => i.keyword === keyword)
      const vol = hit?.keyword_info?.search_volume ?? hit?.search_volume ?? null
      return { keyword, searchVolume: typeof vol === 'number' ? vol : null }
    })
  }

  extras.brokenLinks = await countBrokenLinks(args.site, args.websiteUrl, args.fetchImpl)

  extras.checks = buildUnscoredChecks(extras)
  return extras
}

function buildUnscoredChecks(extras: SeoExtras): SeoUnscoredCheck[] {
  const checks: SeoUnscoredCheck[] = []
  checks.push(
    unscored(
      'gbp_posts',
      'GBP posts (last 30 days)',
      extras.gbpPostsLast30 == null ? 'Not pulled this tier' : String(extras.gbpPostsLast30)
    )
  )
  const reviewBits = extras.competitorReviews.map((c) => {
    const n = c.reviewsLast90Days
    return `${c.name}: ${n == null ? 'n/a' : n} new / 90d`
  })
  checks.push(
    unscored(
      'competitor_reviews',
      'Competitor Google reviews (90 days)',
      reviewBits.length ? reviewBits.join('; ') : 'Not pulled this tier'
    )
  )
  const blBits = extras.competitorBacklinks.map((c) => {
    const n = c.referringDomains
    return `${c.name}: ${n == null ? 'n/a' : n} referring domains`
  })
  checks.push(
    unscored(
      'competitor_backlinks',
      'Competitor referring domains',
      blBits.length ? blBits.join('; ') : 'Not pulled this tier'
    )
  )
  const traffic =
    extras.ownOrganicTraffic == null && extras.ownOrganicKeywords == null
      ? extras.rankedKeywordsCount == null
        ? 'Not pulled this tier'
        : `${extras.rankedKeywordsCount} ranked keywords`
      : `You: ~${extras.ownOrganicTraffic ?? 'n/a'} visits, ${extras.ownOrganicKeywords ?? 'n/a'} keywords` +
        (extras.competitorBacklinks.some((c) => c.organicTraffic != null)
          ? `. Top 3: ${extras.competitorBacklinks
              .filter((c) => c.organicTraffic != null || c.organicKeywords != null)
              .map((c) => `${c.name} ~${c.organicTraffic ?? 'n/a'} / ${c.organicKeywords ?? 'n/a'} kw`)
              .join('; ')}`
          : '')
  checks.push(unscored('ranked_keywords_traffic', 'Ranked keywords / traffic vs top 3', traffic))
  checks.push(
    unscored(
      'broken_links',
      'Broken links (homepage sample)',
      extras.brokenLinks == null ? 'Not pulled' : String(extras.brokenLinks)
    )
  )
  return checks
}

function parseDomainRank(raw: unknown): { keywords: number | null; traffic: number | null } {
  const item = readPath(raw, ['tasks', '0', 'result', '0', 'items', '0']) as
    | {
        metrics?: { organic?: { count?: number; etv?: number } }
        organic?: { count?: number; etv?: number }
      }
    | undefined
  const organic = item?.metrics?.organic ?? item?.organic
  return {
    keywords: typeof organic?.count === 'number' ? organic.count : null,
    traffic: typeof organic?.etv === 'number' ? organic.etv : null,
  }
}

function countGbpPostsLast30(raw: unknown): number | null {
  if (!raw) return null
  const items = (readPath(raw, ['tasks', '0', 'result', '0', 'items']) as Array<{ timestamp?: string }>) ?? []
  if (!items.length) return 0
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000
  return items.filter((i) => {
    if (!i.timestamp) return true
    const t = Date.parse(i.timestamp)
    return Number.isFinite(t) ? t >= cutoff : true
  }).length
}

function competitorDomain(comp: CompetitorData): string | null {
  const extra = comp as CompetitorData & { domain?: string }
  if (typeof extra.domain === 'string' && extra.domain) {
    return extra.domain.replace(/^www\./, '').replace(/\/.*$/, '')
  }
  return null
}

function collectSameOriginHrefs(site: SiteInspection): string[] {
  return site.internalHrefs ?? []
}

async function countBrokenLinks(
  site: SiteInspection | null,
  websiteUrl: string,
  fetchImpl: typeof fetch
): Promise<number | null> {
  if (!site) return null
  const hrefs = collectSameOriginHrefs(site).slice(0, 20)
  if (!hrefs.length) return 0
  let broken = 0
  for (const href of hrefs) {
    try {
      const res = await fetchImpl(href, {
        method: 'HEAD',
        redirect: 'follow',
        signal: AbortSignal.timeout(5_000),
      })
      if (res.status >= 400) broken += 1
    } catch {
      broken += 1
    }
  }
  void websiteUrl
  return broken
}

function collectNotChecked(
  details: import('../types').ScorecardScores['details'],
  ai: AiCard[],
  directories: DirectoryRow[],
  degradations: V3Degradation[]
): string[] {
  const items: string[] = [
    'Someone answers after hours (test call, only with your OK)',
    'Reply speed to a website enquiry (test enquiry, only with your OK)',
  ]
  for (const cat of Object.values(details)) {
    for (const check of cat.checks) {
      if (check.status === 'n/a') items.push(check.name)
    }
  }
  if (ai.some((a) => a.engine === 'perplexity' && !a.checked)) items.push('Perplexity answers')
  if (directories.some((d) => d.status === 'not_checked' || d.status === 'cant_check')) {
    items.push('Full 39-row listings feed')
  }
  items.push(...degradations.map((d) => d.item))
  return unique(items)
}

function findByDomain(parsed: ParsedMapsResult, domain: string) {
  const needle = domain.replace(/^www\./, '').toLowerCase()
  const item = parsed.items.find((i) => (i.domain ?? '').replace(/^www\./, '').toLowerCase().includes(needle))
  return item ? { rank: item.rank, item } : null
}

function organicRankForDomain(raw: unknown, domain: string): number | null {
  const items = (readPath(raw, ['tasks', '0', 'result', '0', 'items']) as Array<{ type?: string; domain?: string; rank_absolute?: number; url?: string }>) ?? []
  const needle = domain.replace(/^www\./, '').toLowerCase()
  const hit = items.find((i) => (i.domain ?? i.url ?? '').toLowerCase().includes(needle))
  return hit?.rank_absolute ?? null
}

function aiOverviewBlob(raw: unknown): string {
  const items =
    (readPath(raw, ['tasks', '0', 'result', '0', 'items']) as Array<{ type?: string }> | undefined) ?? []
  const item = items.find((i) => i.type === 'ai_overview')
  return item ? JSON.stringify(item) : ''
}

function mentionsName(blob: string, name: string): boolean {
  if (!name) return false
  return blob.toLowerCase().includes(name.toLowerCase())
}

function namesMatch(a: string, b: string): boolean {
  const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const x = n(a)
  const y = n(b)
  return Boolean(x && y && (x.includes(y) || y.includes(x)))
}

function median(nums: number[]): number {
  if (!nums.length) return 0
  const s = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2
}

function parseCity(address: string | null): string | null {
  if (!address) return null
  const m = address.match(/,\s*([^,]+),\s*[A-Z]{2}\b/)
  return m?.[1]?.trim() ?? null
}

function parseState(address: string | null): string | null {
  if (!address) return null
  const m = address.match(/\b([A-Z]{2})\s+\d{5}\b/)
  return m?.[1] ?? null
}

function digits(s: string): string {
  return s.replace(/\D/g, '').slice(-10)
}

function normalizeAddr(s: string): string {
  return s.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim()
}

function countServicePages(site: SiteInspection): number {
  const blob = `${site.title ?? ''} ${site.h1 ?? ''}`
  return /service|plumber|hvac|roof|electric/i.test(blob) ? 1 : 0
}

function readPath(obj: unknown, path: string[]): unknown {
  let cur: unknown = obj
  for (const key of path) {
    if (cur == null) return undefined
    if (Array.isArray(cur)) {
      const i = Number(key)
      cur = cur[i]
    } else if (typeof cur === 'object') {
      cur = (cur as Record<string, unknown>)[key]
    } else {
      return undefined
    }
  }
  return cur
}

function unique(items: string[]): string[] {
  return [...new Set(items)]
}
