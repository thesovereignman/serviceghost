import type { ScorecardFindings } from '../types'
import type { ParsedReviewsResult } from '../parsers/dataforseo-reviews'
import type { V2ScorecardRecord } from '../v2-data-loader'
import {
  V3_DIRECTORIES,
  V3_RUBRIC_VERSION,
  V3_SCHEMA_VERSION,
  checkByKey,
  type DirectoryRowStatus,
  type V3CheckDef,
} from './catalog'
import {
  collectLighthouse,
  collectMapsTop10,
  collectReviewExamples,
  collectTracking,
  contrastText,
  daysBetween,
  volumeBadge,
  type CrawlFacts,
} from './collectors'
import { scoreV3 } from './scoring'
import type {
  V3CheckResult,
  V3DirectoryRow,
  V3Finding,
  V3LighthouseHealth,
  V3MapsTopRow,
  V3Receipt,
  V3ScorecardRecord,
} from './types'

export interface V3BuildExtras {
  crawlFacts?: CrawlFacts
  homeHtml?: string
  lighthouseMobile?: unknown
  lighthouseDesktop?: unknown
  mapsByKeyword?: Record<string, unknown>
  gbp?: {
    isClaimed?: boolean
    workTime?: unknown
    address?: string | null
    phone?: string | null
    website?: string | null
    categories?: string[]
    photos?: number
    qaCount?: number | null
    bookOnline?: boolean
    coverPhotoUrl?: string | null
    logoUrl?: string | null
    mapsUrl?: string | null
    lat?: number | null
    lng?: number | null
  }
  reviewsOwn?: ParsedReviewsResult | null
  reviewsCompetitors?: Array<ParsedReviewsResult & { sourceName: string }>
  brand?: {
    primary?: string
    logoUrl?: string | null
    logoMarkUrl?: string | null
    faviconUrl?: string | null
  }
  sslNotAfter?: string | null
}

const CTA = 'Book 15 min'

function defResult(
  key: string,
  earned: number,
  status: V3CheckResult['status'],
  note: string,
  receipt?: V3Receipt,
): V3CheckResult {
  const d = checkByKey(key)
  return {
    id: d.id,
    key: d.key,
    name: d.name,
    category: d.category,
    points: d.points,
    earned: status === 'n/a' || status === 'blocked' ? 0 : earned,
    status,
    collection: d.collection,
    note,
    receipt,
  }
}

function stubFromDef(d: V3CheckDef, fallback: string): V3CheckResult {
  const blocked = d.collection === 'blocked'
  return defResult(
    d.key,
    0,
    blocked ? 'blocked' : 'n/a',
    d.blockedReason ?? fallback,
  )
}

function mentionPoints(count: number, full: number): { earned: number; status: 'pass' | 'warn' | 'fail' } {
  if (count >= 2) return { earned: full, status: 'pass' }
  if (count === 1) return { earned: Math.max(1, Math.round(full * 0.45)), status: 'warn' }
  return { earned: 0, status: 'fail' }
}

function speedPoints(score: number | null, max: number): { earned: number; status: 'pass' | 'warn' | 'fail' | 'n/a' } {
  if (score == null) return { earned: 0, status: 'n/a' }
  if (score >= 90) return { earned: max, status: 'pass' }
  if (score >= 70) return { earned: Math.max(1, max - 1), status: 'warn' }
  if (score >= 50) return { earned: max >= 3 ? 1 : 0, status: 'warn' }
  return { earned: 0, status: 'fail' }
}

function cwvPoints(passed: number | null, max: number): { earned: number; status: 'pass' | 'warn' | 'fail' | 'n/a' } {
  if (passed == null) return { earned: 0, status: 'n/a' }
  if (passed >= 3) return { earned: max, status: 'pass' }
  if (passed === 2) return { earned: Math.max(1, max - 1), status: 'warn' }
  if (passed === 1) return { earned: 1, status: 'warn' }
  return { earned: 0, status: 'fail' }
}

function note(v2: V2ScorecardRecord, cat: string, name: string, fallback: string): string {
  return v2.checkNotes[`${cat}::${name}`] ?? fallback
}

