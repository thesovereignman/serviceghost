import type { Metric, Signal, PainCluster, Campaign, Guardrail, Draft, Report, Recommendation } from './schema'

export const SEED_METRICS: Metric[] = [
  {
    id: 'monthly-revenue',
    label: 'Monthly Revenue',
    value: '$14,200',
    delta: '+18%',
    deltaDir: 'up',
    sentiment: 'healthy',
    sparkline: [8200, 9100, 10400, 11800, 12200, 13500, 14200],
  },
  {
    id: 'jobs-booked',
    label: 'Jobs Booked',
    value: '47',
    delta: '+12%',
    deltaDir: 'up',
    sentiment: 'healthy',
    sparkline: [28, 31, 35, 38, 41, 44, 47],
  },
  {
    id: 'quote-requests',
    label: 'Quote Requests',
    value: '124',
    delta: '+31%',
    deltaDir: 'up',
    sentiment: 'healthy',
    sparkline: [62, 74, 88, 95, 108, 117, 124],
  },
  {
    id: 'service-views',
    label: 'Service Views',
    value: '3,841',
    delta: '+9%',
    deltaDir: 'up',
    sentiment: 'attention',
    sparkline: [2900, 3050, 3200, 3400, 3550, 3720, 3841],
  },
  {
    id: 'missed-calls',
    label: 'Missed Calls',
    value: '19',
    delta: '+4',
    deltaDir: 'up',
    sentiment: 'problem',
    sparkline: [8, 10, 11, 13, 15, 16, 19],
  },
]

export const SEED_SIGNALS: Signal[] = [
  {
    id: 'sig-1',
    category: 'performance',
    severity: 'critical',
    headline: 'No HTTPS on primary domain',
    claim: 'Site loads over HTTP, triggering browser "Not Secure" warnings that reduce form conversions by up to 30%.',
    confidence: 97,
    source: 'PageSpeed Insights API — audit:is-on-https',
  },
  {
    id: 'sig-2',
    category: 'opportunity',
    severity: 'warning',
    headline: 'Missing Google Business Profile CTA link',
    claim: 'GBP listing has no website link, costing an estimated 40–60 clicks/month in zero-effort referral traffic.',
    confidence: 91,
    source: 'Google Places API — businessProfile.websiteUri null',
  },
  {
    id: 'sig-3',
    category: 'risk',
    severity: 'warning',
    headline: 'Review velocity dropped 62% last 90 days',
    claim: 'Businesses with <1 review/month lose 15% of local pack impressions vs peers at 4+/month.',
    confidence: 84,
    source: 'Google Places API — reviews.relativePublishTimeDescription',
  },
  {
    id: 'sig-4',
    category: 'account_health',
    severity: 'info',
    headline: 'Core Web Vitals: LCP 4.1 s (poor)',
    claim: 'LCP above 4 s places site in the bottom 25th percentile; Google CWV ranking factor active since 2021.',
    confidence: 99,
    source: 'PageSpeed Insights API — metrics.largest-contentful-paint',
  },
]

export const SEED_PAIN_CLUSTERS: PainCluster[] = [
  {
    id: 'pc-1',
    title: 'Invisible after 5 PM',
    confidence: 88,
    body: 'Majority of HVAC/plumbing emergency calls happen evenings and weekends. Without a live-answer or callback system, prospects bounce to the next competitor within 3 minutes.',
    hook: '"Your site goes dark the moment homeowners need you most — let\'s fix that."',
  },
  {
    id: 'pc-2',
    title: 'Quote leakage',
    confidence: 76,
    body: 'Prospects request quotes via form but receive no auto-confirmation. Studies show 50% of B2C leads go cold within 5 minutes of submitting a form without a response.',
    hook: '"Every unanswered form is money walking out the door."',
  },
  {
    id: 'pc-3',
    title: 'Trust gap vs national chains',
    confidence: 72,
    body: 'National franchise competitors spend heavily on review aggregation. Local operators with <20 reviews lose 40% of undecided prospects to brands with 200+ reviews, even at higher price points.',
    hook: '"Customers choose the name they\'ve seen before — let\'s make that name yours."',
  },
]

export const SEED_CAMPAIGN: Campaign = {
  id: 'camp-1',
  goal: 'Book 5 HVAC maintenance contracts before peak summer season',
  angle: 'Prevention-first — position service as avoiding a $3,000 emergency, not just a tune-up',
  channels: ['Cold email (primary)', 'Google Business Post', 'SMS follow-up (day 3)'],
  trackingPlan: 'UTM params on all links → Google Analytics 4 goal: /thank-you page view. Weekly screenshot of GA4 traffic report shared in Slack.',
  utm: 'utm_source=serviceghost&utm_medium=cold-email&utm_campaign=hvac-prevention-q3',
}

