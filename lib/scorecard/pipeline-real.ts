/**
 * Advanced Prop Tech sample scorecard, built only from the recorded responses in ./fixtures:
 * DataForSEO (Maps, search, AI answers, Google Business Profile, reviews, backlinks), our
 * website crawl, Lighthouse and DNS lookups. Nothing is fetched live, so every build shows
 * the same numbers.
 */

import { loadFixture } from './load-fixture'
import { plural, scoreUltimate } from './scoring'
import { compareNap, formatPhone, type NapComparison } from './nap'
import { parseEmailAuth } from './fetchers/dns'
import { aiOverviewAnswer, parseChatGPTResponse } from './parsers/dataforseo-ai'
import { parseGBPResponse } from './parsers/dataforseo-gbp'
import { averageMapRank, findMapsRank, isSameListing, mapsDepth, parseMapsResponse, topCompetitors } from './parsers/dataforseo-maps'
import { parseReviewsResponse } from './parsers/dataforseo-reviews'
import { directoryListingFound, findOrganicRank, organicDepth, parseOrganicSerp, parseRankedKeywords } from './parsers/dataforseo-serp'
import { parseLighthouse } from './parsers/lighthouse'
import { parseWebsiteCrawl, type SocialLink } from './parsers/website-crawl'
import type {
  CompetitorData,
  EmailAuthResult,
  Finding,
  ScorecardFindings,
  ScorecardScores,
  UltimateScorecardInput,
  UltimateScorecardResult,
} from './types'

const INPUT: UltimateScorecardInput = {
  businessName: 'Advanced Prop Tech, LLC',
  website: 'https://www.advancedproptech.com/',
  city: 'Atlanta',
  trade: 'Low-voltage contractor (access control, security cameras)',
  placeId: 'ChIJAQBQ-IEL9YgRzq_3OoJuVQc',
}

const AI_TARGET = { domain: 'advancedproptech.com', names: ['Advanced Prop Tech'] }
const SERVICES = ['access control', 'security camera', 'low voltage']

const FILES = {
  crawl: 'crawl-advanced-prop-tech_dd8c.json',
  lighthouseMobile: 'lighthouse-local-mobile-advanced-prop-tech_e9bf.json',
  hostedLighthouseMobile: 'dfs-lighthouse-mobile-advanced-prop-tech_69cf.json',
  gbp: 'gbp-advanced-prop-tech.json',
  reviews: 'reviews-advanced-prop-tech.json',
  competitorReviews: [
    'reviews-security-one-services.json',
    'reviews-true-protection.json',
    'reviews-electrician-atlanta.json',
  ],
  // The top 3 competitors come from the first search
  maps: [
    'maps_live_advanced__access_control_installation_7d8d.json',
    'maps_live_advanced__security_camera_installation_fc8b.json',
    'maps_live_advanced__commercial_low_voltage_contractor_984e.json',
  ],
  organic: [
    'serp-access-control-atlanta.json',
    'serp-best-access-control-atlanta.json',
    'serp-cctv-atlanta.json',
    'organic_live_advanced_loadAIO__security_camera_installation_9611.json',
  ],
  chatgpt: [
    'ai_chatgpt_llm_responses_live__best_access_control_installer_atlanta_4b01.json',
    'ai_chatgpt_llm_responses_live__best_commercial_low_voltage_apartments_atlanta_1277.json',
  ],
  rankedKeywords: 'labs_ranked_keywords_live__advancedproptech.com_b0f2.json',
  backlinks: 'backlinks_summary_live__advancedproptech.com_eca0.json',
  dns: 'dns-advancedproptech.com.json',
}

const DIRECTORIES = [
  { name: 'Yelp', domain: 'yelp.com', file: 'organic_live_advanced__site_yelp_advanced_prop_tech_2ffb.json' },
  { name: 'BBB', domain: 'bbb.org', file: 'organic_live_advanced__site_bbb_advanced_prop_tech_d219.json' },
  { name: 'Angi', domain: 'angi.com', file: 'organic_live_advanced__site_angi_advanced_prop_tech_4a18.json' },
  { name: 'Nextdoor', domain: 'nextdoor.com', file: 'organic_live_advanced__site_nextdoor_advanced_prop_tech_0030.json' },
]
const DIRECTORIES_NOT_CHECKED = ['Facebook', 'Apple Maps', 'Bing Places']

const SOCIAL_LABELS: Record<string, string> = {
  facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X', youtube: 'YouTube', tiktok: 'TikTok',
}

