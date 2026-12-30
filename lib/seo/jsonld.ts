import { absoluteUrl, SITE_NAME, SITE_URL } from '@/lib/seo/site'
import { SUPPORT_PHONE_RAW } from '@/lib/marketing/urls'

type FaqItem = { question: string; answer: string }
type BreadcrumbItem = { name: string; path: string }
export type OfferInput = {
  name: string
  description: string
  price: string
  priceCurrency?: string
  url: string
  /** UN/CEFACT unit: MON month, ANN year. */
  unit?: 'MON' | 'ANN'
}

const ORG_ID = `${SITE_URL}/#organization`
/** Canonical Person node lives on jasonrashidnia.com — one founder entity across sites. */
const FOUNDER_ID = 'https://jasonrashidnia.com/#person'
const FOUNDER_URL = 'https://jasonrashidnia.com'
const FOUNDER_SAME_AS = [
  'https://www.linkedin.com/in/jasonrashidnia',
  'https://x.com/jasonrashidnia',
  'https://www.instagram.com/jasonrashidnia',
] as const

const PARENT_ORG_ID = 'https://coolestcompanyever.com/#organization'
/** Florida Sunbiz legal name — one word plus .COM, not "Coolest Company Ever LLC". */
const PARENT_LEGAL_NAME = 'COOLESTCOMPANYEVER.COM LLC'

const ORG_SAME_AS = [
  'https://www.linkedin.com/company/serviceghostai/',
  'https://www.instagram.com/serviceghost.ai/',
] as const

function founderRef() {
  return {
    '@type': 'Person' as const,
    '@id': FOUNDER_ID,
    name: 'Jason Rashidnia',
    url: FOUNDER_URL,
  }
}

const COMPANYARC_ORG_ID = 'https://www.companyarc.com/#organization'
const COMPANYARC_STORY_URL = 'https://www.companyarc.com/service-ghost'

export function organizationSchema() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'ServiceGhost',
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/brand/logo.png'),
      width: 180,
      height: 180,
    },
    image: absoluteUrl('/brand/logo.png'),
    description:
      'Service Ghost installs the Ghost System for high-ticket trades and home services: a lead-capture website you own, a voice agent that answers missed and after-hours calls and hands off by message to the assigned lead manager, and Google Business Profile cleanup.',
    disambiguatingDescription:
      'Service Ghost (serviceghost.ai) is a US job-capture install company founded by Jason Rashidnia. It is not affiliated with the Ghost publishing platform (ghost.org) or Ghost AI Systems.',
    areaServed: [{ '@type': 'Country', name: 'United States' }],
    email: 'hello@serviceghost.ai',
    telephone: SUPPORT_PHONE_RAW,
    founder: founderRef(),
    parentOrganization: {
      '@type': 'Organization' as const,
      '@id': PARENT_ORG_ID,
      name: PARENT_LEGAL_NAME,
      legalName: PARENT_LEGAL_NAME,
      url: 'https://coolestcompanyever.com',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      url: absoluteUrl('/contact'),
      email: 'hello@serviceghost.ai',
      telephone: SUPPORT_PHONE_RAW,
    },
    sameAs: [...ORG_SAME_AS],
  }
}

/** Organization JSON-LD for the acquisition landing page. */
export function acquisitionOrganizationSchema() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    alternateName: 'ServiceGhost',
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/brand/logo.png'),
      width: 180,
      height: 180,
    },
    image: absoluteUrl('/brand/logo.png'),
    description:
      'Service Ghost has been acquired by CompanyArc. Service Ghost is now part of CompanyArc and focused on helping businesses get seen in AI search.',
    email: 'team@companyarc.com',
    parentOrganization: {
      '@type': 'Organization' as const,
      '@id': COMPANYARC_ORG_ID,
      name: 'CompanyArc',
      url: 'https://www.companyarc.com/',
    },
    sameAs: [COMPANYARC_STORY_URL, ...ORG_SAME_AS],
  }
}

