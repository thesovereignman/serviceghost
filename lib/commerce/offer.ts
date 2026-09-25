/**
 * Single commercial source of truth for Service Ghost public surfaces.
 * Import from here — do not hard-code prices, CTAs, or geography on pages.
 */

export const OFFER = {
  jobCapture: {
    name: 'Job Capture Launch',
    price: 4997,
    deposit: 2498.5,
    balance: 2498.5,
    launchWindowBusinessHours: 72,
    includedGhostAgentMonths: 1,
  },
  websiteLaunch: {
    name: 'Website Launch',
    price: 1997,
    launchWindowBusinessHours: 72,
  },
  ghostAgent: {
    name: 'Ghost Agent',
    setup: 997,
    monthly: 497,
    billing: 'month-to-month' as const,
  },
  scorecard: {
    publicName: 'Business Leak Scorecard',
    explanatoryName: 'Growth Assessment',
    price: 0,
  },
  warmAssessment: {
    name: 'Service Ghost Assessment',
    price: 999,
  },
} as const

export const CTA = {
  primary: {
    label: 'Book Launch Call',
    href: '/book?intent=job-capture',
  },
  secondary: {
    label: 'Get Business Leak Scorecard',
    href: '/assessment',
  },
} as const

export const ICP = {
  trades: ['Roofing', 'HVAC', 'Plumbing', 'Electrical'] as const,
  tradeSlugs: ['roofing', 'hvac', 'plumbing', 'electrical'] as const,
  audience: 'owner-operated home-service companies',
  crewSize: 'roughly 1–25 trucks or crews',
  geography: 'United States',
  geographyStatement:
    'Built for owner-operated home-service companies across the US.',
  ownership:
    'You own the GoHighLevel account. We install capture and phone paths into it — we do not resell your data.',
}

export const ROUTES = {
  home: '/',
  jobCapture: '/job-capture',
  howItWorks: '/how-it-works',
  pricing: '/pricing',
  scorecard: '/assessment',
  book: '/book',
  checkout: '/checkout',
  about: '/about',
  contact: '/contact',
  trades: '/trades',
  roofing: '/roofing',
  hvac: '/hvac',
  plumbing: '/plumbing',
  electrical: '/electrical',
  missedCalls: '/missed-calls',
  afterHours: '/after-hours-answering',
  estimateFollowUp: '/estimate-follow-up',
  privacy: '/privacy',
  terms: '/terms',
  namecrawl: '/namecrawl',
} as const

export const CORE_TRADES = [
  { slug: 'roofing', name: 'Roofing', href: ROUTES.roofing },
  { slug: 'hvac', name: 'HVAC', href: ROUTES.hvac },
  { slug: 'plumbing', name: 'Plumbing', href: ROUTES.plumbing },
  { slug: 'electrical', name: 'Electrical', href: ROUTES.electrical },
] as const

export const CORE_PROBLEMS = [
  { slug: 'missed-calls', name: 'Missed calls', href: ROUTES.missedCalls },
  {
    slug: 'after-hours-answering',
    name: 'After-hours answering',
    href: ROUTES.afterHours,
  },
  {
    slug: 'estimate-follow-up',
    name: 'Estimate follow-up',
    href: ROUTES.estimateFollowUp,
  },
] as const

/** Whole dollars without cents; fractional amounts keep two decimals. */
export function formatUsd(amount: number): string {
  const hasCents = !Number.isInteger(amount)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(amount)
}

const jc = OFFER.jobCapture
const ga = OFFER.ghostAgent
const wl = OFFER.websiteLaunch

export const MONEY = {
  jobCapture: formatUsd(jc.price),
  deposit: formatUsd(jc.deposit),
  balance: formatUsd(jc.balance),
  websiteLaunch: formatUsd(wl.price),
  ghostSetup: formatUsd(ga.setup),
  ghostMonthly: formatUsd(ga.monthly),
  scorecard: '$0',
} as const

export const COPY = {
  productName: 'Service Ghost',
  category: 'Job Capture',
  heroHeadline: 'Missed calls become booked jobs.',
  heroSupport:
    'Service Ghost installs a lead-capture site in your GoHighLevel and puts a Ghost on missed and after-hours calls, so roofing, HVAC, plumbing and electrical owners stop losing jobs while they\'re on the tools.',
  nearCta: `Job Capture Launch — ${formatUsd(jc.price)} · ${formatUsd(jc.deposit)} to start`,
  depositLine: `${formatUsd(jc.deposit)} deposit to begin. ${formatUsd(jc.balance)} balance when the install goes live.`,
  launchWindow: `Live in ${jc.launchWindowBusinessHours} business hours`,
  launchWindowLong: `Target launch within ${jc.launchWindowBusinessHours} business hours after required intake and access is supplied — or we work free until it is live.`,
  month1: 'Month 1 of Ghost Agent included',
  thenMonthly: `Then ${formatUsd(ga.monthly)}/month, month-to-month`,
  jobCapturePriceStack: `${formatUsd(jc.price)} total · ${formatUsd(jc.deposit)} to start · month 1 Ghost Agent included · then ${formatUsd(ga.monthly)}/month`,
  standaloneGhost: `${formatUsd(ga.setup)} setup, then ${formatUsd(ga.monthly)}/month`,
  geography: ICP.geographyStatement,
  ownership: ICP.ownership,
  whatIsServiceGhost:
    'Service Ghost installs Job Capture for owner-operated home-service companies across the US: a lead-capture site in the client’s GoHighLevel plus Ghost coverage on missed calls, after-hours calls, and estimate follow-up so jobs book while owners stay on the tools.',
  vsReceptionist:
    'Service Ghost is not a standalone AI receptionist seat. Job Capture is a done-for-you install: lead-capture site + CRM + missed-call handling + after-hours coverage + follow-up + booking, in the client’s GoHighLevel.',
} as const
