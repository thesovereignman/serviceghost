// Check weights and scoring bands follow the v3 Job Leak Scorecard.
// Each rule accepts a measurement, never an earned score or a finished finding.
export const categoryLabels = {
  ai: 'AI search visibility',
  capture: 'Inquiries and follow-up',
  website: 'Website quality',
  gbp: 'Google Business Profile',
  reviews: 'Reviews',
  local: 'Local search visibility',
  footprint: 'Listings and online presence',
  marketing: 'Marketing tools',
}

function requireValue(condition, message) {
  if (!condition) throw new TypeError(message)
}

function text(value) {
  requireValue(typeof value === 'string' && value.trim().length > 0 && value.length <= 500, 'Expected a nonempty label')
  return value.trim()
}

function number(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  requireValue(Number.isFinite(value) && value >= min && value <= max, 'Measurement outside its valid range')
  return value
}

function count(value, min = 0, max = Number.MAX_SAFE_INTEGER) {
  requireValue(Number.isSafeInteger(value), 'Expected a whole count')
  return number(value, min, max)
}

function bool(value) {
  requireValue(typeof value === 'boolean', 'Expected an observed true or false')
  return value
}

export class MissingObservation extends Error {}

function fields(value, keys) {
  requireValue(value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).every(key => keys.includes(key)), 'Invalid measurement fields')
  if (keys.some(key => value[key] === null || value[key] === undefined)) {
    throw new MissingObservation('The source is missing a required part of this measurement.')
  }
}

function measured(points, finding) {
  return { points, finding }
}

function binary(full, yes, no) {
  return value => bool(value) ? measured(full, yes) : measured(0, no)
}

function option(table) {
  return value => {
    requireValue(typeof value === 'string' && Object.hasOwn(table, value), 'Invalid recorded outcome')
    return measured(...table[value])
  }
}

function quantities(label, scoring) {
  return value => measured(scoring(count(value)), label + ': ' + value + '.')
}

function aiSample(value, expected) {
  fields(value, ['engine', 'prompts'])
  const engine = text(value.engine)
  requireValue(expected.test(engine), 'AI provider does not match the scored check')
  requireValue(Array.isArray(value.prompts), 'Expected completed AI responses')
  if (!value.prompts.length) return measured(null, 'No completed buyer-prompt responses were recorded.')
  const queries = new Set()
  let mentions = 0
  for (const sample of value.prompts) {
    fields(sample, ['query', 'mentioned'])
    const query = text(sample.query).toLowerCase()
    requireValue(!queries.has(query), 'Duplicate buyer prompt in this AI sample')
    queries.add(query)
    if (bool(sample.mentioned)) mentions++
  }
  return measured(mentions >= 2 ? 9 : mentions === 1 ? 5 : 0,
    'The business was named in ' + mentions + ' of ' + queries.size + ' completed responses to buyer questions (' + engine + ').')
}

function responseSample(value, timed) {
  const key = timed ? 'withinTarget' : 'answered'
  fields(value, timed ? ['sampled', key, 'targetMinutes'] : ['sampled', key])
  const sampled = count(value.sampled)
  const successes = count(value[key], 0, sampled)
  if (!sampled) return measured(null, 'There were no inquiries to measure in the supplied business records.')
  const qualifier = timed ? 'inquiries received a response within the recorded ' + count(value.targetMinutes, 1) + '-minute target'
    : 'after-hours calls were answered'
  // Partial credit for observed coverage between 0 and 100 percent. Keep
  // fractions so one missed inquiry cannot round into a full-points pass.
  return measured((timed ? 4 : 7) * successes / sampled,
    successes + ' of ' + sampled + ' ' + qualifier + ' in the supplied business records.')
}

function peerComparison(value, score, description) {
  fields(value, ['business', 'peers'])
  const actual = count(value.business)
  requireValue(Array.isArray(value.peers) && value.peers.length <= 3, 'Expected three measured local peers')
  if (value.peers.length < 3 || value.peers.includes(null)) return measured(null, 'The three local peer measurements needed for comparison were incomplete.')
  const median = value.peers.map(v => count(v)).sort((a, b) => a - b)[1]
  const fact = description + ': ' + actual + ' for the business, against a median of ' + median + ' for three local peers.'
  if (median === 0) return measured(null, fact + ' A zero benchmark cannot support this comparison.')
  return measured(score(actual, median), fact)
}

