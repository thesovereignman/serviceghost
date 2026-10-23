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
import { isPerplexityEnabled } from './enabled'
import { emptyFindings, finding, rescoreDetails, setCheckNa } from './findings'
import { inspectSite } from './inspect-site'
import { locationName, pickKeywords } from './keywords'
import type { PullCache } from './pulls'
import type {
  AiCard,
  DirectoryRow,
  MapsGridKeyword,
  SiteInspection,
  V3Degradation,
  V3ReportPayload,
} from './types'

export interface PipelineInput {
  leadId: string
  website: string
  contactName?: string | null
  /** Provider API test seam only; website inspection always uses the public-network transport. */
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
}

export async function runV3Pipeline(input: PipelineInput): Promise<V3ReportPayload> {
  const now = (input.now ?? new Date()).toISOString()
  const fetchImpl = input.fetchImpl ?? fetch
  const client = new DataForSeoClient({
    fetch: fetchImpl,
    costCapUsd: input.costCapUsd,
    login: input.login,
    password: input.password,
    pulls: input.pulls,
    onPullsUpdate: input.onPullsUpdate,
    sleep: input.sleep,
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
    inspectSite(websiteUrl),
    checkEmailAuth(websiteLabel),
  ])
  const site: SiteInspection | null = siteResult.status === 'fulfilled' ? siteResult.value : null
  const htmlSite = site?.htmlAvailable ? site : null
  if (siteResult.status === 'rejected') {
    degradations.push({
      item: 'Homepage fetch',
      reason: siteResult.reason instanceof Error ? siteResult.reason.message : 'Homepage fetch failed',
    })
  } else if (!htmlSite) {
    degradations.push({
      item: 'Homepage fetch',
      reason: 'Homepage HTML was unavailable. Website content checks were not measured.',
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

  const mapsKeywords = keywords.maps.slice(0, 3)
  const organicKeywords = keywords.google.slice(0, 3)
  const brandSearch = `${businessName}${city && !sampleArea ? ` ${city}` : ''}`
  const chatgptPrompts: Array<{ q: string; kind: 'buyer' | 'brand' }> = [
    ...keywords.buyerQuestions.slice(0, 4).map((q) => ({ q, kind: 'buyer' as const })),
    { q: keywords.brandQuestion, kind: 'brand' },
  ]
  const geminiPrompts = chatgptPrompts

  const mapsP = Promise.all(
    mapsKeywords.map(async (kw) => {
      const raw = await client.post('serp/google/maps/live/advanced', [
        { keyword: kw, location_name: loc, language_code: 'en', depth: 20, device: 'desktop', os: 'windows' },
      ])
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
      const raw = await client.post('serp/google/organic/live/advanced', [
        {
          keyword: kw,
          location_name: loc,
          language_code: 'en',
          depth: 20,
          device: 'desktop',
          load_async_ai_overview: true,
        },
      ])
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

  const brandP = client.post('serp/google/organic/live/advanced', [
    {
      keyword: brandSearch,
      location_name: loc,
      language_code: 'en',
      depth: 10,
      load_async_ai_overview: true,
    },
  ])

  const chatgptP = Promise.all(
    chatgptPrompts.map(({ q, kind }) => llmCard(client, 'chatgpt', q, kind, loc, businessName, websiteLabel, now))
  )
  const geminiP = Promise.all(
    geminiPrompts.map(({ q, kind }) => llmCard(client, 'gemini', q, kind, loc, businessName, websiteLabel, now))
  )
  const directoriesP = checkDirectories(client, businessName, city, loc, gbp.exists)
  const speedP = pullSpeed(websiteUrl, fetchImpl, client, now, findings)
  const gridP = pullGrid(client, keywords.maps[0] ?? keywords.trade, lat, lng, businessName, websiteLabel)

  const reviewsP = (async () => {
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
    ? extractTop3Competitors(primaryMaps, businessName).map((c, i) => ({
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
      }))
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

  if (isPerplexityEnabled()) {
    degradations.push({
      item: 'Perplexity',
      reason: 'SCORECARD_PERPLEXITY_ENABLED is on, but this build still skips Perplexity to stay under the cost cap unless a dedicated DataForSEO path is added and priced.',
    })
  } else {
    degradations.push({
      item: 'Perplexity answers',
      reason: 'Skipped. The live 3.0 used DataForSEO ai_optimization/perplexity/llm_responses/live (~$0.006 each). Leave SCORECARD_PERPLEXITY_ENABLED off unless Jason has OK’d that spend.',
    })
  }
  for (const q of keywords.buyerQuestions.slice(0, 4)) {
    aiCards.push(uncheckedCard('perplexity', q, 'buyer'))
  }
  aiCards.push(uncheckedCard('perplexity', keywords.brandQuestion, 'brand'))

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

  // Backlinks summary is unused: competitorMedian stays null so Domain authority is n/a.
  if (findings.organicRank.value.keywords.length === 0) {
    const ranked = await client.post('dataforseo_labs/google/ranked_keywords/live', [
      { target: websiteLabel, language_code: 'en', limit: 10 },
    ])
    if (ranked) {
      const items = (readPath(ranked, ['tasks', '0', 'result', '0', 'items']) as unknown[]) ?? []
      if (items.length) {
        findings.servicePages = finding(Math.min(items.length, 10), 'dataforseo:labs', now)
      }
    }
  }

  if (htmlSite) {
    const hrefs = htmlSite.finalUrl
    const pageGuess = countServicePages(htmlSite)
    if (findings.servicePages.value == null) {
      findings.servicePages = finding(pageGuess, 'html:hrefs', now, 'low', hrefs)
    }
  }

  const paid = findings.tracking.value?.includes('Google Ads') ?? null
  findings.paidAds = finding(paid, htmlSite ? 'html:tags' : 'not-checked', now, 'low')

  let scores = scoreUltimate(findings)
  applyNaPostfixes(scores.details, findings, mapsByKeyword.length === 0, mapsGrid.keywords.length === 0)
  scores = rescoreDetails(scores.details)

  const v3Findings = buildFindings({
    findings,
    ai: aiCards,
    mapsGrid,
    site: htmlSite,
    businessName,
    measuredAtLabel: ptStamp(now),
  })
  const buyerAi = aiCards.filter((a) => a.kind === 'buyer' && a.checked)
  const totalCost = client.totalCost
  const costLogSum = client.log.reduce((sum, entry) => sum + (entry.cost ?? 0), 0)
  
  if (Math.abs(totalCost - costLogSum) > 0.001) {
    console.warn('[scorecard-autoflow] cost mismatch', {
      leadId: input.leadId,
      clientTotalCost: totalCost,
      costLogSum,
      diff: Math.abs(totalCost - costLogSum),
    })
  }

  console.log('[scorecard-autoflow] cost summary', {
    leadId: input.leadId,
    totalCost,
    costLogSum,
    okCalls: client.log.filter((e) => e.ok).length,
    failedCalls: client.log.filter((e) => !e.ok && !e.skipped).length,
    skippedCalls: client.log.filter((e) => e.skipped).length,
  })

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
    verdict: buildVerdict({ businessName, findings, ai: aiCards, site: htmlSite }),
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
      primaryLeak: v3Findings[0]?.title ?? buildVerdict({ businessName, findings, ai: aiCards, site: htmlSite }),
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
    costUsd: totalCost,
    costLog: client.log,
    pulls: client.getPulls(),
    notCheckedYet: collectNotChecked(scores.details, aiCards, directories, degradations),
    degradations,
    brandColor: site?.themeColor && /^#?[0-9a-f]{3,8}$/i.test(site.themeColor) ? site.themeColor : '#1F6A96',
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
  // This rubric combines TLS and redirect checks. Unknown evidence must not
  // become false (or pass); a certificate failure remains a measured failure.
  const ssl = site.sslValid === false ? false : site.sslValid === true ? site.httpsRedirect : null
  if (ssl !== null) findings.sslValid = finding(ssl, 'https-fetch', now, 'high')
  if (!site.htmlAvailable) return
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
  now: string
): Promise<AiCard> {
  const endpoint =
    engine === 'chatgpt'
      ? 'ai_optimization/chat_gpt/llm_scraper/live/advanced'
      : 'ai_optimization/gemini/llm_scraper/live/advanced'
  const raw = await client.post(endpoint, [
    { keyword: prompt, location_name: loc, language_code: 'en' },
  ])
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
  gbpExists: boolean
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
      const q = `site:${dir.domain} "${businessName}"${city ? ` ${city}` : ''}`
      const raw = await client.post('serp/google/organic/live/advanced', [
        { keyword: q, location_name: loc, language_code: 'en', depth: 10 },
      ])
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
  keyword: string,
  lat: number | null,
  lng: number | null,
  businessName: string,
  domain: string
): Promise<{ keywords: MapsGridKeyword[] }> {
  if (lat == null || lng == null) return { keywords: [] }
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
  if (!client.canAfford('serp/google/maps/live/advanced', 25)) {
    client.skip('serp/google/maps/live/advanced', '5x5 grid skipped: over cost cap')
    return { keywords: [] }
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
    batches.map((batch) =>
      client.post(
        'serp/google/maps/live/advanced',
        batch.map((p) => ({
          keyword,
          location_coordinate: `${p.la.toFixed(6)},${p.ln.toFixed(6)},13z`,
          language_code: 'en',
          depth: 20,
          device: 'desktop',
          os: 'windows',
        }))
      )
    )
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
    keywords: [
      {
        keyword,
        points: 25,
        foundPoints,
        leader,
        leaderPoints,
        grid,
      },
    ],
  }
}

async function pullSpeed(
  websiteUrl: string,
  fetchImpl: typeof fetch,
  client: DataForSeoClient,
  now: string,
  findings: ScorecardFindings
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
    return { mobileScore: mobile, desktopScore: null, lcpMs: null, cls: null, source: 'DataForSEO Lighthouse' }
  }

  return { mobileScore: null, desktopScore: null, lcpMs: null, cls: null, source: null }
}

function applyNaPostfixes(
  details: import('../types').ScorecardScores['details'],
  findings: ScorecardFindings,
  mapsSkipped: boolean,
  gridSkipped: boolean
) {
  if (findings.gbpPosts.value === null) setCheckNa(details, 'googleBusinessProfile', 'Posts (last 30 days)')
  if (findings.competitors.length === 0) {
    setCheckNa(details, 'reviews', 'Review count vs market')
  }
  if (findings.ownerResponseRate.source === 'not-checked' || findings.reviewCount.value.count === 0) {
    setCheckNa(details, 'reviews', 'Owner response rate')
  }
  if (findings.reviewVelocity.source === 'not-checked' || findings.reviewVelocity.value.competitorMedian === 0) {
    setCheckNa(details, 'reviews', 'New reviews (90 days)')
  }
  if (findings.napConsistency.value.mismatches === null) {
    setCheckNa(details, 'localVisibility', 'NAP consistency')
  }
  if (mapsSkipped) setCheckNa(details, 'localVisibility', 'Map pack rank (avg)')
  if (gridSkipped) {
    /* grid is display-only; map pack may still be scored from top-20 */
  }
  if (findings.domainAuthority.value.competitorMedian === null) {
    setCheckNa(details, 'onlineFootprint', 'Domain authority')
  }
  if (findings.socialAccounts.value == null) {
    setCheckNa(details, 'onlineFootprint', 'Social accounts')
  }
  if (findings.techBasics.value.brokenLinks == null) {
    setCheckNa(details, 'websiteQuality', 'Tech basics (no broken links)')
  }
  if (findings.paidAds.value == null) setCheckNa(details, 'marketingSignals', 'Paid ads presence')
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