export function buildV3FromV2(v2: V2ScorecardRecord, extras: V3BuildExtras = {}): V3ScorecardRecord {
  const f: ScorecardFindings = v2.result.findings
  const tracking = collectTracking(extras.crawlFacts, extras.homeHtml)
  const lhMobile = collectLighthouse(extras.lighthouseMobile as never, 'mobile')
  const lhDesktop = collectLighthouse(extras.lighthouseDesktop as never, 'desktop')
  const fetchedAt = v2.capturedAt
  const rec = (source: string, query?: string): V3Receipt => ({ source, query, fetchedAt })

  const buyer = v2.ai.answers.filter(a => a.kind === 'buyer')
  const byEngine = (engine: string) => buyer.filter(a => a.engine === engine)
  const aio = byEngine('Google AI Overview')
  const gpt = byEngine('ChatGPT')
  const gem = byEngine('Gemini')
  const pplx = byEngine('Perplexity')

  const sslExpiredOn = extras.sslNotAfter?.slice(0, 10)
    ?? extras.crawlFacts?.ssl_https?.value?.not_after?.slice(0, 10)
    ?? null
  const sslDays = sslExpiredOn ? daysBetween(sslExpiredOn, v2.capturedAt) : null

  const websiteNap = f.napConsistency.value.sources.find(s => /website/i.test(s.source))
  const gbpNap = f.napConsistency.value.sources.find(s => /google/i.test(s.source))
  const siteName = websiteNap?.name ?? v2.business.name
  const siteAddress = websiteNap?.address ?? ''
  const sitePhone = websiteNap?.phone ?? ''
  const gbpAddress = extras.gbp?.address ?? gbpNap?.address ?? ''
  const gbpPhone = extras.gbp?.phone ?? gbpNap?.phone ?? ''
  const napMismatches: string[] = []
  if (sitePhone && gbpPhone && digits(sitePhone) !== digits(gbpPhone)) {
    napMismatches.push(`Website ${sitePhone} vs Google ${gbpPhone}`)
  }
  if (siteAddress && gbpAddress && !normalizeAddr(gbpAddress).includes('suite') && /suite/i.test(siteAddress)) {
    napMismatches.push('Google profile leaves out the suite')
  }
  const namePct = namesClose(siteName, gbpNap?.name ?? extras.gbp?.address ?? v2.business.name) ? 100 : 60
  const addressPct = napMismatches.some(m => /suite/i.test(m)) ? 70 : siteAddress && gbpAddress ? 100 : 0
  const phonePct = sitePhone && gbpPhone && digits(sitePhone) === digits(gbpPhone) ? 100 : 0

  const dirs = buildDirectories(v2, Boolean(f.gbpExists.value !== 'none'))
  const listedWeight = dirs.reduce((sum, d) => {
    if (d.status === 'not_checked' || d.status === 'blocked') return sum
    const w = d.big ? 2 : 1
    return sum + (d.status === 'match' || d.status === 'partial' ? w : 0)
  }, 0)
  const possibleWeight = dirs.reduce((sum, d) => {
    if (d.status === 'not_checked' || d.status === 'blocked') return sum
    return sum + (d.big ? 2 : 1)
  }, 0)

  const ownReviews = extras.reviewsOwn
  const ownExamples = ownReviews
    ? collectReviewExamples(ownReviews, v2.business.name)
    : null
  const competitorExamples = (extras.reviewsCompetitors ?? []).flatMap(p =>
    collectReviewExamples(p, p.sourceName).positive,
  ).slice(0, 2)

  const checks: V3CheckResult[] = []

  const aioPts = mentionPoints(aio.filter(a => a.mentioned).length, 9)
  checks.push(defResult('ai.google_aio', aioPts.earned, aioPts.status,
    `${aio.filter(a => a.mentioned).length} of ${aio.length || 3} buyer searches named you in Google's AI answers.`,
    rec('dataforseo:serp ai_overview')))
  const gptPts = mentionPoints(gpt.filter(a => a.mentioned).length, 3)
  checks.push(defResult('ai.chatgpt', gptPts.earned, gptPts.status,
    `${gpt.filter(a => a.mentioned).length} of ${gpt.length} ChatGPT buyer answers named you.`,
    rec('dataforseo / treg: ChatGPT')))
  const gemPts = mentionPoints(gem.filter(a => a.mentioned).length, 3)
  checks.push(defResult('ai.gemini', gemPts.earned, gemPts.status,
    `${gem.filter(a => a.mentioned).length} of ${gem.length} Gemini buyer answers named you.`,
    rec('dataforseo / treg: Gemini')))
  const pplxPts = mentionPoints(pplx.filter(a => a.mentioned).length, 3)
  checks.push(defResult('ai.perplexity', pplxPts.earned, pplxPts.status,
    `${pplx.filter(a => a.mentioned).length} of ${pplx.length} Perplexity buyer answers named you.`,
    rec('treg: Perplexity')))
  checks.push(defResult('ai.brand_question', 0, 'pass',
    v2.ai.answers.filter(a => a.kind === 'brand').map(a => `${a.engine}: ${a.mentioned ? 'named' : 'not named'}`).join('; ') || 'No brand questions stored.',
    rec('ai brand prompts')))
  checks.push(defResult('ai.named_instead', 0, 'pass',
    v2.ai.namedInstead.length ? v2.ai.namedInstead.map(n => `${n.name} (${n.answers})`).join(', ') : 'No competitors named in the stored answers.',
    rec('derived')))
  checks.push(defResult('ai.evidence_cards', 0, 'pass',
    'Evidence cards are rendered from stored answer text. Real UI screenshots stay off (ToS).',
    rec('derived')))

  const tap = f.tapToCall.value
  checks.push(defResult('capture.tap_to_call', tap ? 4 : 0, tap == null ? 'n/a' : tap ? 'pass' : 'fail',
    note(v2, 'jobCapture', 'Tap-to-call above the fold', tap ? 'Tap-to-call link is on the first phone screen.' : 'No tap-to-call link on the first phone screen.'),
    rec(f.tapToCall.source)))
  const form = f.bookingForm.value
  const formEarned = form === 'form_and_booking' ? 4 : form === 'form_only' ? 2 : form === 'buried' ? 1 : 0
  checks.push(defResult('capture.form', formEarned, form == null ? 'n/a' : form === 'form_and_booking' ? 'pass' : form === 'none' ? 'fail' : 'warn',
    note(v2, 'jobCapture', 'Quote/booking form', 'Quote or booking form check.'),
    rec(f.bookingForm.source)))
  const chat = f.chatWidget.value
  checks.push(defResult('capture.chat', chat ? 2 : 0, chat == null ? 'n/a' : chat ? 'pass' : 'fail',
    tracking.chatVendor
      ? `Chat widget present (${tracking.chatVendor}).`
      : note(v2, 'jobCapture', 'Chat/text widget', chat ? 'Chat widget present.' : 'No chat widget.'),
    rec(f.chatWidget.source)))
  checks.push(defResult('capture.text_enabled', 0, 'n/a',
    tracking.smsWidget
      ? 'The site has an SMS or “Text us” link. A Twilio lookup (not run) would confirm whether the business number can receive texts. We never send a test text.'
      : 'Not checked yet. A Twilio Lookup would say whether this number is likely to receive texts. We never send a test text.',
    rec('site crawl')))
  const cta = f.clearOffer.value
  const ctaEarned = cta === 'both' ? 3 : cta === 'one' ? 1 : 0
  checks.push(defResult('capture.cta', ctaEarned, cta == null ? 'n/a' : cta === 'both' ? 'pass' : cta === 'one' ? 'warn' : 'fail',
    note(v2, 'jobCapture', 'Clear offer + CTA', 'Offer and first-button check.'),
    rec(f.clearOffer.source)))
  checks.push(stubFromDef(checkByKey('capture.after_hours'), 'Not checked yet.'))
  checks.push(stubFromDef(checkByKey('capture.speed_to_lead'), 'Not checked yet.'))
  checks.push(stubFromDef(checkByKey('capture.phone_frame'), 'No stored phone capture in this run.'))

  const mobileScore = lhMobile?.performance ?? f.mobilePerformance.value
  const mobilePts = speedPoints(mobileScore, 3)
  checks.push(defResult('web.mobile_speed', mobilePts.earned, mobilePts.status,
    mobileScore == null ? 'Not checked yet.' : `Mobile Lighthouse performance ${mobileScore}/100${lhMobile?.loadTimeMs ? `, load ${seconds(lhMobile.loadTimeMs)}` : ''}.`,
    rec(f.mobilePerformance.source)))
  const deskScore = lhDesktop?.performance ?? null
  const deskPts = speedPoints(deskScore, 1)
  checks.push(defResult('web.desktop_speed', deskPts.earned, deskPts.status === 'warn' && deskScore != null && deskScore >= 70 ? 'pass' : deskPts.status,
    deskScore == null ? 'Not checked yet.' : `Desktop Lighthouse performance ${deskScore}/100${lhDesktop?.loadTimeMs ? `, load ${seconds(lhDesktop.loadTimeMs)}` : ''}.`,
    rec('lighthouse:local desktop')))
  const cwv = f.coreWebVitals.value
  const cwvPts = cwvPoints(cwv?.passed ?? null, 3)
  checks.push(defResult('web.cwv', cwvPts.earned, cwvPts.status,
    note(v2, 'websiteQuality', 'Core Web Vitals', 'Core Web Vitals from the Lighthouse run.'),
    rec(f.coreWebVitals.source)))
  const healthFail = (lhMobile?.shouldFix.length ?? 0) > 0
  checks.push(defResult('web.page_health', healthFail ? 0 : lhMobile ? 1 : 0, lhMobile ? (healthFail ? 'fail' : 'pass') : 'n/a',
    lhMobile
      ? `Mobile: ${lhMobile.shouldFix.length} should fix, ${lhMobile.consider.length} consider, ${lhMobile.passed.length} passed.`
      : 'Not checked yet.',
    rec('lighthouse audits')))
  const seo = lhMobile?.seo ?? lhDesktop?.seo ?? null
  checks.push(defResult('web.seo_score', seo == null ? 0 : seo >= 80 ? 1 : 0, seo == null ? 'n/a' : seo >= 80 ? 'pass' : 'fail',
    seo == null ? 'Not checked yet.' : `Lighthouse SEO score ${seo}/100.`,
    rec('lighthouse:seo')))
  const ssl = f.sslValid.value
  checks.push(defResult('web.ssl', ssl ? 2 : 0, ssl == null ? 'n/a' : ssl ? 'pass' : 'fail',
    note(v2, 'websiteQuality', 'SSL valid + HTTPS redirect', ssl ? 'Certificate is valid.' : 'Certificate is not valid.'),
    rec(f.sslValid.source)))
  const mobileOk = f.mobileFriendly.value
  checks.push(defResult('web.mobile_friendly', mobileOk ? 1 : 0, mobileOk == null ? 'n/a' : mobileOk ? 'pass' : 'fail',
    note(v2, 'websiteQuality', 'Mobile-friendly', 'Viewport / sideways-scroll check.'),
    rec(f.mobileFriendly.source)))
  checks.push(defResult('web.platform', 0, tracking.platform ? 'pass' : 'n/a',
    tracking.platform ? `Built with ${tracking.platform}${tracking.server ? ` on ${tracking.server}` : ''}. Shown as a fact, not scored.` : 'Platform not detected.',
    rec('homepage HTML / headers')))
  checks.push(stubFromDef(checkByKey('web.hosting'), tracking.server ? `Server header: ${tracking.server}. Hosting provider (ASN) not looked up this run.` : 'Not checked yet.'))
  checks.push(stubFromDef(checkByKey('web.homepage_capture'), 'No stored homepage capture in this run.'))

  const gbpState = f.gbpExists.value
  const gbpPts = gbpState === 'claimed' ? 4 : gbpState === 'unclaimed' ? 1 : 0
  checks.push(defResult('gbp.exists', gbpPts, gbpState === 'claimed' ? 'pass' : gbpState === 'unclaimed' ? 'warn' : 'fail',
    note(v2, 'googleBusinessProfile', 'GBP exists + claimed', 'Google profile claim check.'),
    rec(f.gbpExists.source)))
  const closed = extras.gbp?.workTime == null && gbpState === 'none'
  checks.push(defResult('gbp.active', 0, gbpState === 'none' ? 'fail' : 'pass',
    gbpState === 'none' ? 'No Google profile found.' : closed ? 'Hours missing; profile is still listed.' : 'Profile is listed and not marked closed.',
    rec(f.gbpExists.source)))
  const cats = f.gbpCategories.value
  const catPts = cats.primary && cats.secondary.length >= 2 ? 2 : cats.primary ? 1 : 0
  checks.push(defResult('gbp.categories', catPts, catPts === 2 ? 'pass' : catPts === 1 ? 'warn' : 'fail',
    note(v2, 'googleBusinessProfile', 'Categories match trade', 'Category check.'),
    rec(f.gbpCategories.source)))
  checks.push(defResult('gbp.hours', f.gbpHours.value ? 1 : 0, f.gbpHours.value ? 'pass' : 'fail',
    note(v2, 'googleBusinessProfile', 'Hours set', 'Hours check.'),
    rec(f.gbpHours.source)))
  const photos = f.gbpPhotos.value
  const photoPts = photos >= 25 ? 2 : photos >= 10 ? 1 : 0
  checks.push(defResult('gbp.photos', photoPts, photoPts === 2 ? 'pass' : photoPts === 1 ? 'warn' : 'fail',
    note(v2, 'googleBusinessProfile', 'Photos', `${photos} photos on the profile.`),
    rec(f.gbpPhotos.source)))
  const posts = f.gbpPosts.value
  checks.push(defResult('gbp.posts', posts === 'last_30' ? 1 : 0, posts == null ? 'n/a' : posts === 'last_30' ? 'pass' : 'fail',
    posts == null ? 'Not checked yet. Needs a posts pull.' : posts === 'last_30' ? 'Posted in the last 30 days.' : 'No posts in the last 30 days.',
    rec(f.gbpPosts.source)))
  const details = f.gbpDetails.value
  const detailsCount = [details.description, details.website, details.services].filter(Boolean).length
  checks.push(defResult('gbp.details', detailsCount >= 2 ? 1 : 0, detailsCount === 3 ? 'pass' : detailsCount >= 1 ? 'warn' : 'fail',
    note(v2, 'googleBusinessProfile', 'Description, website, services', 'Profile details.'),
    rec(f.gbpDetails.source)))
  const verifiedOk = phonePct === 100 && addressPct >= 90
  checks.push(defResult('gbp.verified_chips', verifiedOk ? 1 : 0, verifiedOk ? 'pass' : 'fail',
    verifiedOk ? 'Address and phone on Google match the website.' : `Address/phone do not match the website.${napMismatches.length ? ` ${napMismatches.join('. ')}.` : ''}`,
    rec('website vs Google profile')))
  checks.push(defResult('gbp.extras', 0, 'pass',
    `Q&A: ${extras.gbp?.qaCount ?? 'not in the pull'}. Book online: ${extras.gbp?.bookOnline ? 'yes' : 'no'}.`,
    rec(f.gbpExists.source)))
  checks.push(defResult('gbp.logo_cover', 0, extras.gbp?.coverPhotoUrl ? 'pass' : 'n/a',
    extras.gbp?.coverPhotoUrl ? 'Cover photo present on the Google profile.' : 'No logo on the Google profile.',
    rec(f.gbpExists.source)))
  checks.push(stubFromDef(checkByKey('gbp.capture'), 'Rendered as our own card. No Google screenshot.'))

  const count = f.reviewCount.value.count
  const median = f.reviewCount.value.competitorMedian
  const countPts = count >= median && median > 0 ? 3 : count >= median * 0.5 && median > 0 ? 1 : count > 0 ? 0 : 0
  checks.push(defResult('reviews.count', countPts, count >= median && median > 0 ? 'pass' : count > 0 ? 'warn' : 'fail',
    note(v2, 'reviews', 'Review count vs market', `${count} Google reviews.`),
    rec(f.reviewCount.source)))
  const rating = f.starRating.value
  const ratingPts = rating >= 4.7 ? 2 : rating >= 4.0 ? 1 : 0
  checks.push(defResult('reviews.rating', count === 0 ? 0 : ratingPts, count === 0 ? 'fail' : rating >= 4.7 ? 'pass' : rating >= 4.0 ? 'warn' : 'fail',
    note(v2, 'reviews', 'Star rating', count === 0 ? 'No star rating yet.' : `${rating} stars.`),
    rec(f.starRating.source)))
  const vel = f.reviewVelocity.value
  checks.push(defResult('reviews.velocity', vel.competitorMedian === 0 ? 0 : vel.last90Days >= vel.competitorMedian ? 2 : vel.last90Days > 0 ? 1 : 0,
    vel.competitorMedian === 0 ? 'n/a' : vel.last90Days >= vel.competitorMedian ? 'pass' : vel.last90Days > 0 ? 'warn' : 'fail',
    note(v2, 'reviews', 'New reviews (90 days)', '90-day review velocity.'),
    rec(f.reviewVelocity.source)))
  const reply = f.ownerResponseRate.value
  checks.push(defResult('reviews.reply_rate', count === 0 ? 0 : reply >= 0.8 ? 1 : 0,
    count === 0 ? 'n/a' : reply >= 0.8 ? 'pass' : 'fail',
    count === 0 ? 'No reviews to reply to yet.' : `Owner reply rate ${Math.round(reply * 100)}%.`,
    rec(f.ownerResponseRate.source)))
  checks.push(defResult('reviews.reply_time', 0, ownExamples?.replyTimeBand ? 'pass' : 'n/a',
    ownExamples?.replyTimeBand ? `Average reply time about ${ownExamples.replyTimeBand} (Google dates are approximate).` : 'No owner replies in the sample, so reply time is not checked yet.',
    rec('google reviews')))
  checks.push(stubFromDef(checkByKey('reviews.facebook'), 'Facebook reviews not checked (Meta ToS).'))
  checks.push(defResult('reviews.split', 0, count === 0 ? 'n/a' : 'pass',
    count === 0 ? 'No reviews to split.' : `${ownExamples?.split.positive ?? 0} positive (4–5★), ${ownExamples?.split.negative ?? 0} negative (1–2★) in the sample.`,
    rec('derived')))
  checks.push(defResult('reviews.stars', 0, count === 0 ? 'n/a' : 'pass',
    count === 0 ? 'No star breakdown.' : 'Star breakdown from the Google profile / review pull.',
    rec('google reviews')))
  checks.push(defResult('reviews.volume_badge', 0, 'pass', `Google volume: ${volumeBadge(count)}.`, rec('derived')))
  checks.push(defResult('reviews.unanswered', 0, count === 0 ? 'n/a' : 'pass',
    ownExamples?.unanswered.length ? `${ownExamples.unanswered.length} unanswered examples stored (initials only).` : 'No unanswered reviews in the sample.',
    rec('google reviews')))
  checks.push(defResult('reviews.positive_examples', 0, count === 0 ? 'n/a' : 'pass',
    ownExamples?.positive.length ? `${ownExamples.positive.length} positive examples stored.` : 'No positive reviews in the sample.',
    rec('google reviews')))
  checks.push(defResult('reviews.competitor_benchmark', 0, count === 0 ? 'pass' : 'n/a',
    count === 0 ? 'You have 0 Google reviews. Nearby shops in the Maps pack do.' : 'Not shown: you already have reviews.',
    rec('competitor reviews')))

  const mapAvg = f.mapPackRank.value.avgRank
  const gridFound = v2.mapsGrid.keywords.reduce((s, k) => s + k.foundPoints, 0)
  const gridPts = mapAvg == null || mapAvg > 20 ? 0 : mapAvg <= 3 ? 5 : mapAvg <= 10 ? 3 : 1
  checks.push(defResult('local.maps_grid', gridPts, gridPts === 5 ? 'pass' : gridPts >= 3 ? 'warn' : 'fail',
    note(v2, 'localVisibility', 'Map pack rank (avg)',
      gridFound === 0
        ? `Outside the top 20 at every point we stored (${v2.mapsGrid.keywords.map(k => k.points).join('+')} cells).`
        : `Found at ${gridFound} grid points.`),
    rec(f.mapPackRank.source)))
  checks.push(defResult('local.pin_top10', 0, Object.keys(extras.mapsByKeyword ?? {}).length ? 'pass' : 'n/a',
    Object.keys(extras.mapsByKeyword ?? {}).length
      ? 'Top 10 at the centre point of each keyword comes from the stored Maps pull. Other cells are rank-only this run.'
      : 'Top 10 per pin not stored.',
    rec('dataforseo:maps')))
  checks.push(defResult('local.keyword_score', 0, 'pass',
    v2.mapsGrid.keywords.map(k => `${k.keyword}: ${k.foundPoints}/${k.points}`).join('; '),
    rec('derived')))
  const org = f.organicRank.value
  const orgPts = org.hasTop10 ? 3 : org.hasTop20 ? 1 : 0
  checks.push(defResult('local.organic', orgPts, org.hasTop10 ? 'pass' : org.hasTop20 ? 'warn' : 'fail',
    note(v2, 'localVisibility', 'Organic rank', 'Organic keyword ranks.'),
    rec(f.organicRank.source)))
  const pages = f.servicePages.value
  checks.push(defResult('local.service_pages', pages != null && pages >= 5 ? 1 : 0, pages == null ? 'n/a' : pages >= 5 ? 'pass' : 'fail',
    pages == null ? 'Not checked yet.' : `${pages} service or city pages.`,
    rec(f.servicePages.source)))
  checks.push(stubFromDef(checkByKey('local.brand_search'), 'Not checked yet. Needs one brand SERP.'))
  checks.push(stubFromDef(checkByKey('local.real_map'), 'No Maps API key. Grid is drawn on our own tiles, not a Google screenshot.'))
  checks.push(stubFromDef(checkByKey('local.serp_capture'), 'Search screenshot skipped (ToS).'))

  const dirPts = possibleWeight <= 0 ? 0 : listedWeight >= 8 ? 3 : listedWeight >= 4 ? 2 : listedWeight >= 2 ? 1 : 0
  const checkedDirs = dirs.filter(d => d.status !== 'not_checked' && d.status !== 'blocked')
  const foundDirs = dirs.filter(d => d.status === 'match' || d.status === 'partial')
  checks.push(defResult('footprint.directories', possibleWeight === 0 ? 0 : dirPts, possibleWeight === 0 ? 'n/a' : dirPts >= 3 ? 'pass' : dirPts >= 1 ? 'warn' : 'fail',
    `Found on ${foundDirs.length} of ${checkedDirs.length} directories we could check this run (of 39). Big 10 count double. Not found in search is not the same as “not listed”.`,
    rec(f.citations.source)))
  const accPts = napMismatches.length === 0 ? 3 : napMismatches.length === 1 ? 1 : 0
  checks.push(defResult('footprint.accuracy', accPts, accPts === 3 ? 'pass' : accPts === 1 ? 'warn' : 'fail',
    note(v2, 'localVisibility', 'NAP consistency', napMismatches.join('. ') || 'Name, address and phone match between the website and Google.'),
    rec(f.napConsistency.source)))
  checks.push(defResult('footprint.match_donut', 0, 'pass',
    `${foundDirs.filter(d => d.status === 'match').length} match, ${foundDirs.filter(d => d.status === 'partial').length} partial, ${checkedDirs.filter(d => d.status === 'no_match' || d.status === 'not_found').length} not found.`,
    rec('derived')))
  checks.push(defResult('footprint.social', 0, 'n/a',
    Object.values(tracking.social).some(Boolean)
      ? `Links on the site: ${Object.entries(tracking.social).filter(([, v]) => v).map(([k]) => k).join(', ')}. Last post dates not checked.`
      : 'No visible social profiles. Last post dates not checked.',
    rec('homepage HTML')))
  const schema = tracking.localBusinessSchema
  checks.push(defResult('footprint.schema', schema ? 1 : 0, schema == null ? 'n/a' : schema ? 'pass' : 'fail',
    schema ? 'LocalBusiness JSON-LD is present.' : 'Homepage has Organization schema, not LocalBusiness (no address, phone or geo).',
    rec(f.schemaMarkup.source)))
  const da = f.domainAuthority.value
  checks.push(defResult('footprint.backlinks', da.competitorMedian != null && da.competitorMedian > 0 && da.domains >= da.competitorMedian ? 1 : 0,
    da.competitorMedian == null ? 'n/a' : da.domains >= da.competitorMedian ? 'pass' : 'fail',
    note(v2, 'onlineFootprint', 'Domain authority', `${da.domains} referring domains.`),
    rec(f.domainAuthority.source)))

  const auth = f.emailAuth.value
  checks.push(defResult('mkt.email_auth', auth.spf && auth.dmarc ? 1 : 0, auth.spf && auth.dmarc ? 'pass' : auth.spf || auth.dmarc ? 'warn' : 'fail',
    note(v2, 'marketingSignals', 'Email auth (SPF + DMARC)', 'SPF / DMARC check.'),
    rec(f.emailAuth.source)))
  checks.push(defResult('mkt.ga4', tracking.ga4 || tracking.gtm ? 1 : 0, tracking.ga4 || tracking.gtm ? 'pass' : 'fail',
    tracking.ga4 ? `GA4 present (${tracking.ga4}).` : tracking.gtm ? `Tag Manager present (${tracking.gtm}).` : 'No GA4 or Tag Manager detected.',
    rec('homepage HTML / network')))
  checks.push(defResult('mkt.gtm', 0, tracking.gtm ? 'pass' : 'fail',
    tracking.gtm ? `Tag Manager ${tracking.gtm}.` : 'No Google Tag Manager container detected.',
    rec('homepage HTML')))
  checks.push(defResult('mkt.meta_pixel', tracking.metaPixel ? 1 : 0, tracking.metaPixel ? 'pass' : 'fail',
    tracking.metaPixel ? 'Meta Pixel detected.' : 'No Meta Pixel detected.',
    rec('homepage HTML / network')))
  checks.push(defResult('mkt.ads_conversion', tracking.adsConversion ? 1 : 0, tracking.adsConversion ? 'pass' : 'fail',
    tracking.adsConversion ? `Ads conversion tag ${tracking.adsConversion}.` : 'No Google Ads conversion tag (AW-) detected.',
    rec('homepage HTML')))
  checks.push(stubFromDef(checkByKey('mkt.ads_running'), 'Not checked yet. Ads Transparency not called this run.'))
  checks.push(stubFromDef(checkByKey('mkt.meta_ads'), 'Optional. Not checked.'))

  checks.push(defResult('report.brand', 0, extras.brand?.logoUrl ? 'pass' : 'warn',
    extras.brand?.logoUrl ? 'Logo and primary colour pulled from the site.' : 'Brand colour from the stored logo; live logo file stored in this repo.',
    rec('homepage HTML')))
  const missingChat = chat ? 0 : 25
  const missingSsl = ssl ? 0 : 20
  const missingAi = aioPts.earned + gptPts.earned + gemPts.earned + pplxPts.earned === 0 ? 20 : 0
  checks.push(defResult('report.lead_priority', 0, 'pass',
    'Internal only. Not shown on the page.',
    rec('derived')))
  checks.push(stubFromDef(checkByKey('report.viewed_alert'), 'Not wired. Needs a PostHog event and a GHL webhook.'))

  const scores = scoreV3(checks)
  const buyerNamed = buyer.filter(a => a.mentioned).length
  const topFindings = buildFindings(v2, {
    sslExpiredOn,
    sslDays,
    buyerNamed,
    buyerAsked: buyer.length,
    napMismatches,
    tap,
  })
  const cover = buildCover(v2, sslExpiredOn, sslDays)
  const primary = extras.brand?.primary ?? '#F56600'

  const topByKeyword: Record<string, V3MapsTopRow[]> = {}
  for (const [kw, raw] of Object.entries(extras.mapsByKeyword ?? {})) {
    topByKeyword[kw] = collectMapsTop10(raw, v2.business.name)
  }

  const internalLeadPriority = Math.min(100, missingChat + missingSsl + missingAi + (gbpState === 'unclaimed' ? 15 : 0))

  return {
    schemaVersion: V3_SCHEMA_VERSION,
    rubricVersion: V3_RUBRIC_VERSION,
    prospectId: v2.prospectId,
    business: v2.business,
    brand: {
      primary,
      primaryText: contrastText(primary),
      logoUrl: extras.brand?.logoUrl ?? null,
      logoMarkUrl: extras.brand?.logoMarkUrl ?? null,
      faviconUrl: extras.brand?.faviconUrl ?? null,
    },
    capturedAt: v2.capturedAt,
    generatedAt: new Date().toISOString(),
    cover,
    verdict: v2.verdict,
    scores,
    checks,
    topFindings,
    working: chat && tracking.chatVendor
      ? `A ${tracking.chatVendor} chat widget does load on every page.`
      : chat
        ? 'A chat widget does load on the site.'
        : null,
    plan: [
      { title: 'Fix the certificate so the site opens', detail: 'Renew SSL so visitors are not stopped by a “not private” warning.' },
      { title: 'Claim the Google profile and match the phone', detail: 'One number, one address (including the suite), hours and a category.' },
      { title: 'Show up where buyers already look', detail: 'Maps coverage for the trade searches, and a page people can tap-to-call.' },
    ],
    ai: {
      buyerNamed,
      buyerAsked: buyer.length,
      answers: v2.ai.answers,
      cards: [
        cardFor(aio[0], 'Google', false, 'No AI Overview for this search in the stored pull.'),
        cardFor(aio.find(a => a.answered) ?? aio[0], 'Google AI Overview', false, 'No AI Overview text stored.'),
        cardFor(gpt[0], 'ChatGPT', false, v2.ai.quote?.engine === 'ChatGPT' ? v2.ai.quote.text : 'Answer stored; you were not named.'),
        cardFor(gem[0], 'Gemini', false, 'Answer stored; you were not named.'),
        cardFor(pplx[0], 'Perplexity', true, 'Rendered from stored text. Not a live Perplexity screenshot.'),
      ],
      namedInstead: v2.ai.namedInstead,
      quote: v2.ai.quote,
    },
    mapsGrid: {
      center: v2.mapsGrid.center,
      centerLat: extras.gbp?.lat ?? null,
      centerLng: extras.gbp?.lng ?? null,
      spacingMiles: v2.mapsGrid.spacingMiles,
      keywords: v2.mapsGrid.keywords,
      topByKeyword,
    },
    nap: {
      website: { name: siteName, address: siteAddress, phone: sitePhone },
      google: { name: gbpNap?.name ?? v2.business.name, address: gbpAddress, phone: gbpPhone },
      mismatches: napMismatches,
      namePct,
      addressPct,
      phonePct,
    },
    directories: dirs,
    gbp: {
      claimed: gbpState === 'claimed',
      active: gbpState !== 'none',
      address: gbpAddress || null,
      phone: gbpPhone || null,
      website: extras.gbp?.website ?? f.gbpDetails.value.website ? v2.business.website : null,
      categories: [cats.primary, ...cats.secondary].filter((c): c is string => Boolean(c)),
      photos,
      qaCount: extras.gbp?.qaCount ?? null,
      bookOnline: Boolean(extras.gbp?.bookOnline),
      coverPhotoUrl: extras.gbp?.coverPhotoUrl ?? null,
      mapsUrl: extras.gbp?.mapsUrl ?? f.gbpExists.evidenceUrl ?? null,
    },
    reviews: {
      googleCount: count,
      googleRating: count === 0 ? null : rating,
      last90: vel.last90Days,
      replyRate: count === 0 ? null : reply,
      replyTimeBand: ownExamples?.replyTimeBand ?? null,
      positive: ownExamples?.split.positive ?? 0,
      negative: ownExamples?.split.negative ?? 0,
      volume: volumeBadge(count),
      starBreakdown: ownExamples?.starBreakdown ?? null,
      unanswered: ownExamples?.unanswered ?? [],
      positiveExamples: ownExamples?.positive ?? [],
      competitorExamples,
    },
    website: {
      platform: tracking.platform,
      server: tracking.server,
      hosting: null,
      sslExpiredOn,
      sslDaysExpired: sslDays && sslDays > 0 ? sslDays : null,
      chatVendor: tracking.chatVendor,
      tracking: {
        ga4: tracking.ga4,
        gtm: tracking.gtm,
        metaPixel: tracking.metaPixel,
        adsConversion: tracking.adsConversion,
      },
      lighthouse: { mobile: slimHealth(lhMobile), desktop: slimHealth(lhDesktop) },
    },
    captures: [
      {
        key: 'cert-error',
        kind: 'cert-error',
        src: null,
        alt: 'Chrome warning: your connection is not private',
        receipt: rec('Chrome interstitial reconstructed from the measured certificate', v2.business.websiteLabel ?? undefined),
        renderCertError: true,
      },
    ],
    competitors: v2.result.findings.competitors,
    competitorSearch: v2.competitorSearch,
    internalLeadPriority,
    notChecked: checks.filter(c => c.status === 'n/a').map(c => ({ key: c.key, name: c.name, reason: c.note })),
    blocked: checks.filter(c => c.status === 'blocked').map(c => ({ key: c.key, name: c.name, reason: c.note })),
  }
}

