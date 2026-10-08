/**
 * Ultimate Digital Presence Scorecard — Deterministic Scoring Engine
 *
 * Rules:
 * - A check with no measured value is 'n/a': 0 points, and its max is left out
 *   of the measured total. It is never scored as pass or fail.
 * - Category scores are raw earned points. Rescaling happens once, at the total:
 *   total = round(sum of earned points / sum of measured max points × 100).
 * - A comparison against an unknown competitor median is 'n/a'. So is a median of 0
 *   when the business also has 0: there is nothing to compare.
 */

import type {
  CategoryKey,
  CategoryScore,
  CheckStatus,
  ScorecardFindings,
  ScorecardScores,
  ScoredCheck,
} from './types'

export const CATEGORY_ORDER: CategoryKey[] = [
  'aiVisibility',
  'jobCapture',
  'googleBusinessProfile',
  'websiteQuality',
  'reviews',
  'localVisibility',
  'onlineFootprint',
  'marketingSignals',
]

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  aiVisibility: 'AI Visibility',
  jobCapture: 'Job Capture',
  googleBusinessProfile: 'Google Business Profile',
  websiteQuality: 'Website Quality',
  reviews: 'Reviews',
  localVisibility: 'Local Visibility',
  onlineFootprint: 'Online Footprint',
  marketingSignals: 'Marketing',
}

const NOT_CHECKED = 'Not checked yet'

export const CWV_THRESHOLDS = { lcpMs: 2500, inpMs: 200, cls: 0.1 }

export function scoreUltimate(findings: ScorecardFindings): ScorecardScores {
  const details: Record<CategoryKey, CategoryScore> = {
    aiVisibility: scoreAIVisibility(findings),
    jobCapture: scoreJobCapture(findings),
    googleBusinessProfile: scoreGBP(findings),
    websiteQuality: scoreWebsiteQuality(findings),
    reviews: scoreReviews(findings),
    localVisibility: scoreLocalVisibility(findings),
    onlineFootprint: scoreFootprint(findings),
    marketingSignals: scoreMarketing(findings),
  }

  const categories = CATEGORY_ORDER.map(key => details[key])
  const earned = categories.reduce((sum, cat) => sum + (cat.score ?? 0), 0)
  const measuredMax = categories.reduce((sum, cat) => sum + cat.measuredMax, 0)
  const total = measuredMax > 0 ? Math.round((earned / measuredMax) * 100) : 0
  const grade = total >= 85 ? 'Strong' : total >= 70 ? 'Leaking' : total >= 50 ? 'Bleeding' : 'Critical'

  return {
    aiVisibility: details.aiVisibility.score,
    jobCapture: details.jobCapture.score,
    googleBusinessProfile: details.googleBusinessProfile.score,
    websiteQuality: details.websiteQuality.score,
    reviews: details.reviews.score,
    localVisibility: details.localVisibility.score,
    onlineFootprint: details.onlineFootprint.score,
    marketingSignals: details.marketingSignals.score,
    earned,
    measuredMax,
    total,
    grade,
    details,
  }
}

function check(
  id: string,
  name: string,
  max: number,
  points: number,
  status: CheckStatus,
  detail: string
): ScoredCheck {
  return { id, name, max, points: status === 'n/a' ? 0 : points, status, detail }
}

function notChecked(id: string, name: string, max: number, detail = NOT_CHECKED): ScoredCheck {
  return check(id, name, max, 0, 'n/a', detail)
}

const PLURALS: Record<string, string> = { search: 'searches' }

export function plural(n: number, word: string): string {
  const many = PLURALS[word] ?? (word.endsWith('s') ? `${word}es` : `${word}s`)
  return `${n} ${n === 1 ? word : many}`
}

/** “a”, “b” or “c” */
export function quoteList(items: string[], joiner = 'or'): string {
  const quoted = items.map(i => `“${i}”`)
  return quoted.length <= 1 ? quoted.join('') : `${quoted.slice(0, -1).join(', ')} ${joiner} ${quoted[quoted.length - 1]}`
}

function seconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`
}

function percent(rate: number): string {
  return `${Math.round(rate * 100)}%`
}

function scoreAIVisibility(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []
  const mentions = f.aiVisibility.value.mentions

  const google = mentions.filter(m => m.source === 'google_ai_overview')
  const googleShown = google.filter(m => m.aiOverviewShown !== false)
  const googleNamed = googleShown.filter(m => m.mentioned).length
  const googleName = 'Named in Google’s AI answers'
  if (googleShown.length === 0) {
    checks.push(notChecked('googleAiOverview', googleName, 9,
      google.length > 0 ? 'Google showed no AI answer for the searches we ran' : NOT_CHECKED))
  } else {
    const noAnswer = google.length - googleShown.length
    checks.push(check('googleAiOverview', googleName, 9,
      googleNamed >= 2 ? 9 : googleNamed === 1 ? 5 : 0,
      googleNamed >= 2 ? 'pass' : googleNamed === 1 ? 'warn' : 'fail',
      `Named in ${googleNamed} of ${plural(googleShown.length, 'AI answer')}` +
        (noAnswer > 0 ? ` (${noAnswer} other ${noAnswer === 1 ? 'search' : 'searches'} showed no AI answer)` : '')))
  }

  const chat = mentions.filter(m => m.source === 'openai' || m.source === 'perplexity')
  const chatNamed = chat.filter(m => m.mentioned).length
  const chatName = 'Named by ChatGPT'
  if (chat.length === 0) {
    checks.push(notChecked('chatgpt', chatName, 9))
  } else {
    checks.push(check('chatgpt', chatName, 9,
      chatNamed >= 2 ? 9 : chatNamed === 1 ? 5 : 0,
      chatNamed >= 2 ? 'pass' : chatNamed === 1 ? 'warn' : 'fail',
      `Named in ${chatNamed} of ${plural(chat.length, 'answer')}`))
  }

  return categoryScore(checks)
}

function scoreJobCapture(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const tap = f.tapToCall.value
  const tapName = 'Tap-to-call phone link'
  checks.push(tap === null
    ? notChecked('tapToCall', tapName, 4)
    : check('tapToCall', tapName, 4, tap ? 4 : 0, tap ? 'pass' : 'fail',
      f.tapToCall.note ?? (tap ? 'Phone number is a tap-to-call link' : 'No tap-to-call link found')))

  const form = f.bookingForm.value
  const formName = 'Quote or booking form'
  checks.push(form === null
    ? notChecked('bookingForm', formName, 4)
    : form === 'form_and_booking'
      ? check('bookingForm', formName, 4, 4, 'pass', f.bookingForm.note ?? 'Quote form and online booking')
      : form === 'form_only'
        ? check('bookingForm', formName, 4, 2, 'warn', f.bookingForm.note ?? 'Contact form, but no online booking')
        : check('bookingForm', formName, 4, 0, 'fail', f.bookingForm.note ?? 'No quote or booking form'))

  const chat = f.chatWidget.value
  const chatName = 'Chat or text widget'
  checks.push(chat === null
    ? notChecked('chatWidget', chatName, 3)
    : check('chatWidget', chatName, 3, chat ? 3 : 0, chat ? 'pass' : 'fail',
      f.chatWidget.note ?? (chat ? 'Chat widget on the site' : 'No chat or text widget')))

  const offer = f.clearOffer.value
  const offerName = 'Clear offer and button at the top'
  checks.push(offer === null
    ? notChecked('clearOffer', offerName, 3, f.clearOffer.note ?? NOT_CHECKED)
    : check('clearOffer', offerName, 3,
      offer === 'both' ? 3 : offer === 'one' ? 1 : 0,
      offer === 'both' ? 'pass' : offer === 'one' ? 'warn' : 'fail',
      f.clearOffer.note ?? (offer === 'both'
        ? 'Headline names the service and city, with a button'
        : offer === 'one' ? 'Headline or button, not both' : 'No clear offer or button at the top')))

  checks.push(notChecked('afterHoursCall', 'After-hours call test', 7, 'Not checked yet: needs a live test call'))
  checks.push(notChecked('formResponse', 'How fast a form gets a reply', 4, 'Not checked yet: needs a test form submission'))

  return categoryScore(checks)
}

function scoreWebsiteQuality(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const psi = f.mobilePerformance.value
  const psiName = 'Mobile speed score'
  checks.push(psi === null
    ? notChecked('mobilePerformance', psiName, 4)
    : check('mobilePerformance', psiName, 4,
      psi >= 90 ? 4 : psi >= 70 ? 3 : psi >= 50 ? 2 : 0,
      psi >= 70 ? 'pass' : psi >= 50 ? 'warn' : 'fail',
      `${psi}/100` + (f.mobilePerformance.note ? ` · ${f.mobilePerformance.note}` : '')))

  const cwv = f.coreWebVitals.value
  const cwvName = 'Core Web Vitals (how fast the page feels)'
  const vitals = cwv === null ? [] : [
    cwv.lcp === null ? null : { ok: cwv.lcp <= CWV_THRESHOLDS.lcpMs, text: `main content shows in ${seconds(cwv.lcp)} (goal ${seconds(CWV_THRESHOLDS.lcpMs)})` },
    cwv.inp === null ? null : { ok: cwv.inp <= CWV_THRESHOLDS.inpMs, text: `reacts to taps in ${Math.round(cwv.inp)} ms (goal ${CWV_THRESHOLDS.inpMs} ms)` },
    cwv.cls === null ? null : { ok: cwv.cls <= CWV_THRESHOLDS.cls, text: `layout shift ${cwv.cls.toFixed(2)} (goal ${CWV_THRESHOLDS.cls})` },
  ].filter((v): v is { ok: boolean; text: string } => v !== null)
  if (vitals.length === 0) {
    checks.push(notChecked('coreWebVitals', cwvName, 4))
  } else {
    const passed = vitals.filter(v => v.ok).length
    const allPassed = passed === vitals.length
    const detail = vitals.map(v => v.text).join(' · ') +
      (cwv?.inp === null ? ' · tap response can’t be measured in a lab test' : '')
    checks.push(check('coreWebVitals', cwvName, 4,
      allPassed ? 4 : passed >= 2 ? 3 : passed === 1 ? 1 : 0,
      allPassed ? 'pass' : passed > 0 ? 'warn' : 'fail',
      detail.charAt(0).toUpperCase() + detail.slice(1)))
  }

  const ssl = f.sslValid.value
  const sslName = 'Secure connection (SSL certificate)'
  checks.push(ssl === null
    ? notChecked('sslValid', sslName, 2)
    : check('sslValid', sslName, 2, ssl ? 2 : 0, ssl ? 'pass' : 'fail',
      f.sslValid.note ?? (ssl ? 'Valid certificate' : 'Certificate is not valid')))

  const mobile = f.mobileFriendly.value
  const mobileName = 'Works on phones'
  checks.push(mobile === null
    ? notChecked('mobileFriendly', mobileName, 2)
    : check('mobileFriendly', mobileName, 2, mobile ? 2 : 0, mobile ? 'pass' : 'fail',
      f.mobileFriendly.note ?? (mobile ? 'Mobile layout and readable text' : 'Not set up for phones')))

  const broken = f.techBasics.value.brokenLinks
  const brokenName = 'No broken links'
  checks.push(broken === null
    ? notChecked('brokenLinks', brokenName, 1, f.techBasics.note ?? NOT_CHECKED)
    : check('brokenLinks', brokenName, 1, broken === 0 ? 1 : 0, broken === 0 ? 'pass' : 'fail',
      broken === 0 ? 'No broken links found' : `${plural(broken, 'broken link')} found`))

  return categoryScore(checks)
}

function scoreGBP(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const gbp = f.gbpExists.value
  checks.push(check('gbpClaimed', 'Google Business Profile claimed', 4,
    gbp === 'claimed' ? 4 : gbp === 'unclaimed' ? 1 : 0,
    gbp === 'claimed' ? 'pass' : gbp === 'unclaimed' ? 'warn' : 'fail',
    gbp === 'claimed' ? 'Claimed by the owner'
      : gbp === 'unclaimed' ? 'Listing exists, but nobody has claimed it' : 'No Google Business Profile found'))

  const cats = f.gbpCategories.value
  const fullCats = cats.primary !== null && cats.secondary.length >= 2
  checks.push(check('gbpCategories', 'Business categories set', 2,
    fullCats ? 2 : cats.primary ? 1 : 0,
    fullCats ? 'pass' : cats.primary ? 'warn' : 'fail',
    cats.primary ? [cats.primary, ...cats.secondary].join(', ') : 'No business category set'))

  const hours = f.gbpHours.value
  checks.push(check('gbpHours', 'Hours listed', 2, hours ? 2 : 0, hours ? 'pass' : 'fail',
    hours ? 'Opening hours are listed' : 'No opening hours listed'))

  const photos = f.gbpPhotos.value
  checks.push(check('gbpPhotos', 'Photos', 2,
    photos >= 25 ? 2 : photos >= 10 ? 1 : 0,
    photos >= 25 ? 'pass' : photos >= 10 ? 'warn' : 'fail',
    f.gbpPhotos.note ?? plural(photos, 'photo')))

  const posts = f.gbpPosts.value
  const postsName = 'Posts in the last 30 days'
  checks.push(posts === null
    ? notChecked('gbpPosts', postsName, 1)
    : check('gbpPosts', postsName, 1,
      posts === 'last_30' ? 1 : 0,
      posts === 'last_30' ? 'pass' : posts === 'last_90' ? 'warn' : 'fail',
      posts === 'last_30' ? 'Posted in the last 30 days'
        : posts === 'last_90' ? 'Last post was 1–3 months ago' : 'No recent posts'))

  // 1 pt for at least 2 of the 3 filled in
  const d = f.gbpDetails.value
  const fields = [
    { label: 'description', value: d.description },
    { label: 'website', value: d.website },
    { label: 'services', value: d.services },
  ]
  const filled = fields.filter(x => x.value === true).length
  const unknown = fields.filter(x => x.value === null).length
  const missing = fields.filter(x => x.value === false).map(x => x.label)
  const detailsName = 'Description, website and services filled in'
  const detailsText = (missing.length === 0 ? 'All filled in' : `Missing: ${missing.join(', ')}`) +
    (unknown > 0 ? ` · ${fields.filter(x => x.value === null).map(x => x.label).join(', ')} not checked yet` : '')
  checks.push(filled < 2 && filled + unknown >= 2
    ? notChecked('gbpDetails', detailsName, 1, detailsText)
    : check('gbpDetails', detailsName, 1, filled >= 2 ? 1 : 0,
      filled >= 2 ? 'pass' : filled > 0 ? 'warn' : 'fail', detailsText))

  return categoryScore(checks)
}

function scoreReviews(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const { count, competitorMedian: countMedian, competitorCounts } = f.reviewCount.value
  const countName = 'Number of reviews vs. the top 3'
  const counts = competitorCounts && competitorCounts.length > 0 ? ` (${competitorCounts.join(', ')})` : ''
  const countDetail = `${plural(count, 'review')} vs. ${countMedian ?? '?'} for the middle of the top 3${counts}`
  if (countMedian === null || (countMedian <= 0 && count === 0)) {
    checks.push(notChecked('reviewCount', countName, 4,
      countMedian === null
        ? 'Competitor review counts not checked yet'
        : 'You have 0 reviews and so does the middle of the top 3, so there is nothing to compare yet'))
  } else {
    checks.push(check('reviewCount', countName, 4,
      count >= countMedian ? 4 : count >= countMedian * 0.5 ? 2 : 0,
      count >= countMedian ? 'pass' : count >= countMedian * 0.5 ? 'warn' : 'fail',
      countDetail))
  }

  const rating = f.starRating.value
  const ratingName = 'Star rating'
  checks.push(rating === null
    ? notChecked('starRating', ratingName, 3, count === 0 ? 'No rating yet: no reviews' : 'No rating shown')
    : check('starRating', ratingName, 3,
      rating >= 4.7 ? 3 : rating >= 4.3 ? 2 : rating >= 4.0 ? 1 : 0,
      rating >= 4.7 ? 'pass' : rating >= 4.0 ? 'warn' : 'fail',
      `${rating.toFixed(1)} stars`))

  const { last90Days, competitorMedian: velocityMedian } = f.reviewVelocity.value
  const velocityName = 'New reviews in the last 90 days'
  if (velocityMedian === null) {
    checks.push(notChecked('reviewVelocity', velocityName, 2, 'Competitor review dates not checked yet'))
  } else if (velocityMedian <= 0 && last90Days === 0) {
    checks.push(notChecked('reviewVelocity', velocityName, 2,
      'You have 0 and so does the middle of the top 3, so there is nothing to compare yet'))
  } else {
    checks.push(check('reviewVelocity', velocityName, 2,
      last90Days >= velocityMedian ? 2 : last90Days > 0 ? 1 : 0,
      last90Days >= velocityMedian ? 'pass' : last90Days > 0 ? 'warn' : 'fail',
      `${last90Days} vs. ${velocityMedian} for the middle of the top 3`))
  }

  const response = f.ownerResponseRate.value
  const responseName = 'Replies to reviews'
  checks.push(response === null
    ? notChecked('ownerResponseRate', responseName, 1, 'No reviews to reply to yet')
    : check('ownerResponseRate', responseName, 1,
      response >= 0.8 ? 1 : 0,
      response >= 0.8 ? 'pass' : response >= 0.3 ? 'warn' : 'fail',
      `Replied to ${percent(response)} of reviews`))

  return categoryScore(checks)
}

function scoreLocalVisibility(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const map = f.mapPackRank.value
  const mapName = 'Google Maps top-3 spot'
  const mapKeywords = quoteList(map.keywords.map(k => k.keyword))
  if (map.keywords.length === 0) {
    checks.push(notChecked('mapPackRank', mapName, 5))
  } else if (map.avgRank === null) {
    checks.push(check('mapPackRank', mapName, 5, 0, 'fail', `Not in the Maps top ${map.checkedDepth} for ${mapKeywords}`))
  } else {
    const avg = map.avgRank
    checks.push(check('mapPackRank', mapName, 5,
      avg <= 3 ? 5 : avg <= 10 ? 3 : avg <= 20 ? 1 : 0,
      avg <= 3 ? 'pass' : avg <= 10 ? 'warn' : 'fail',
      `Average Maps position ${avg.toFixed(1)} across ${plural(map.keywords.length, 'search')}`))
  }

  const org = f.organicRank.value
  const orgName = 'Regular Google results'
  const orgKeywords = quoteList(org.keywords.map(k => k.keyword))
  if (org.keywords.length === 0) {
    checks.push(notChecked('organicRank', orgName, 3))
  } else {
    const best = org.keywords.map(k => k.rank).filter((r): r is number => r !== null).sort((a, b) => a - b)[0]
    const orgDetail = best === undefined
      ? `Not in the top ${org.checkedDepth} results for ${orgKeywords}`
      : `Best position #${best} across ${plural(org.keywords.length, 'search')}`
    checks.push(check('organicRank', orgName, 3,
      org.hasTop10 ? 3 : org.hasTop20 ? 1 : 0,
      org.hasTop10 ? 'pass' : org.hasTop20 ? 'warn' : 'fail',
      orgDetail + (f.organicRank.note ? `. ${f.organicRank.note}` : '')))
  }

  const nap = f.napConsistency.value
  const napName = 'Name, address and phone match everywhere'
  checks.push(nap.mismatches === null
    ? notChecked('napConsistency', napName, 2)
    : check('napConsistency', napName, 2,
      nap.mismatches === 0 ? 2 : nap.mismatches === 1 ? 1 : 0,
      nap.mismatches === 0 ? 'pass' : nap.mismatches === 1 ? 'warn' : 'fail',
      f.napConsistency.note ?? (nap.mismatches === 0 ? 'Everything matches' : `${plural(nap.mismatches, 'mismatch')} found`)))

  const pages = f.servicePages.value
  const pagesName = 'Pages for each service and area'
  checks.push(pages === null
    ? notChecked('servicePages', pagesName, 1)
    : check('servicePages', pagesName, 1,
      pages >= 5 ? 1 : 0,
      pages >= 5 ? 'pass' : pages >= 1 ? 'warn' : 'fail',
      f.servicePages.note ?? (pages === 0 ? 'No service or service-area pages' : plural(pages, 'service page'))))

  return categoryScore(checks)
}