export const SEED_GUARDRAILS: Guardrail[] = [
  { id: 'g-1', label: 'Auto-send emails without approval', allowed: false },
  { id: 'g-2', label: 'Auto-spend on ads or paid placements', allowed: false },
  { id: 'g-3', label: 'Scrape sites beyond allowed prospect list', allowed: false },
  { id: 'g-4', label: 'Publish content to client accounts directly', allowed: false },
  { id: 'g-5', label: 'Draft and queue cold emails for human review', allowed: true },
  { id: 'g-6', label: 'Generate reports and recommendations for operator', allowed: true },
  { id: 'g-7', label: 'Surface signals and pain clusters for review', allowed: true },
]

export const SEED_DRAFTS: Draft[] = [
  {
    id: 'draft-1',
    prospectName: 'Blue Ridge Plumbing',
    businessType: 'Plumbing',
    typeTag: 'cold-email',
    subject: 'Your Google listing has no website — costing you ~50 clicks/month',
    body: "Hi Mike,\n\nI ran a quick audit on Blue Ridge Plumbing and spotted something immediately: your Google Business Profile has no website link. That's roughly 40–60 homeowners a month who wanted to learn more, tapped your listing, and had nowhere to go.\n\nI help local service businesses fix exactly this. Would a 15-minute call make sense this week?\n\nBest,\nJason",
    status: 'draft',
    priority: 'P1',
    createdAt: new Date('2026-06-12T10:00:00Z'),
  },
  {
    id: 'draft-2',
    prospectName: 'Summit HVAC Services',
    businessType: 'HVAC',
    typeTag: 'follow-up',
    subject: 'Following up — HVAC season is 6 weeks out',
    body: "Hi Sarah,\n\nJust circling back from last week. Peak HVAC season hits in about 6 weeks — homeowners start searching for maintenance contracts now.\n\nYour site is still loading in 4.1 seconds. Competitors at 1.2s are capturing those searches first. Happy to walk through what a fix looks like — takes about 30 days.\n\nJason",
    status: 'draft',
    priority: 'P0',
    createdAt: new Date('2026-06-13T09:30:00Z'),
  },
  {
    id: 'draft-3',
    prospectName: 'Lakeside Electrical',
    businessType: 'Electrical',
    typeTag: 'cold-email',
    subject: 'Quick question about your Google reviews',
    body: "Hi Tom,\n\nNoticed Lakeside Electrical hasn't had a new Google review in 3 months. In competitive local markets, that signals to both customers and Google's algorithm that activity has slowed.\n\nI work with service contractors to set up a simple, automated review request flow post-job. Mind if I send over a quick overview?\n\nJason",
    status: 'approved',
    priority: 'P2',
    createdAt: new Date('2026-06-10T14:00:00Z'),
  },
  {
    id: 'draft-4',
    prospectName: 'Metro Roofing Co',
    businessType: 'Roofing',
    typeTag: 'cold-email',
    subject: 'Your site is flagged "Not Secure" — here\'s the fix',
    body: "Hi Dave,\n\nMetro Roofing's website is still on HTTP — Chrome flags it as \"Not Secure\" in the address bar. That kills trust before a visitor even reads your services page.\n\nSSL install is usually 30 minutes and the ROI is immediate. Want me to handle it?\n\nJason",
    status: 'rejected',
    priority: 'P1',
    createdAt: new Date('2026-06-09T11:00:00Z'),
  },
]

export const SEED_REPORT: Report = {
  period: 'Week of Jun 9–13, 2026',
  recommendation: 'Prioritize the 19 missed calls as your single highest-leverage action this week. At a $280 average job value and 25% close rate, each missed call costs roughly $70. Fixing your after-hours callback alone is worth ~$1,330/month.',
  sourceEvidence: [
    'Google Places API: 19 unanswered call intents detected in GBP Q&A',
    'PageSpeed Insights: LCP 4.1s — bottom 25th percentile nationally',
    'Internal: quote-to-book conversion 37.9% (industry avg 42%)',
  ],
  campaignSummary: 'HVAC prevention campaign queued: 2 cold emails pending approval, 1 follow-up scheduled. Expected pipeline: 5–8 new quote requests within 14 days if emails deploy this week.',
  publishingWarning: 'Nothing in this report has been published. All email drafts require manual approval before sending. No ad spend has been authorized.',
}

export const SEED_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-1',
    title: 'Enable SSL on primary domain',
    body: 'Purchase and install SSL cert via host control panel. Eliminates "Not Secure" warning, unblocks Google ranking signal, expected +12% form conversion uplift.',
    priority: 'P0',
    status: 'pending',
  },
  {
    id: 'rec-2',
    title: 'Add website link to Google Business Profile',
    body: 'Log in to GBP dashboard → Info → Website. Recovers ~50 organic clicks/month at zero cost.',
    priority: 'P1',
    status: 'in-review',
  },
  {
    id: 'rec-3',
    title: 'After-hours callback system',
    body: 'Set up a $29/mo missed-call text-back (e.g., Missed Call Text Back). Captures leads that currently bounce to competitors after 5 PM and weekends.',
    priority: 'P1',
    status: 'pending',
  },
]
