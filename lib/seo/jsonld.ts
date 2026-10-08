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
      'DFY job capture for money trades — live lead-capture website you own plus phone coverage so missed calls become booked jobs.',
    areaServed: [
      { '@type': 'Country', name: 'United States' },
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
  /** Override default United States when page is geo- or trade-specific */
  areaServed?: string[]
}) {
  return {
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: opts.areaServed?.length ? opts.areaServed : ['United States'],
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
      'Founder of Service Ghost. Builds job-capture installs for high-ticket trades and home services — across the US.',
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
    name: 'Job Leak Score',
    description:
      'Free scan showing Maps rank vs competitors, AI assistant recommendations (ChatGPT, Gemini, Perplexity), review health, and after-hours coverage — back within a day.',
    price: '0',
    url: '/#scan',
  },
  {
    name: 'Ghost System Setup',
    description:
      'One-time setup: lead-capture website you own, voice agent on the phones, and Google Business Profile cleanup. Live in 72 business hours or we work free until it is.',
    price: '4997',
    url: '/book',
  },
  {
    name: 'Ghost Managed',
    description:
      'Monthly service: voice agent stays live (missed calls, after-hours, estimate follow-up), GBP management continues, ongoing leak monitoring, and monthly leak report. $500/month, cancel anytime.',
    price: '500',
    url: '/book',
  },
]