const outside = 'outside_top_20'
function rank(value) {
  return value === outside ? outside : count(value, 1, 20)
}

function mapSample(value) {
  fields(value, ['query', 'market', 'positions'])
  const query = text(value.query)
  const market = text(value.market)
  requireValue(Array.isArray(value.positions), 'Expected completed Maps observations')
  if (!value.positions.length || value.positions.includes(null)) return measured(null, 'The Maps sample has missing positions for “' + query + '” in ' + market + '.')
  const ranks = value.positions.map(rank)
  const numeric = ranks.filter(r => r !== outside)
  const missing = ranks.length - numeric.length
  const scope = ' for “' + query + '” in ' + market + '.'
  if (!numeric.length) return measured(0, 'The business was outside the first 20 results ' + (ranks.length === 1 ? 'in the recorded Maps search' : 'in all ' + ranks.length + ' recorded Maps searches') + scope)
  const sum = numeric.reduce((a, b) => a + b, 0)
  if (missing) {
    const fact = 'The business appeared in the first 20 results at ' + numeric.length + ' of ' + ranks.length + ' Maps locations' + scope
    // "Outside top 20" is censored, not position 21. Only assign zero if even
    // the smallest possible average is already outside the lowest scoring band.
    return (sum + 21 * missing) / ranks.length > 20 ? measured(0, fact + ' Even the best possible average exceeds 20.')
      : measured(null, fact + ' The exact average cannot be determined from these positions.')
  }
  const avg = sum / ranks.length
  return measured(avg <= 3 ? 5 : avg <= 10 ? 3 : 1,
    'The average Maps position was ' + Number(avg.toFixed(2)) + ' across ' + ranks.length + ' observations' + scope)
}

const checks = []
function check(category, id, label, weight, kind, rule, action, evaluate, missingEvidence = 'No observation supplied for this check.') {
  checks.push(Object.freeze({ category, id, label, weight, kind, rule, action, evaluate, missingEvidence }))
}

check('ai', 'googleAi', 'Google AI Overview mentions', 9, 'ai',
  'Two or more named responses earn 9 points, one earns 5, and zero earns 0.',
  'Review the sampled buyer questions and build a service page that directly answers one where the business was missing.', value => aiSample(value, /google.*ai overview|ai overview.*google/i))
check('ai', 'chatAi', 'AI assistant mentions', 9, 'ai',
  'Two or more named responses earn 9 points, one earns 5, and zero earns 0.',
  'Compare the sources cited in the recorded responses and correct missing service or location details.', value => aiSample(value, /openai|chatgpt|perplexity|(?:^|\/)gpt-[0-9]/i))
check('capture', 'tapToCall', 'Tap-to-call on the first mobile screen', 4, 'site',
  'A visible telephone link on the captured first mobile screen earns 4 points. Call completion requires a separate record.',
  'Put a working tap-to-call link on the first mobile screen and repeat the mobile check.',
  binary(4, 'A tap-to-call link was visible on the first mobile screen checked.', 'The first mobile screen checked had no tap-to-call link.'))
check('capture', 'bookingForm', 'Quote or booking path', 4, 'site',
  'A form and booking option earn 4 points, a form alone earns 2, a buried form earns 1, and no form earns 0.',
  'Make the quote or booking path easy to reach from the primary service page.',
  option({ form_and_booking: [4, 'The checked path offered both a form and booking.'], form_only: [2, 'The checked path offered a form without direct booking.'],
    buried: [1, 'A form was found beyond the primary inquiry path.'], none: [0, 'No quote or booking form was found on the checked path.'] }))
check('capture', 'chat', 'Chat or text option', 3, 'site', 'An available chat or text option earns 3 points.',
  'Offer a monitored text or chat option if the team can respond to it.',
  binary(3, 'The checked site offered chat or text.', 'No chat or text option was observed on the checked site.'))
