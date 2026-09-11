/** Namecrawl: sibling product on serviceghost.ai. Do not mix into Job Capture copy. */
export const NAMECRAWL_PATH = '/namecrawl' as const

function formatUsd(amount: number): string {
  const hasCents = !Number.isInteger(amount)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(amount)
}

export const NAMECRAWL = {
  name: 'Namecrawl',
  eyebrow: 'AI search publicist for people hired by name',
  headline: 'When a prospect asks ChatGPT for a designer, your name should be in the answer.',
  heroHeadline: 'Get named in the ChatGPT answer.',
  heroSub:
    'See who it names instead of you, the pages it cites, and the sentence you are missing.',
  subhead:
    'Clients used to ask a friend. Now they ask ChatGPT. The model builds a five-name list from directories, roundups, and forum threads. If you are not in those sources, you are not in the shortlist.',
  cta: 'Run the audit',
  promise:
    'We promise the answer moved, with screenshots. We do not promise a booked client.',
  close: 'If AI does not know you, it cannot recommend you.',
  href: NAMECRAWL_PATH,
  audit: {
    name: 'AI Visibility Audit',
    price: 0,
  },
  sprint: {
    name: 'Placement Sprint',
    price: 299,
    days: 21,
    placements: 3,
  },
  retainer: {
    name: 'Named In ChatGPT',
    price: 149,
  },
  categories: [
    { value: 'ux', label: 'UX designer' },
    { value: 'product', label: 'Product designer' },
    { value: 'fractional', label: 'Fractional operator' },
    { value: 'other', label: 'Other, hired by name' },
  ],
} as const

export const NAMECRAWL_MONEY = {
  audit: 'Free',
  sprint: formatUsd(NAMECRAWL.sprint.price),
  retainer: `${formatUsd(NAMECRAWL.retainer.price)}/mo`,
} as const