export function runAdvancedPropTechScorecard(): UltimateScorecardResult {
  const crawlRaw = loadFixture(FILES.crawl)
  const crawl = parseWebsiteCrawl(crawlRaw)
  const crawledAt = iso(crawl.recordedAt)

  const lighthouse = parseLighthouse(loadFixture(FILES.lighthouseMobile))
  const hostedLighthouse = parseLighthouse(loadFixture(FILES.hostedLighthouseMobile))

  const gbp = parseGBPResponse(loadFixture(FILES.gbp))
  const listing = { cid: gbp.cid, placeId: gbp.placeId ?? INPUT.placeId }
  const gbpAt = iso(gbp.fetchedAt)
  const runYear = new Date(gbpAt).getUTCFullYear()

  const reviews = parseReviewsResponse(loadFixture(FILES.reviews))
  const competitorReviews = FILES.competitorReviews.map(f => parseReviewsResponse(loadFixture(f)))
  const reviewsAt = latest([reviews.asOf, ...competitorReviews.map(r => r.asOf)])

  const maps = FILES.maps.map(f => parseMapsResponse(loadFixture(f)))
  const mapsAt = latest(maps.map(m => m.datetime))
  const mapRanks = maps.map(m => ({ keyword: m.keyword, rank: findMapsRank(m, listing) }))
  const mapsChecked = Math.min(...maps.map(mapsDepth))

  const competitors: CompetitorData[] = topCompetitors(maps[0], listing).map(c => {
    const r = competitorReviews.find(cr => isSameListing({ cid: cr.cid, placeId: cr.placeId }, c)) ?? null
    return {
      rank: c.rank,
      placeId: c.placeId,
      name: c.name,
      rating: c.rating,
      reviewCount: c.reviewCount,
      reviewVelocity90d: r?.reviewsLast90Days ?? null,
      ownerResponseRate: r?.ownerReplyRate ?? null,
      reviewsSampled: r?.reviews.length ?? 0,
      repliesFound: r?.repliesFound ?? 0,
      newestReview: r?.newestReview ?? null,
      photos: c.photos,
      hasBooking: null,
      hasChat: null,
      psiScore: null,
    }
  })

  const serps = FILES.organic.map(f => parseOrganicSerp(loadFixture(f)))
  const serpsAt = latest(serps.map(s => s.datetime))
  const organicRanks = serps.map(s => ({ keyword: s.keyword, rank: findOrganicRank(s, AI_TARGET.domain) }))
  const rankedKeywords = parseRankedKeywords(loadFixture(FILES.rankedKeywords))

  const aiAnswers = [
    ...serps.map(s => ({ source: 'google_ai_overview' as const, answer: aiOverviewAnswer(s, AI_TARGET) })),
    ...FILES.chatgpt.map(f => ({ source: 'openai' as const, answer: parseChatGPTResponse(loadFixture(f), AI_TARGET) })),
  ]

  const directories = DIRECTORIES.map(d => {
    const serp = parseOrganicSerp(loadFixture(d.file))
    return { name: d.name, datetime: serp.datetime, found: directoryListingFound(serp, d.domain, AI_TARGET.names[0]) }
  })

  const backlinksRaw = loadFixture(FILES.backlinks)
  const referringDomains: number | null = backlinksRaw?.tasks?.[0]?.result?.[0]?.referring_domains ?? null

  const dns = loadFixture(FILES.dns)
  const emailAuth = parseEmailAuth(dns.domain, dns.queries)

  const napSources = [
    { source: 'website', ...crawl.nap },
    { source: 'Google listing', name: gbp.name, address: gbp.address, phone: gbp.phone },
  ]
  const nap = compareNap(napSources)

  const contactPage = crawl.livePages.find(p => p.url === crawl.contactForm.page)?.label ?? 'Contact'
  const visibleSocial = crawl.socialLinks.filter(l => l.visible && !l.adminUrl)

  const findings: ScorecardFindings = {
    // A. Job Capture
    tapToCall: finding(crawl.tapToCall, 'Website crawl', crawledAt, {
      evidenceUrl: crawl.finalUrl,
      note: crawl.tapToCall
        ? 'Phone number is a tap-to-call link'
        : crawl.phoneOnSite
          ? `Phone number ${crawl.phoneOnSite} is plain text, not a tap-to-call link`
          : 'No phone number on the site',
    }),
    bookingForm: finding(
      crawl.contactForm.present && crawl.booking ? 'form_and_booking'
        : crawl.contactForm.present || crawl.booking ? 'form_only' : 'none',
      'Website crawl', crawledAt, {
        evidenceUrl: crawl.contactForm.page ?? crawl.finalUrl,
        note: [
          !crawl.contactForm.present ? 'No contact or quote form'
            : crawl.contactForm.onHomepage ? 'Contact form on the home page'
              : `Contact form on the ${contactPage} page only (not on the home page)`,
          crawl.booking ? 'online booking' : 'no online booking',
        ].join('; '),
      }),
    chatWidget: finding(crawl.chat, 'Website crawl', crawledAt, {
      evidenceUrl: crawl.finalUrl,
      note: crawl.chat ? 'Chat bubble on the site (reply speed not tested)' : 'No chat or text widget',
    }),
    clearOffer: finding(null, 'Website crawl', crawledAt, {
      evidenceUrl: crawl.finalUrl,
      note: 'Not checked yet: the headline and top button weren’t captured' + titleNote(crawl.homeTitle),
    }),

    // B. Website Quality
    mobilePerformance: finding(lighthouse.performance, 'Lighthouse (mobile lab test)', iso(lighthouse.fetchTime), {
      evidenceUrl: crawl.finalUrl,
      confidence: 'medium',
      note: hostedLighthouse.error === 'INSECURE_DOCUMENT_REQUEST'
        ? 'lab test run past the certificate warning; a hosted speed test couldn’t load the page'
        : undefined,
    }),
    coreWebVitals: finding(
      lighthouse.lcpMs === null && lighthouse.cls === null ? null : { lcp: lighthouse.lcpMs, inp: lighthouse.inpMs, cls: lighthouse.cls },
      'Lighthouse (mobile lab test)', iso(lighthouse.fetchTime), { evidenceUrl: crawl.finalUrl, confidence: 'medium' }),
    sslValid: finding(crawl.ssl.valid, 'Website crawl (TLS certificate)', crawledAt, {
      evidenceUrl: crawl.finalUrl,
      note: crawl.ssl.valid ? 'Valid certificate' : sslNote(crawl.ssl.expiresAt, crawledAt),
    }),
    mobileFriendly: finding(
      lighthouse.viewport === null ? null : lighthouse.viewport && lighthouse.legibleText !== false,
      'Lighthouse (mobile lab test)', iso(lighthouse.fetchTime), { evidenceUrl: crawl.finalUrl }),
    techBasics: finding({ cms: crawl.cms, brokenLinks: null }, 'Website crawl', crawledAt),

    // C. Google Business Profile
    gbpExists: finding(gbp.exists ? (gbp.isClaimed ? 'claimed' : 'unclaimed') : 'none', 'Google Business Profile', gbpAt, {
      evidenceUrl: gbp.cid ? `https://www.google.com/maps?cid=${gbp.cid}` : undefined,
    }),
    gbpCategories: finding({ primary: gbp.categories[0] ?? null, secondary: gbp.categories.slice(1) }, 'Google Business Profile', gbpAt),
    gbpHours: finding(gbp.hasHours, 'Google Business Profile', gbpAt),
    gbpPhotos: finding(gbp.photos, 'Google Business Profile', gbpAt),
    gbpPosts: finding(null, 'Google Business Profile', gbpAt),
    gbpDetails: finding({
      description: !!gbp.description,
      website: !!gbp.website,
      services: gbp.services.length > 0,
    }, 'Google Business Profile', gbpAt),

    // D. Reviews
    reviewCount: finding({
      count: reviews.totalReviews,
      competitorMedian: median(competitors.map(c => c.reviewCount)),
      competitorCounts: competitors.map(c => c.reviewCount),
    }, 'Google reviews + Maps', reviewsAt),
    starRating: finding(reviews.rating ?? gbp.rating, 'Google reviews', iso(reviews.asOf)),
    reviewVelocity: finding({
      last90Days: reviews.reviewsLast90Days,
      competitorMedian: median(competitors.map(c => c.reviewVelocity90d).filter((v): v is number => v !== null)),
    }, 'Google reviews', reviewsAt),
    ownerResponseRate: finding(reviews.ownerReplyRate, 'Google reviews', iso(reviews.asOf)),

    // E. Local Visibility
    mapPackRank: finding({
      keywords: mapRanks,
      avgRank: averageMapRank(mapRanks.map(r => r.rank), mapsChecked),
      checkedDepth: mapsChecked,
    }, 'Google Maps', mapsAt),
    organicRank: finding({
      keywords: organicRanks,
      hasTop10: organicRanks.some(r => r.rank !== null && r.rank <= 10),
      hasTop20: organicRanks.some(r => r.rank !== null && r.rank <= 20),
      checkedDepth: Math.min(...serps.map(organicDepth)),
    }, 'Google search', serpsAt, {
      note: rankedKeywords.length > 0
        ? `Across the US it shows up for ${plural(rankedKeywords.length, 'search')}, best #${rankedKeywords[0].rank} for “${rankedKeywords[0].keyword}”`
        : undefined,
    }),
    napConsistency: finding({
      sources: napSources,
      mismatches: nap.compared.length > 0 ? nap.mismatches : null,
    }, 'Website crawl + Google Business Profile', latest([crawledAt, gbpAt]), { note: napNote(nap) }),
    servicePages: finding(crawl.servicePages.length, 'Website crawl', crawledAt, {
      note: crawl.servicePages.length === 0
        ? `No service or service-area pages. The site has ${plural(crawl.livePages.length, 'page')}: ${crawl.livePages.map(p => p.label).join(', ')}`
        : undefined,
    }),

    // F. Online Footprint
    citations: finding({
      checked: directories.map(d => d.name),
      found: directories.filter(d => d.found).map(d => d.name),
      total: directories.filter(d => d.found).length,
      notChecked: DIRECTORIES_NOT_CHECKED,
    }, 'Google site: searches', latest(directories.map(d => d.datetime))),
    socialAccounts: finding({
      accounts: visibleSocial.map(l => ({ platform: SOCIAL_LABELS[l.platform] ?? l.platform, url: l.url, lastPost: null })),
      activeCount: null,
    }, 'Website crawl', crawledAt, { note: socialNote(crawl.socialLinks) }),
    schemaMarkup: finding(crawl.localBusinessSchema, 'Website crawl', crawledAt, {
      evidenceUrl: crawl.finalUrl,
      note: crawl.localBusinessSchema ? undefined : 'No local-business details (address, phone, hours) in the page code',
    }),
    domainAuthority: finding({ domains: referringDomains, competitorMedian: null }, 'Backlinks', taskCreatedAt(backlinksRaw, runYear)),

    // H. AI Visibility
    aiVisibility: finding({
      mentions: aiAnswers.map(({ source, answer }) => ({
        source,
        query: answer.query,
        mentioned: answer.mentioned,
        ...(source === 'google_ai_overview' ? { aiOverviewShown: answer.answerShown } : {}),
        businessesNamed: answer.businessesNamed,
      })),
      totalMentions: aiAnswers.filter(a => a.answer.mentioned).length,
    }, 'Google AI Overviews + ChatGPT', latest(aiAnswers.map(a => a.answer.datetime))),

    // G. Marketing
    emailAuth: finding(emailAuth, 'DNS lookups', iso(dns.recorded_at), { note: emailAuth ? emailNote(emailAuth) : undefined }),
    tracking: finding(crawl.trackers, 'Website crawl', crawledAt, { note: trackingNote(crawl.trackers) }),
    paidAds: finding(null, 'Not searched', crawledAt, { note: 'Not checked yet: we haven’t searched Google’s or Meta’s ad listings' }),

    competitors,
  }

  const scores = scoreUltimate(findings)

  return {
    input: INPUT,
    findings,
    scores,
    primaryLeak: primaryLeak(findings, scores),
    competitors,
    competitorKeyword: maps[0].keyword,
    rubricVersion: 'v2-phase1',
  }
}

