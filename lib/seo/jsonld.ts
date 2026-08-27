import { absoluteUrl, SITE_NAME, SITE_URL } from '@/lib/seo/site'

type FaqItem = { question: string; answer: string }
type BreadcrumbItem = { name: string; path: string }
type OfferInput = {
  name: string
  description: string
  price: string
  priceCurrency?: string
  url: string
}

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/brand/favicon.svg'),
    description:
      'DFY job capture for money trades — live lead-capture site in GoHighLevel plus phone coverage so missed calls become booked jobs.',
    areaServed: [
      { '@type': 'City', name: 'Tampa' },
      { '@type': 'City', name: 'San Francisco' },
    ],
    founder: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#founder`,
      name: 'Jason Rashidnia',
      url: absoluteUrl('/about'),
      sameAs: [
        'https://jasonrashidnia.com',
        'https://www.linkedin.com/in/jasonrashidnia',
        'https://twitter.com/jasonrashidnia',
        'https://github.com/thesovereignman',
        'https://www.instagram.com/jasonrashidnia/',
      ],
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      url: absoluteUrl('/contact'),
      email: 'hello@serviceghost.ai',
    },
  }
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': `${SITE_URL}/#organization` },
    inLanguage: 'en-US',
  }
}

export function serviceSchema(opts: {
  name: string
  description: string
  url: string
  offers?: OfferInput[]
  /** Override default Tampa / San Francisco when page is geo- or trade-specific */
  areaServed?: string[]
}) {
  return {
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: opts.areaServed?.length ? opts.areaServed : ['Tampa', 'San Francisco'],
    serviceType: 'Lead capture and missed-call booking for trades',
    ...(opts.offers?.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `${SITE_NAME} offers`,
            itemListElement: opts.offers.map((o) => ({
              '@type': 'Offer',
              name: o.name,
              description: o.description,
              url: absoluteUrl(o.url),
              price: o.price,
              priceCurrency: o.priceCurrency ?? 'USD',
              availability: 'https://schema.org/InStock',
            })),
          },
        }
      : {}),
  }
}

export function faqPageSchema(faqs: FaqItem[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export function personSchema() {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#founder`,
    name: 'Jason Rashidnia',
    url: absoluteUrl('/about'),
    image: absoluteUrl('/brand/jason-rashidnia.png'),
    jobTitle: 'Founder',
    worksFor: { '@id': `${SITE_URL}/#organization` },
    description:
      'Founder of Service Ghost. Builds job-capture installs for roofing, HVAC, plumbing, and electrical — Tampa and San Francisco.',
    sameAs: [
      'https://jasonrashidnia.com',
      'https://www.linkedin.com/in/jasonrashidnia',
      'https://twitter.com/jasonrashidnia',
      'https://github.com/thesovereignman',
      'https://www.instagram.com/jasonrashidnia/',
    ],
  }
}

/** Combine schemas into a single @graph document. */
export function graphSchema(...nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  }
}

export const FLAGSHIP_OFFERS: OfferInput[] = [
  {
    name: 'Job Leak Assessment',
    description:
      'Free human-reviewed scan of your site — named findings and ranked fixes, back within a day.',
    price: '0',
    url: '/assessment',
  },
  {
    name: 'Job Capture Launch',
    description:
      'Live lead-capture site in your GoHighLevel plus Ghost on the phones and month 1 — live in 72 business hours.',
    price: '4997',
    url: '/job-capture',
  },
  {
    name: 'Website Launch',
    description: 'Live GHL capture site only — for owners whose phones are already covered.',
    price: '1997',
    url: '/pricing',
  },
  {
    name: 'Ghost Agent setup',
    description:
      'Missed-call, after-hours, and estimate follow-up coverage. Setup then $497/mo, cancel any month.',
    price: '997',
    url: '/pricing',
  },
]