check('capture', 'clearOffer', 'Clear offer and next step', 3, 'site',
  'A clear offer and call to action earn 3 points, one earns 1, and neither earns 0.',
  'State the service offered and give visitors one clear next step.',
  option({ both: [3, 'The checked page showed both an offer and a clear next step.'], one: [1, 'Only one of the offer and next step was clear on the checked page.'],
    none: [0, 'Neither the offer nor the next step was clear on the checked page.'] }))
check('capture', 'afterHours', 'After-hours call coverage', 7, 'owner-records',
  'Earn 7 points multiplied by the answered share of the owner’s after-hours call sample.',
  'Assign an after-hours call owner and review missed calls in the next call log.', value => responseSample(value, false),
  'To check after-hours coverage, provide a dated call-log summary with two counts from the same period. Include all after-hours calls and the number answered. Omit names and phone numbers.')
check('capture', 'followUp', 'Inquiry follow-up', 4, 'owner-records',
  'Earn 4 points multiplied by the share of inquiries answered within the documented response target.',
  'Assign an owner and a response reminder to incoming inquiries, then check the next sample.', value => responseSample(value, true),
  'To check follow-up, give the response target in minutes and two counts from the same dated period. Include total inquiries and the number answered within that target. Omit customer details.')

check('website', 'mobilePerformance', 'Mobile performance', 4, 'performance',
  'A score of 90 or more earns 4 points, 70 earns 3, 50 earns 2, and below 50 earns 0.',
  'Review the slowest resource in the mobile performance capture and rerun the same test.', value => {
    const result = number(value, 0, 100)
    return measured(result >= 90 ? 4 : result >= 70 ? 3 : result >= 50 ? 2 : 0, 'The recorded mobile performance score was ' + result + '/100.')
  })
check('website', 'coreWebVitals', 'Core Web Vitals', 4, 'performance',
  'Good field thresholds are LCP ≤2,500 ms, INP ≤200 ms and CLS ≤0.1. Three, two, one or zero good metrics earn 4, 3, 1 or 0 points.',
  'Use the field metrics to identify the failing loading, responsiveness or layout threshold.', value => {
    fields(value, ['lcpMs', 'inpMs', 'cls'])
    const good = [number(value.lcpMs) <= 2500, number(value.inpMs) <= 200, number(value.cls) <= 0.1].filter(Boolean).length
    return measured([0, 1, 3, 4][good], 'The recorded field sample met ' + good + ' of 3 thresholds (LCP ' + value.lcpMs + ' ms, INP ' + value.inpMs + ' ms, CLS ' + value.cls + ').')
  })
check('website', 'https', 'HTTPS and redirect', 2, 'site', 'Valid HTTPS plus an HTTP-to-HTTPS redirect earn 2 points.',
  'Check the certificate and redirect on the public business address.',
  binary(2, 'Both the HTTPS certificate and redirect passed the recorded check.', 'The recorded HTTPS certificate and redirect check did not pass both conditions.'))
check('website', 'mobileFriendly', 'Mobile layout', 2, 'site', 'A usable layout at the checked mobile viewport earns 2 points.',
  'Correct the layout on the recorded mobile viewport and test it again.',
  binary(2, 'The recorded mobile viewport passed the layout check.', 'The recorded mobile viewport failed the layout check.'))
check('website', 'brokenLinks', 'Working site links', 1, 'site', 'Zero broken links in a completed sample earn 1 point.',
  'Fix the broken links in the recorded sample and revisit their destinations.', value => {
    fields(value, ['broken', 'checked'])
    const total = count(value.checked)
    const broken = count(value.broken, 0, total)
    if (!total) return measured(null, 'No checked links were supplied.')
    return measured(broken === 0 ? 1 : 0, broken + ' of ' + total + ' checked links were broken.')
  })

check('gbp', 'gbpClaim', 'Google Business Profile ownership', 4, 'profile',
  'A claimed profile earns 4 points, a verified unclaimed listing earns 1, and a verified absence earns 0.',
  'Verify the correct business listing and its current ownership with Google.',
  option({ claimed: [4, 'The recorded Google Business Profile was claimed.'], unclaimed: [1, 'The recorded Google Business Profile was unclaimed.'],
    absent: [0, 'The recorded listing search found no matching Google Business Profile.'] }))