function primaryLeak(f: ScorecardFindings, scores: ScorecardScores): string {
  const ai = scores.details.aiVisibility
  if (ai.score === 0 && ai.measuredMax > 0) {
    return 'Not named when people ask ChatGPT or Google’s AI for companies like yours'
  }
  if (f.gbpExists.value !== 'claimed') {
    return f.gbpExists.value === 'unclaimed'
      ? 'Your Google listing exists, but nobody has claimed it'
      : 'No Google Business Profile, so you’re missing from Google Maps'
  }
  if (f.mapPackRank.value.avgRank === null || f.mapPackRank.value.avgRank > 10) {
    return 'Not in the Google Maps top 10 for your main services'
  }
  const { count, competitorMedian } = f.reviewCount.value
  if (competitorMedian !== null && count < competitorMedian * 0.5) {
    return 'The top 3 have far more reviews, so they look safer to call'
  }
  return 'Room to turn more of your online visits into booked jobs'
}

function finding<T>(
  value: T,
  source: string,
  fetchedAt: string,
  extra: Partial<Pick<Finding<T>, 'evidenceUrl' | 'confidence' | 'note'>> = {}
): Finding<T> {
  const { evidenceUrl, confidence = 'high', note } = extra
  return {
    value,
    source,
    fetchedAt,
    confidence,
    ...(evidenceUrl ? { evidenceUrl } : {}),
    ...(note ? { note } : {}),
  }
}