function scoreFootprint(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const cites = f.citations.value
  const citesName = 'Listed on directories'
  if (cites.checked.length === 0) {
    checks.push(notChecked('citations', citesName, 3))
  } else {
    // The rubric's bands are out of 7 directories (6+ → 3 pts, 4+ → 2, 2+ → 1), so they are
    // applied as shares of the directories actually checked
    const found = cites.total
    const checked = cites.checked.length
    const points = found * 7 >= checked * 6 ? 3 : found * 7 >= checked * 4 ? 2 : found * 7 >= checked * 2 ? 1 : 0
    checks.push(check('citations', citesName, 3, points,
      points === 3 ? 'pass' : points > 0 ? 'warn' : 'fail',
      `Found on ${found} of ${checked} ${checked === 1 ? 'directory' : 'directories'} checked (${cites.checked.join(', ')})`))
  }

  const social = f.socialAccounts.value?.activeCount ?? null
  const socialName = 'Active social accounts'
  checks.push(social === null
    ? notChecked('socialAccounts', socialName, 2, f.socialAccounts.note ?? NOT_CHECKED)
    : check('socialAccounts', socialName, 2,
      social >= 2 ? 2 : social === 1 ? 1 : 0,
      social >= 2 ? 'pass' : social === 1 ? 'warn' : 'fail',
      `${plural(social, 'account')} posted in the last 30 days`))

  const schema = f.schemaMarkup.value
  const schemaName = 'Business details coded for Google (schema)'
  checks.push(schema === null
    ? notChecked('schemaMarkup', schemaName, 1)
    : check('schemaMarkup', schemaName, 1, schema ? 1 : 0, schema ? 'pass' : 'fail',
      f.schemaMarkup.note ?? (schema ? 'Local business schema found' : 'No local business schema')))

  const da = f.domainAuthority.value
  const daName = 'Other websites linking to you'
  if (da.domains === null || da.competitorMedian === null || (da.competitorMedian <= 0 && da.domains <= 0)) {
    checks.push(notChecked('domainAuthority', daName, 1, f.domainAuthority.note ?? (
      da.domains === null ? NOT_CHECKED
        : da.competitorMedian === null ? `${plural(da.domains, 'linking site')} · competitors not checked yet`
          : 'You have 0 linking sites and so does the middle of the top 3, so there is nothing to compare yet')))
  } else {
    const ok = da.domains >= da.competitorMedian
    checks.push(check('domainAuthority', daName, 1, ok ? 1 : 0, ok ? 'pass' : 'fail',
      `${da.domains} linking sites vs. ${da.competitorMedian} for the middle of the top 3`))
  }

  return categoryScore(checks)
}