check('gbp', 'gbpCategories', 'Relevant listing categories', 2, 'profile',
  'A matching primary and at least two matching secondary categories earn 2 points, a matching primary alone earns 1.',
  'Choose the primary Google listing category for the core trade and add relevant secondary categories.', value => {
    fields(value, ['primaryMatches', 'secondaryMatches'])
    const primary = bool(value.primaryMatches)
    const secondary = count(value.secondaryMatches)
    return measured(primary ? (secondary >= 2 ? 2 : 1) : 0, 'The primary category ' + (primary ? 'matched' : 'did not match') + ' the recorded trade, with ' + secondary + ' matching secondary categories.')
  })
check('gbp', 'gbpHours', 'Listed business hours', 2, 'profile', 'Listed opening hours earn 2 points.',
  'Publish the current opening hours on the business profile.',
  binary(2, 'The captured profile listed opening hours.', 'Opening hours were absent from the captured profile.'))
check('gbp', 'gbpPhotos', 'Business profile photos', 2, 'profile',
  'At least 25 photos earn 2 points, 10–24 earn 1 and fewer than 10 earn 0.',
  'Add current photos of the business and its work to the listing.', quantities('Photos on the captured profile', n => n >= 25 ? 2 : n >= 10 ? 1 : 0))
check('gbp', 'gbpPosts', 'Recent business profile posts', 1, 'profile', 'A post in the 30-day sample earns 1 point.',
  'Publish a current service update on the business profile.', quantities('Profile posts in the recorded 30 days', n => n > 0 ? 1 : 0))
check('gbp', 'gbpDetails', 'Listing description, website and services', 1, 'profile',
  'Two or more of description, website and services present earn 1 point.',
  'Complete the missing description, website or services fields.', value => {
    const keys = ['description', 'website', 'services']
    fields(value, keys)
    const present = keys.filter(k => bool(value[k]))
    return measured(present.length >= 2 ? 1 : 0, 'The captured profile contained ' + present.length + ' of 3 details' + (present.length ? ' (' + present.join(', ') + ')' : '') + '.')
  })

check('reviews', 'reviewCount', 'Review count against local peers', 4, 'reviews',
  'At or above the peer median earns 4 points, at least half the median earns 2, and less earns 0.',
  'Invite recent customers to leave an honest review and track the count against the same local peers.',
  value => peerComparison(value, (a, m) => a >= m ? 4 : a >= m / 2 ? 2 : 0, 'Review count'))
check('reviews', 'starRating', 'Average star rating', 3, 'reviews', 'Ratings of 4.7, 4.3 and 4.0 earn 3, 2 and 1 points respectively.',
  'Review repeated concerns in recent low-star feedback and address the underlying service issue.', value => {
    const n = number(value, 1, 5)
    return measured(n >= 4.7 ? 3 : n >= 4.3 ? 2 : n >= 4 ? 1 : 0, 'The captured average rating was ' + n + ' out of 5.')
  })
check('reviews', 'reviewVelocity', 'New reviews in 90 days', 2, 'reviews',
  'Matching the 90-day local peer median earns 2 points, some new reviews below it earn 1, and zero earns 0.',
  'Start a regular review request after completed work and compare the next 90-day sample.',
  value => peerComparison(value, (a, m) => a >= m ? 2 : a > 0 ? 1 : 0, 'New reviews over the recorded 90 days'))
check('reviews', 'reviewReplies', 'Owner replies to reviews', 1, 'reviews', 'Replying to at least 80% of the sampled reviews earns 1 point.',
  'Assign someone to respond to unanswered reviews and check the next review sample.', value => {
    fields(value, ['sampled', 'replied'])
    const total = count(value.sampled)
    const replies = count(value.replied, 0, total)
    if (!total) return measured(null, 'The supplied review sample contained no reviews.')
    return measured(replies / total >= 0.8 ? 1 : 0, 'The owner replied to ' + replies + ' of ' + total + ' sampled reviews.')
  })

check('local', 'mapRank', 'Average Google Maps position', 5, 'maps',
  'Average position through 3, 10 or 20 earns 5, 3 or 1 points. Confirmed positions outside 20 earn 0.',
  'Check the listing details and nearby competitors for the recorded service search, then repeat the same locations.', mapSample)