function slimHealth(h: V3LighthouseHealth | null): V3LighthouseHealth | null {
  if (!h) return null
  return { ...h, shouldFix: h.shouldFix.slice(0, 16), consider: h.consider.slice(0, 12), passed: h.passed.slice(0, 16) }
}

function cardFor(
  answer: V2ScorecardRecord['ai']['answers'][0] | undefined,
  engine: string,
  rendering: boolean,
  excerpt: string,
) {
  return {
    engine,
    prompt: answer?.prompt ?? '',
    mentioned: Boolean(answer?.mentioned),
    answered: Boolean(answer?.answered),
    kind: (answer?.kind ?? 'buyer') as 'buyer' | 'brand',
    rendering,
    excerpt,
  }
}

function buildCover(v2: V2ScorecardRecord, sslExpiredOn: string | null, sslDays: number | null) {
  if (sslExpiredOn) {
    const when = longDate(sslExpiredOn)
    const c = city(v2)
    let ask = v2.business.buyerQuestion
    const tail = new RegExp(`\\s+in\\s+${c}\\s*$`, 'i')
    ask = ask.replace(tail, '').trim()
    return {
      h1: 'Visitors to your website hit a “not private” warning.',
      dek: `And when ${c} buyers ask Google Maps or AI for ${ask}, you’re not named.`,
      datedFact: sslDays && sslDays > 0 ? `Expired ${when} · ${sslDays} days` : `Expired ${when}`,
    }
  }
  return {
    h1: v2.topFindings[0] ?? v2.verdict,
    dek: `When buyers ask Google Maps or AI for ${v2.business.buyerQuestion}, you’re not named.`,
    datedFact: null,
  }
}

