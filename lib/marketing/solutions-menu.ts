import { TRADES } from '@/lib/seo/pseo/trades'

/** Top-level nav dropdown label. Jason lock: exact string. */
export const WHO_WE_SERVE_LABEL = 'Who We Serve'

export type SolutionsEntry = {
  href: string
  label: string
  description: string
}

/** One-line blurbs for /for/[trade] pages. Fallback is the trade urgency line. */
const TRADE_BLURBS: Record<string, string> = {
  roofing: 'Storm and leak calls answered while crews are on a roof.',
  hvac: 'No-heat and no-AC calls answered after hours.',
  plumbing: 'Burst-pipe and after-hours calls written up and sent to you.',
  electrical: 'Missed service and after-hours calls sent to you.',
  restoration: 'Storm and water jobs written up while crews are on site.',
  'garage-doors': 'Stuck-door and after-hours calls written up and sent to you.',
  'pest-control': 'After-hours pest calls answered and sent to your lead manager.',
  'windows-doors': 'Estimate requests captured on a phone, not lost in voicemail.',
  siding: 'Storm and estimate calls written up while crews are on walls.',
  insulation: 'Rebate and attic leads written up and sent to you.',
  solar: 'Consultation requests captured instead of dying in voicemail.',
  generators: 'After-hours backup-power calls written up and sent to you.',
  'tree-service': 'Storm and removal calls answered when you are in the field.',
  'pool-spa': 'Service and remodel requests captured from a phone.',
  'foundation-waterproofing': 'Water-in-basement calls written up and sent to you.',
  remodeling: 'Consult requests captured on mobile, then sent to you.',
  painting: 'Seasonal estimate requests written up and sent to you.',
  flooring: 'Showroom and phone leads captured on a mobile site.',
  landscaping: 'Seasonal and after-hours calls written up and sent to you.',
  'concrete-paving': 'Weather-window leads captured before they go quiet.',
  fencing: 'Estimate requests captured on a phone, not a brochure site.',
  locksmith: 'Rekey and after-hours calls written up and sent to you.',
  'appliance-repair': 'Service calls answered when you are already on a job.',
}

export const SERVICES_LABEL = 'Services'

export const AI_ANSWERING_HREF = '/ai-answering-service-for-contractors'
export const AI_ANSWERING_LABEL = 'AI Answering Service'

export const SOLUTIONS_WHAT: SolutionsEntry[] = [
  {
    href: AI_ANSWERING_HREF,
    label: AI_ANSWERING_LABEL,
    description: 'Compare AI receptionists, live answering and missed-call text back.',
  },
  {
    href: '/ghost-system',
    label: 'Ghost System',
    description: 'Website, phone agent, and Google profile. Live in 72 business hours.',
  },
  {
    href: '/ghost-care',
    label: 'Ghost Care',
    description: '$497/mo or $4,970/yr. Keeps the leaks closed. No contract.',
  },
  {
    href: '/how-it-works',
    label: 'How it works',
    description: 'How missed calls get answered, written up, and sent to you.',
  },
  {
    href: '/assessment',
    label: 'Free Job Leak Score',
    description: 'Free score and up to three priority findings within 48 hours.',
  },
]

export const SOLUTIONS_SEE_ALL: SolutionsEntry = {
  href: '/for',
  label: 'See all trades',
  description: 'Every niche we install for, in one list.',
}

export function solutionsWho(): SolutionsEntry[] {
  return TRADES.map((t) => ({
    href: `/for/${t.slug}`,
    label: t.name,
    description: TRADE_BLURBS[t.slug] ?? t.urgency.replace(/\u2014/g, ':'),
  }))
}

export function solutionsWhat(): SolutionsEntry[] {
  return SOLUTIONS_WHAT
}

/** Service pages in the Services mega-menu. Same five live service pages as What it does. */
export function servicesEntries(): SolutionsEntry[] {
  return SOLUTIONS_WHAT
}

export function servicesOffers(): SolutionsEntry[] {
  return SOLUTIONS_WHAT.filter((e) => e.href === '/ghost-system' || e.href === '/ghost-care')
}

export function servicesGuides(): SolutionsEntry[] {
  const order = ['/how-it-works', '/assessment', '/ai-answering-service-for-contractors']
  return order
    .map((href) => SOLUTIONS_WHAT.find((e) => e.href === href))
    .filter((e): e is SolutionsEntry => Boolean(e))
}

/** Highlight Who We Serve on trade pages only. Ghost Care and service pages have their own nav items. */
export function isSolutionsPath(pathname: string): boolean {
  return pathname === '/for' || pathname.startsWith('/for/')
}

export function isServicesPath(pathname: string): boolean {
  return (
    pathname === '/ghost-system' ||
    pathname === '/how-it-works' ||
    pathname === '/assessment' ||
    pathname.startsWith('/assessment/') ||
    pathname === '/ai-answering-service-for-contractors'
  )
}