check('local', 'organicRank', 'Organic search position', 3, 'organic',
  'A position in the first 10 earns 3 points, positions 11–20 earn 1 and outside 20 earns 0.',
  'Check that the service page answers the recorded search in the target market.', value => {
    fields(value, ['query', 'market', 'rank'])
    const r = rank(value.rank)
    const where = ' for “' + text(value.query) + '” in ' + text(value.market) + '.'
    return r === outside ? measured(0, 'The business was outside the first 20 organic results' + where)
      : measured(r <= 10 ? 3 : 1, 'The recorded organic position was ' + r + where)
  })
check('local', 'nap', 'Consistent listing contact details', 2, 'directories',
  'Zero mismatched listings earns 2 points, one mismatch earns 1 and two or more earn 0.',
  'Correct the inconsistent name, address or telephone details on the sampled listings.', value => {
    fields(value, ['checked', 'mismatches'])
    const n = count(value.checked)
    const m = count(value.mismatches, 0, n)
    if (!n) return measured(null, 'No comparable listing records were supplied.')
    return measured(m === 0 ? 2 : m === 1 ? 1 : 0, m + ' of ' + n + ' sampled listings had inconsistent contact details.')
  })
check('local', 'servicePages', 'Service and city pages', 1, 'site', 'At least five distinct service and city pages earn 1 point.',
  'Review whether the site covers the services and cities the business actually serves.', quantities('Distinct service and city pages in the site inventory', n => n >= 5 ? 1 : 0))

check('footprint', 'citations', 'Business directory listings', 3, 'directories',
  'At least six listings earn 3 points, four earn 2, two earn 1 and fewer than two earn 0.',
  'Check the relevant local directories and add accurate business details where missing.', quantities('Verified directory listings in the recorded survey', n => n >= 6 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0))
check('footprint', 'socials', 'Active social accounts', 2, 'directories', 'Two or more active accounts earn 2 points and one earns 1.',
  'Check which accounts your customers use and keep those profiles current.', quantities('Active business social accounts in the survey', n => Math.min(n, 2)))
check('footprint', 'schema', 'Structured business information', 1, 'site', 'Valid business structured data on the checked page earns 1 point.',
  'Add accurate structured business information and validate the page.',
  binary(1, 'Valid structured business information was found on the checked page.', 'Valid structured business information was absent from the checked page.'))
check('footprint', 'authority', 'Referring websites against local peers', 1, 'backlinks', 'Matching or exceeding the peer median of referring domains earns 1 point.',
  'Identify relevant local sites that mention peers and could accurately cite the business.',
  value => peerComparison(value, (a, m) => a >= m ? 1 : 0, 'Distinct referring websites'))
check('marketing', 'emailAuth', 'Email authentication records', 2, 'dns', 'A published SPF record and DMARC record each earn 1 point.',
  'Ask the email administrator to check the missing authentication records.', value => {
    fields(value, ['spf', 'dmarc'])
    const spf = bool(value.spf)
    const dmarc = bool(value.dmarc)
    return measured(Number(spf) + Number(dmarc), 'The DNS snapshot showed ' + (spf ? 'a published' : 'no') + ' SPF record and ' + (dmarc ? 'a published' : 'no') + ' DMARC record.')
  })
check('marketing', 'tracking', 'Measurement tags', 1, 'site', 'At least two of GA4, Tag Manager and a pixel detected in the checked page earn 1 point.',
  'Verify which measurement tools the business needs and confirm the intended configuration.', value => {
    const keys = ['ga4', 'gtm', 'pixel']
    fields(value, keys)
    const seen = keys.filter(key => bool(value[key]))
    return measured(seen.length >= 2 ? 1 : 0, 'The recorded page check detected ' + (seen.join(', ') || 'none of GA4, Tag Manager or a pixel') + '.')
  })
check('marketing', 'paidAds', 'Paid advertising observed', 1, 'ads', 'An advertisement observed in the sampled market earns 1 point.',
  'Review whether advertising fits the business’s acquisition plan before assigning a budget.',
  binary(1, 'An advertisement for the business appeared in the recorded sample.', 'No advertisement for the business appeared in the recorded sample.'))

export const rubric = Object.freeze(checks)