function buildFindings(
  v2: V2ScorecardRecord,
  ctx: {
    sslExpiredOn: string | null
    sslDays: number | null
    buyerNamed: number
    buyerAsked: number
    napMismatches: string[]
    tap: boolean | null
  },
): V3Finding[] {
  const out: V3Finding[] = []
  if (ctx.sslExpiredOn) {
    out.push({
      id: 1,
      title: 'The site does not open cleanly',
      sentence: `Your certificate expired ${longDate(ctx.sslExpiredOn)}${ctx.sslDays && ctx.sslDays > 0 ? ` · ${ctx.sslDays} days` : ''}. Chrome stops visitors with “Your connection is not private.”`,
      consequence: 'People who typed your name never see the page. They hit back and call someone else.',
      captureKey: 'cert-error',
    })
  }
  out.push({
    id: out.length + 1,
    title: 'AI assistants do not name you',
    sentence: `When we asked ChatGPT, Gemini, Perplexity and Google’s AI answers, they named you in ${ctx.buyerNamed} of ${ctx.buyerAsked} buyer questions.`,
    consequence: 'Buyers who ask an assistant first only call the names it gives them.',
    captureKey: null,
  })
  const grid = v2.mapsGrid.keywords[0]
  out.push({
    id: out.length + 1,
    title: 'Not on the map where jobs start',
    sentence: grid
      ? `On Google Maps you were outside the top 20 at ${grid.points} of ${grid.points} points for “${grid.keyword}”.`
      : v2.topFindings.find(t => /Maps/i.test(t)) ?? 'You were not in the Maps pack for the trade searches.',
    consequence: 'The shops in those pins get the call. You do not.',
    captureKey: null,
  })
  if (ctx.napMismatches.length) {
    out.push({
      id: out.length + 1,
      title: 'Website and Google disagree',
      sentence: ctx.napMismatches.join('. ') + '.',
      consequence: 'Google is less sure which details are yours, and callers from search reach a different number than callers from the site.',
      captureKey: null,
    })
  }
  if (ctx.tap === false) {
    out.push({
      id: out.length + 1,
      title: 'The phone is not tappable',
      sentence: v2.checkNotes['jobCapture::Tap-to-call above the fold'] ?? 'The number on the site is not a tap-to-call link.',
      consequence: 'On a phone, copying a number by hand is enough for the next shop to win the job.',
      captureKey: null,
    })
  }
  return out.slice(0, 5)
}

