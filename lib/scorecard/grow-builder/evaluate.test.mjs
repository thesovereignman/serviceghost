import assert from 'node:assert/strict'
import { test } from 'vitest'
import { isDeepStrictEqual } from 'node:util'
import { evaluateGrow } from './evaluate.mjs'
import { rubric } from './rubric.mjs'

const business = { host: 'orchard.example', name: 'Orchard Books', market: 'Fresno, California', trade: 'Bookshop' }
const asOf = '2025-08-02'
const packet = (sources = [], owner = business) => ({ mode: 'fixture', asOf, business: owner, sources })
const source = (kind, observations, id = kind, host = business.host) => ({
  host, id, kind, title: 'Recorded ' + kind, reference: 'sources/' + id + '.json', observedAt: asOf, observations,
})
const run = input => evaluateGrow(input, input.business.host)
const result = (report, id) => report.checks.find(check => check.id === id)
const prompts = [{ query: 'First local service question?', mentioned: true }, { query: 'Second local service question?', mentioned: true }]

const complete = {
  ai: { googleAi: { engine: 'Google AI Overview', prompts }, chatAi: { engine: 'OpenAI GPT with web search', prompts } },
  site: { tapToCall: true, bookingForm: 'form_and_booking', chat: true, clearOffer: 'both', https: true,
    mobileFriendly: true, brokenLinks: { checked: 11, broken: 0 }, servicePages: 7, schema: true, tracking: { ga4: true, gtm: true, pixel: false } },
  'owner-records': { afterHours: { sampled: 2, answered: 2 }, followUp: { sampled: 4, withinTarget: 4, targetMinutes: 10 } },
  performance: { mobilePerformance: 92, coreWebVitals: { lcpMs: 2210, inpMs: 140, cls: 0.09 } },
  profile: { gbpClaim: 'claimed', gbpCategories: { primaryMatches: true, secondaryMatches: 2 }, gbpHours: true, gbpPhotos: 30,
    gbpPosts: 2, gbpDetails: { description: true, website: true, services: true } },
  reviews: { reviewCount: { business: 240, peers: [91, 86, 41] }, starRating: 4.9,
    reviewVelocity: { business: 21, peers: [8, 15, 2] }, reviewReplies: { replied: 4, sampled: 5 } },
  maps: { mapRank: { query: 'bookshop', market: business.market, positions: [2, 1, 3] } },
  organic: { organicRank: { query: 'bookshop', market: business.market, rank: 6 } },
  directories: { nap: { checked: 4, mismatches: 0 }, citations: 9, socials: 2 },
  backlinks: { authority: { business: 39, peers: [12, 18, 20] } },
  dns: { emailAuth: { spf: true, dmarc: true } }, ads: { paidAds: true },
}
test('all 34 v3 checks sum to 100 possible points and each scored finding cites its observation', () => {
  assert.equal(rubric.length, 34)
  const report = run(packet(Object.entries(complete).map(([kind, values]) => source(kind, values))))
  assert.deepEqual([report.earned, report.possible, report.score, report.measuredCount, report.checkCount], [100, 100, 100, 34, 34])
  assert.equal(report.categories.length, 8)
  assert.equal(report.priorities.length, 0)
  for (const check of report.checks) {
    assert.equal(check.status, 'pass')
    assert.equal(check.sourceIds.length, 1)
    assert.ok(Object.hasOwn(complete[check.sourceIds[0]], check.id))
    assert.ok(check.finding && check.rule)
  }
})

