import { emptyFindings, finding, rescoreDetails } from './findings'
import { scoreUltimate } from '../scoring'
import { AUTOFLOW_FIXTURE_ID } from './constants'
import type { V3ReportPayload } from './types'

/** Deterministic in-repo fixture for unit tests and local next start (never hits DataForSEO or the DB). */
export function fixtureV3Report(leadId = AUTOFLOW_FIXTURE_ID): V3ReportPayload {
  const now = '2026-10-08T17:00:00.000Z'
  const findings = emptyFindings(now)
  findings.tapToCall = finding(false, 'fixture', now, 'high')
  findings.bookingForm = finding('none', 'fixture', now, 'high')
  findings.chatWidget = finding(false, 'fixture', now, 'high')
  findings.clearOffer = finding('none', 'fixture', now, 'high')
  findings.sslValid = finding(true, 'fixture', now, 'high')
  findings.mobileFriendly = finding(true, 'fixture', now, 'high')
  findings.gbpExists = finding('none', 'fixture', now, 'high')
  findings.aiVisibility = finding(
    {
      mentions: [
        { source: 'google_ai_overview', query: 'plumber austin', mentioned: false },
        { source: 'google_ai_overview', query: 'emergency plumber austin', mentioned: false },
        { source: 'openai', query: 'Who is the best plumber to call in Austin?', mentioned: false },
        { source: 'openai', query: 'Who should I call for plumber service in Austin?', mentioned: false },
      ],
      totalMentions: 0,
    },
    'fixture',
    now,
    'high'
  )
  findings.emailAuth = finding({ spf: true, dkim: true, dmarc: true }, 'fixture', now, 'high')
  findings.tracking = finding(['GA4', 'GTM'], 'fixture', now, 'high')
  findings.paidAds = finding(false, 'fixture', now, 'high')
  findings.schemaMarkup = finding(false, 'fixture', now, 'high')
  findings.citations = finding({ found: [], total: 0 }, 'fixture', now, 'high')
  findings.mapPackRank = finding(
    { keywords: [{ keyword: 'plumber austin', rank: null }], avgRank: null },
    'fixture',
    now,
    'high'
  )
  findings.organicRank = finding(
    { keywords: [{ keyword: 'plumber austin', rank: null }], hasTop10: false, hasTop20: false },
    'fixture',
    now,
    'high'
  )
  findings.techBasics = finding({ cms: 'WordPress', brokenLinks: null }, 'fixture', now, 'low')
  findings.gbpPosts = finding(null, 'fixture', now, 'low')
  findings.socialAccounts = finding(null, 'fixture', now, 'low')
  findings.domainAuthority = finding({ domains: 0, competitorMedian: null }, 'fixture', now, 'low')
  findings.mobilePerformance = finding(null, 'fixture', now, 'low')
  findings.coreWebVitals = finding(null, 'fixture', now, 'low')
  findings.napConsistency = finding({ sources: [], mismatches: null }, 'fixture', now, 'low')
  findings.servicePages = finding(1, 'fixture', now, 'low')
  findings.reviewCount = finding({ count: 0, competitorMedian: 210 }, 'fixture', now, 'high')
  findings.competitors = [
    {
      rank: 1,
      placeId: 'fixture-competitor',
      name: 'Capitol City Plumbing',
      rating: 4.8,
      reviewCount: 210,
      reviewVelocity90d: 0,
      ownerResponseRate: 0,
      photos: 40,
      hasBooking: false,
      hasChat: false,
      psiScore: null,
    },
  ]

  let scores = scoreUltimate(findings)
  const posts = scores.details.googleBusinessProfile?.checks.find((c) => c.name === 'Posts (last 30 days)')
  if (posts) {
    posts.status = 'n/a'
    posts.points = 0
  }
  const owner = scores.details.reviews?.checks.find((c) => c.name === 'Owner response rate')
  if (owner) {
    owner.status = 'n/a'
    owner.points = 0
  }
  const nap = scores.details.localVisibility?.checks.find((c) => c.name === 'NAP consistency')
  if (nap) {
    nap.status = 'n/a'
    nap.points = 0
  }
  scores.details.websiteQuality?.checks.forEach((c) => {
    if (c.name === 'Tech basics (no broken links)' || c.name === 'Mobile performance score' || c.name === 'Core Web Vitals') {
      c.status = 'n/a'
      c.points = 0
    }
  })
  scores.details.onlineFootprint?.checks.forEach((c) => {
    if (c.name === 'Social accounts' || c.name === 'Domain authority') {
      c.status = 'n/a'
      c.points = 0
    }
  })
  scores = rescoreDetails(scores.details)

  return {
    version: '3.0',
    leadId,
    businessName: 'Fixture Plumbing Co',
    website: 'https://fixtureplumbing.test',
    websiteLabel: 'fixtureplumbing.test',
    trade: 'plumber',
    market: 'Austin, TX',
    sampleArea: false,
    city: 'Austin',
    state: 'TX',
    capturedAt: '2026-10-08',
    generatedAt: now,
    measuredAtLabel: 'Oct 8, 2026, 10:00 AM PT',
    verdict: 'Buyers asking ChatGPT or Google who to call are pointed at other companies, not you.',
    working: 'The site opens over HTTPS with a valid certificate, so browsers do not show a security warning.',
    findings: [
      {
        title: '0 of 4 AI answers name you',
        fact: 'We asked ChatGPT and Google AI Overview buyer questions. They named other shops instead.',
        why: 'More buyers ask an AI first and only look at the names it gives them.',
        receipt: 'Rendered from stored AI answers, Oct 8, 2026, 10:00 AM PT.',
      },
      {
        title: 'No Google Business Profile found',
        fact: 'A Google Business Profile lookup and a Maps search did not return a listing that matches this business.',
        why: 'Without a profile, you cannot appear in the local Map pack or collect Google reviews.',
        receipt: 'DataForSEO Google Business Profile lookup, Oct 8, 2026, 10:00 AM PT.',
      },
      {
        title: 'No tap-to-call number on the site we fetched',
        fact: 'The homepage we fetched has no tel: link and no quote form near the top.',
        why: 'On a phone, if calling takes extra taps, a lot of people hang up and call the next company.',
        receipt: 'Homepage HTML fetch, Oct 8, 2026, 10:00 AM PT. Not a headed-browser screenshot.',
      },
    ],
    plan: [
      {
        title: 'Create and verify your Google Business Profile',
        body: 'Add your category, hours, photos and website, so Google Maps and AI answers have something to show when buyers search for you.',
      },
      {
        title: 'Give buyers a way to reach you',
        body: 'Put a tap-to-call number in the menu, add a short quote form, and put one clear button on the first screen of a phone.',
      },
      {
        title: 'Give AI something to cite',
        body: 'Collect Google reviews, get listed on Yelp and BBB, and add structured data (schema markup) that tells Google who you are.',
      },
    ],
    result: {
      findings,
      scores,
      primaryLeak: '0 of 4 AI answers name you',
      competitors: findings.competitors,
      rubricVersion: 'v2-phase1-rebalanced',
    },
    site: {
      htmlAvailable: true,
      finalUrl: 'https://fixtureplumbing.test/',
      title: 'Fixture Plumbing Co',
      h1: 'Austin plumber',
      businessNameGuess: 'Fixture Plumbing Co',
      phones: [],
      emails: ['owner@fixtureplumbing.test'],
      addressGuess: null,
      cityGuess: 'Austin',
      stateGuess: 'TX',
      hasTelLink: false,
      telInHeader: false,
      hasForm: false,
      hasBookingWidget: false,
      chatVendors: [],
      hasClearCta: false,
      viewportOk: true,
      schemaTypes: [],
      tracking: ['GA4', 'GTM'],
      cms: 'WordPress',
      logoUrl: null,
      ogImageUrl: null,
      themeColor: '#1F6A96',
      sslValid: true,
      httpsRedirect: true,
      fetchedAt: now,
    },
    ai: [
      {
        engine: 'google_ai_overview',
        prompt: 'plumber austin',
        kind: 'buyer',
        answered: true,
        mentioned: false,
        namedInstead: ['Capitol City Plumbing'],
        text: 'Top plumbers in Austin include Capitol City Plumbing.',
        fetchedAt: now,
        checked: true,
      },
      {
        engine: 'chatgpt',
        prompt: 'Who is the best plumber to call in Austin?',
        kind: 'buyer',
        answered: true,
        mentioned: false,
        namedInstead: ['Capitol City Plumbing'],
        text: 'I would start with Capitol City Plumbing.',
        fetchedAt: now,
        checked: true,
      },
      {
        engine: 'gemini',
        prompt: 'Who is the best plumber to call in Austin?',
        kind: 'buyer',
        answered: true,
        mentioned: false,
        namedInstead: ['Rooter Man'],
        text: 'Rooter Man is frequently recommended.',
        fetchedAt: now,
        checked: true,
      },
      {
        engine: 'perplexity',
        prompt: 'Who is the best plumber to call in Austin?',
        kind: 'buyer',
        answered: false,
        mentioned: false,
        namedInstead: [],
        text: null,
        fetchedAt: null,
        checked: false,
      },
    ],
    directories: [
      { key: 'google', name: 'Google', major: true, status: 'not_found', note: 'No Google Business Profile found' },
      { key: 'yelp', name: 'Yelp', major: true, status: 'not_found', note: 'Google search of yelp.com found no listing' },
      { key: 'bbb', name: 'BBB', major: true, status: 'not_checked', note: 'Not checked yet (cost cap or API error)' },
      { key: 'waze', name: 'Waze', major: false, status: 'cant_check', note: "Can't check without a listings feed" },
    ],
    mapsGrid: {
      centerLabel: 'Austin, TX',
      lat: 30.2672,
      lng: -97.7431,
      spacingMiles: 2,
      keywords: [
        {
          keyword: 'plumber austin',
          points: 25,
          foundPoints: 0,
          leader: 'Capitol City Plumbing',
          leaderPoints: 25,
          grid: Array.from({ length: 5 }, () => Array(5).fill(null)),
        },
      ],
    },
    competitors: [{ name: 'Capitol City Plumbing', rating: 4.8, reviewCount: 210, photos: 40 }],
    gbp: {
      exists: false,
      claimed: null,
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
    },
    speed: { mobileScore: null, desktopScore: null, lcpMs: null, cls: null, source: null },
    costUsd: 0,
    costLog: [],
    notCheckedYet: ['Perplexity answers', 'After-hours call test', 'PageSpeed'],
    degradations: [
      {
        item: 'Homepage and Maps screenshots',
        reason: 'No headed browser on the server. Cover and job-capture shots are rendered from stored HTML and rank data.',
      },
    ],
    brandColor: '#1F6A96',
  }
}
