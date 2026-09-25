import { COPY, MONEY, OFFER, ROUTES } from '@/lib/commerce/offer'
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
    description: COPY.whatIsServiceGhost,
    areaServed: { '@type': 'Country', name: 'United States' },
    founder: {
      '@type': 'Person',
      '@id': `${SITE_URL}/#founder`,
      name: 'Jason Rashidnia',
      url: absoluteUrl('/about'),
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
}) {
  return {
    '@type': 'Service',
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'United States' },
    serviceType: 'Job Capture — lead-capture site and missed-call booking for home-service companies',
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
      'Founder of Service Ghost. Builds Job Capture installs for roofing, HVAC, plumbing, and electrical companies across the US.',
  }
}

export function graphSchema(...nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes,
  }
}

export const FLAGSHIP_OFFERS: OfferInput[] = [
  {
    name: OFFER.scorecard.publicName,
    description:
      'Free private website snapshot with evidence-backed observations. Includes a website score out of 100 when all checks are available and the option to book a free Growth Assessment.',
    price: '0',
    url: ROUTES.scorecard,
  },
  {
    name: OFFER.jobCapture.name,
    description: COPY.jobCapturePriceStack,
    price: String(OFFER.jobCapture.price),
    url: ROUTES.jobCapture,
  },
  {
    name: OFFER.websiteLaunch.name,
    description: `Live GHL capture site only — ${MONEY.websiteLaunch}. For owners whose phones are already covered.`,
    price: String(OFFER.websiteLaunch.price),
    url: ROUTES.pricing,
  },
  {
    name: `${OFFER.ghostAgent.name} setup`,
    description: `Standalone Ghost Agent: ${COPY.standaloneGhost}. Not added on top of Job Capture Launch.`,
    price: String(OFFER.ghostAgent.setup),
    url: ROUTES.pricing,
  },
]