test('no evidence produces a null score for every check, category, and overall', () => {
  const report = run(packet())
  assert.deepEqual([report.score, report.earned, report.possible, report.totalPossible], [null, 0, 0, 100])
  assert.ok(report.categories.every(c => c.score === null && c.possible === 0 && c.measuredCount === 0))
  assert.ok(report.checks.every(c => c.points === null && c.status === 'unscored'))
  assert.equal(report.priorities.length, 0)
})
test('missing owner logs request dated aggregate counts while leaving follow-up checks unscored', () => {
  const report = run(packet([source('site', { tapToCall: true })]))
  const coverage = result(report, 'afterHours')
  const followUp = result(report, 'followUp')
  expectMissing(coverage, /dated call-log summary.*after-hours calls.*number answered/i)
  expectMissing(followUp, /target in minutes.*same dated period.*total inquiries.*number answered within that target/i)
  assert.deepEqual([report.earned, report.possible, report.priorities.length], [4, 4, 0])
  assert.match(result(report, 'tapToCall').rule, /telephone link on the captured first mobile screen/)

  function expectMissing(check, expectedText) {
    assert.deepEqual([check.status, check.points, check.action], ['unscored', null, null])
    assert.match(check.finding, expectedText)
  }
})
test('distinguishes an observed zero, reported unavailable, incomplete measurements and empty samples', () => {
  const report = run(packet([source('site', { tapToCall: false, chat: { unavailable: 'Consent wall prevented inspection.' }, clearOffer: null }),
    source('reviews', { reviewCount: { business: 17 }, reviewReplies: { sampled: 0, replied: 0 } })]))
  assert.deepEqual([report.score, report.earned, report.possible, report.measuredCount], [0, 0, 4, 1])
  assert.deepEqual(report.priorities.map(c => c.id), ['tapToCall'])
  for (const id of ['chat', 'clearOffer', 'reviewCount', 'reviewReplies']) assert.equal(result(report, id).points, null)
  assert.equal(result(report, 'chat').finding, 'Consent wall prevented inspection.')
})
test('contradictory observations remain unscored; duplicate agreement does not multiply points', () => {
  const sources = [source('site', { tapToCall: true, chat: true }, 'first'), source('site', { tapToCall: false, chat: true }, 'second')]
  const report = run(packet(sources))
  assert.equal(result(report, 'tapToCall').status, 'unscored')
  assert.deepEqual(result(report, 'tapToCall').sourceIds, ['first', 'second'])
  assert.deepEqual([result(report, 'chat').points, report.possible], [3, 3])
})
test('requires the expected job host, business-scoped sources, distinct IDs and valid dates', () => {
  const observation = source('site', { chat: false })
  assert.throws(() => evaluateGrow(packet(), 'other.example'), /requested website/)
  assert.throws(() => run(packet([{ ...observation, host: 'other.example' }])), /another business/)
  assert.throws(() => run(packet([observation, observation])), /duplicate source ID/)
  assert.throws(() => run(packet([{ ...observation, observedAt: '2025-02-30' }])), /calendar date/)
  assert.throws(() => run(packet([{ ...observation, observedAt: '2025-08-03' }])), /follows the report/)
  assert.throws(() => run({ ...packet(), asOf: '2999-01-01' }), /future/)
})
test('rejects unknown checks and misclassified, fabricated, or out-of-range observations', () => {
  assert.throws(() => run(packet([source('dns', { chat: true })])), /Wrong source kind/)
  assert.throws(() => run(packet([source('reviews', { points: 4 })])), /unknown check/)
  assert.throws(() => run(packet([source('reviews', { starRating: 6 })])), /valid range/)
  assert.throws(() => run(packet([source('site', { tapToCall: 'No' })])), /true or false/)
  assert.throws(() => run(packet([source('owner-records', { afterHours: { sampled: 1, answered: 2 } })])), /valid range/)
  assert.throws(() => run(packet([source('ai', { googleAi: complete.ai.chatAi })])), /provider/)
  assert.throws(() => run(packet([source('ai', { chatAi: complete.ai.googleAi })])), /provider/)
  assert.throws(() => run(packet([source('maps', { mapRank: { ...complete.maps.mapRank, market: 'Another city' } })])), /market/)
})
test('an incomplete Maps search or ambiguous censored average contributes zero possible points', () => {
  const ranked = positions => run(packet([source('maps', { mapRank: { query: 'bookshop', market: business.market, positions } })]))
  for (const observations of [[], [null], [2, 'outside_top_20']]) assert.equal(ranked(observations).score, null)
  assert.equal(ranked(['outside_top_20']).score, 0)
  assert.equal(ranked([2, 3]).score, 100)
})
test('a single mutation changes only its scored finding without changing another business’s output', () => {
  const home = packet([source('reviews', { starRating: 4.8, reviewReplies: { replied: 2, sampled: 5 } })])
  const other = { ...business, host: 'electrical.example', name: 'Electrical Shop', trade: 'Electrician' }
  const neighbor = packet([source('site', { tapToCall: false }, 'electrical-site', other.host)], other)
  const prior = run(home)
  const independent = JSON.stringify(run(neighbor))
  home.sources[0].observations.starRating = 4.1
  const revised = run(home)
  assert.deepEqual(revised.checks.filter((check, index) => !isDeepStrictEqual(prior.checks[index], check)).map(c => c.id), ['starRating'])
  assert.deepEqual([prior.earned, revised.earned], [3, 1])
  assert.equal(JSON.stringify(run(neighbor)), independent)
  assert.ok(!JSON.stringify(run(neighbor)).includes(business.name))
})