function iso(datetime: string | null): string {
  const t = datetime ? new Date(datetime).getTime() : NaN
  if (Number.isNaN(t)) throw new Error(`Fixture is missing a valid timestamp: ${datetime}`)
  return new Date(t).toISOString()
}

function latest(datetimes: Array<string | null>): string {
  return new Date(Math.max(...datetimes.map(d => new Date(iso(d)).getTime()))).toISOString()
}

/**
 * For responses without a datetime: DataForSEO task ids start with the task's UTC creation
 * time as MMDDHHMM. The id has no year, so it comes from a timestamped response in the same run.
 */
function taskCreatedAt(response: any, year: number): string {
  const match = String(response?.tasks?.[0]?.id ?? '').match(/^(\d{2})(\d{2})(\d{2})(\d{2})-/)
  if (!match) throw new Error('DataForSEO task id has no timestamp prefix')
  const [, month, day, hour, minute] = match.map(Number)
  return new Date(Date.UTC(year, month - 1, day, hour, minute)).toISOString()
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

function titleNote(title: string | null): string {
  if (!title) return ''
  const lower = title.toLowerCase()
  const namesServiceOrCity = [INPUT.city, ...SERVICES].some(t => lower.includes(t.toLowerCase()))
  return namesServiceOrCity ? '' : `. The home page title (“${title}”) names no service or city`
}

function sslNote(expiresAt: string | null, checkedAt: string): string {
  return expiresAt && new Date(expiresAt) < new Date(checkedAt)
    ? `Certificate expired ${formatDate(expiresAt)}; browsers warn “Your connection is not private”`
    : 'Certificate is not valid; browsers show a security warning'
}

function napNote(nap: NapComparison): string | undefined {
  if (nap.compared.length === 0) return undefined
  const matched = nap.compared.filter(field => !nap.differences.some(d => d.field === field))
  if (nap.differences.length === 0) return `${capitalize(matched.join(', '))} match`
  const differ = nap.differences.map(d => {
    const values = d.values.map(v => `${v.source} ${d.field === 'phone' ? formatPhone(v.value) : v.value}`)
    return `${capitalize(d.field)} differs: ${values.join(' vs. ')}`
  })
  return [...differ, ...(matched.length > 0 ? [`${matched.join(' and ')} match`] : [])].join(' · ')
}

function socialNote(links: SocialLink[]): string {
  const usable = links.filter(l => l.visible && !l.adminUrl)
  if (usable.length > 0) {
    return `Not checked yet: posting activity on ${usable.map(l => SOCIAL_LABELS[l.platform] ?? l.platform).join(', ')} wasn’t checked`
  }
  const unusable = links.map(l =>
    `${SOCIAL_LABELS[l.platform] ?? l.platform} is ${l.visible ? 'linked' : 'only in hidden page code'}` +
    (l.adminUrl ? ', as an admin link the public can’t open' : ''))
  return 'Not checked yet. The website links to no social accounts' + (unusable.length > 0 ? ` (${unusable.join('; ')})` : '')
}

function emailNote(auth: EmailAuthResult): string {
  const provider = auth.mailProvider ? ` for your ${auth.mailProvider} email` : ''
  const spf = auth.spf
    ? `SPF is set up${provider}`
    : auth.spfRecord ? `SPF doesn’t cover${provider || ' your mail servers'}` : 'No SPF record'
  return `${spf} · ${auth.dmarc ? 'DMARC is set up' : 'no DMARC record'}`
}

function trackingNote(trackers: string[]): string {
  if (trackers.length === 0) return 'No analytics, ad pixels or call tracking found'
  const missing = [
    !trackers.some(t => t === 'Meta Pixel' || t === 'Google Ads tag') ? 'ad pixels' : null,
    !trackers.includes('Call tracking') ? 'call tracking' : null,
  ].filter(Boolean)
  return `Found ${trackers.join(', ')}` + (missing.length > 0 ? `; no ${missing.join(' or ')}` : '')
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}