function scoreMarketing(f: ScorecardFindings): CategoryScore {
  const checks: ScoredCheck[] = []

  const auth = f.emailAuth.value
  const authName = 'Email set up to avoid spam folders (SPF + DMARC)'
  checks.push(auth === null
    ? notChecked('emailAuth', authName, 2)
    : check('emailAuth', authName, 2,
      auth.spf && auth.dmarc ? 2 : auth.spf || auth.dmarc ? 1 : 0,
      auth.spf && auth.dmarc ? 'pass' : auth.spf || auth.dmarc ? 'warn' : 'fail',
      f.emailAuth.note ?? `SPF ${auth.spf ? 'set up' : 'missing or incomplete'} · DMARC ${auth.dmarc ? 'set up' : 'missing'}`))

  const tracking = f.tracking.value
  const trackingName = 'Visitor tracking (analytics, ad pixels)'
  checks.push(tracking === null
    ? notChecked('tracking', trackingName, 1)
    : check('tracking', trackingName, 1,
      tracking.length >= 2 ? 1 : 0,
      tracking.length >= 2 ? 'pass' : tracking.length === 1 ? 'warn' : 'fail',
      f.tracking.note ?? (tracking.length === 0 ? 'No tracking found' : `Found: ${tracking.join(', ')}`)))

  const ads = f.paidAds.value
  const adsName = 'Running paid ads'
  checks.push(ads === null
    ? notChecked('paidAds', adsName, 1, f.paidAds.note ?? NOT_CHECKED)
    : check('paidAds', adsName, 1, ads ? 1 : 0, ads ? 'pass' : 'fail',
      f.paidAds.note ?? (ads ? 'Ads found' : 'No ads found')))

  return categoryScore(checks)
}

/**
 * Sums measured checks only; a category where every check is n/a scores null.
 */
function categoryScore(checks: ScoredCheck[]): CategoryScore {
  const max = checks.reduce((sum, c) => sum + c.max, 0)
  const measured = checks.filter(c => c.status !== 'n/a')

  if (measured.length === 0) {
    return { score: null, measuredMax: 0, max, checks }
  }

  return {
    score: measured.reduce((sum, c) => sum + c.points, 0),
    measuredMax: measured.reduce((sum, c) => sum + c.max, 0),
    max,
    checks,
  }
}