/** WebPage JSON-LD for the acquisition landing page. */
export function acquisitionWebPageSchema() {
  return {
    '@type': 'WebPage',
    '@id': `${SITE_URL}/#webpage`,
    name: 'Service Ghost has been acquired by CompanyArc',
    url: `${SITE_URL}/`,
    description:
      'Service Ghost has been acquired by CompanyArc. Submit a request below or visit CompanyArc to read our story.',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': ORG_ID },
    mainEntity: { '@id': ORG_ID },
    relatedLink: COMPANYARC_STORY_URL,
  }
}

export function websiteSchema() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-US',
  }
}

function offerNode(o: OfferInput) {
  const shared = {
    '@type': 'Offer',
    name: o.name,
    description: o.description,
    url: absoluteUrl(o.url),
    availability: 'https://schema.org/InStock',
    priceCurrency: o.priceCurrency ?? 'USD',
  }
  if (o.unit === 'MON' || o.unit === 'ANN') {
    const yearly = o.unit === 'ANN'
    return {
      ...shared,
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: o.price,
        priceCurrency: o.priceCurrency ?? 'USD',
        unitCode: o.unit,
        unitText: yearly ? 'year' : 'month',
        referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode: o.unit },
      },
    }
  }
  return {
    ...shared,
    price: o.price,
  }
}

export function serviceSchema(opts: {
  name: string
  description: string
  url: string
  offers?: OfferInput[]
  areaServed?: string[]
  serviceType?: string
  id?: string
}) {
  return {
    '@type': 'Service',
    ...(opts.id ? { '@id': opts.id } : {}),
    name: opts.name,
    description: opts.description,
    url: absoluteUrl(opts.url),
    provider: { '@id': ORG_ID },
    areaServed: opts.areaServed?.length ? opts.areaServed : ['United States'],
    serviceType: opts.serviceType ?? 'Website and call answering installation for contractors',
    ...(opts.offers?.length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `${SITE_NAME} offers`,
            itemListElement: opts.offers.map(offerNode),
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

export function itemListSchema(opts: { name: string; items: { name: string; url: string }[] }) {
  return {
    '@type': 'ItemList',
    name: opts.name,
    numberOfItems: opts.items.length,
    itemListElement: opts.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.url),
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
    ...founderRef(),
    image: absoluteUrl('/brand/jason-rashidnia.png'),
    jobTitle: 'Founder',
    worksFor: { '@id': ORG_ID },
    description:
      'Founder of Service Ghost. Builds Ghost System installs for high-ticket trades and home services across the US.',
    sameAs: [...FOUNDER_SAME_AS],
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
    name: 'Ghost System',
    description:
      'One-time install: a lead-capture website you own, a voice agent that answers missed and after-hours calls and hands off by message to the assigned lead manager, and Google Business Profile cleanup. Live in 72 business hours of completed intake and access, or we work free until it is. Includes month one of Ghost Care.',
    price: '4997',
    url: '/ghost-system',
  },
  {
    name: 'Ghost Care',
    description:
      'Monthly: the voice agent stays live (answers missed and after-hours calls and hands off by message to the assigned lead manager), Google Business Profile management, leak monitoring, and a monthly leak report. No contract. Cancel any month. No setup fee. Can be bought on its own.',
    price: '497',
    url: '/ghost-care',
    unit: 'MON',
  },
  {
    name: 'Ghost Care Annual',
    description:
      'Ghost Care paid $4,970 upfront for the year. Same coverage as monthly. No contract beyond the prepaid year.',
    price: '4970',
    url: '/ghost-care',
    unit: 'ANN',
  },
  {
    name: 'Ghost Care Priority',
    description:
      'Optional add-on: 1-hour response during business hours. $97 per month on top of Ghost Care.',
    price: '97',
    url: '/ghost-care',
    unit: 'MON',
  },
  {
    name: 'Job Leak Scorecard',
    description:
      'Free scorecard: your Job Leak Score and up to three priority findings, emailed within 48 hours.',
    price: '0',
    url: '/assessment',
  },
]

export const GHOST_CARE_OFFERS = FLAGSHIP_OFFERS.filter((o) => o.url === '/ghost-care')