function buildDirectories(v2: V2ScorecardRecord, googleExists: boolean): V3DirectoryRow[] {
  const byName = new Map(v2.directories.map(d => [d.name.toLowerCase(), d]))
  return V3_DIRECTORIES.map(def => {
    if (def.method === 'feed') {
      return row(def, 'blocked', def.blockedReason ?? 'Can’t check without a listings feed.')
    }
    if (def.name === 'Google') {
      return row(def, googleExists ? 'match' : 'not_found', googleExists ? 'Google profile exists (DataForSEO).' : 'No Google profile.')
    }
    const existing = byName.get(def.name.toLowerCase())
    if (existing) {
      const status: DirectoryRowStatus =
        existing.status === 'found' ? 'match'
          : existing.status === 'not_found' ? 'not_found'
            : 'not_checked'
      return row(def, status, existing.note)
    }
    if (def.blockedReason && (def.name === 'Facebook' || def.name === 'Apple Maps')) {
      return row(def, def.name === 'Facebook' ? 'not_checked' : 'not_checked', def.blockedReason)
    }
    return row(def, 'not_checked', 'Not checked yet. Search lookup not run this run.')
  })
}

function row(
  def: (typeof V3_DIRECTORIES)[number],
  status: DirectoryRowStatus,
  noteText: string,
): V3DirectoryRow {
  return {
    id: def.id,
    name: def.name,
    big: def.big,
    status,
    note: noteText,
    nameMatch: status === 'match' ? 100 : null,
    addressMatch: status === 'match' ? 100 : null,
    phoneMatch: status === 'match' ? 100 : null,
  }
}

function digits(s: string): string {
  return s.replace(/\D/g, '').replace(/^1/, '')
}
function normalizeAddr(s: string): string {
  return s.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim()
}
function namesClose(a: string, b: string): boolean {
  const n = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
  const x = n(a)
  const y = n(b)
  return x.includes(y) || y.includes(x)
}
function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`
}
function longDate(isoDay: string): string {
  return new Date(`${isoDay}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  })
}
function city(v2: V2ScorecardRecord): string {
  return v2.business.market.split(',')[0] ?? v2.business.market
}

export const BOOK_CTA_LABEL = CTA
