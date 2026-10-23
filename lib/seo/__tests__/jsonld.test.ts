import { describe, expect, it } from 'vitest'
import {
  FLAGSHIP_OFFERS,
  GHOST_CARE_OFFERS,
  graphSchema,
  organizationSchema,
  personSchema,
  serviceSchema,
  websiteSchema,
} from '@/lib/seo/jsonld'
import { SITEMAP_PATHS } from '@/lib/seo/site'
import { allMarketPaths, allTradePaths, pseoSitemapPaths } from '@/lib/seo/pseo'

const FOUNDER_SAME_AS = [
  'https://www.linkedin.com/in/jasonrashidnia',
  'https://x.com/jasonrashidnia',
  'https://www.instagram.com/jasonrashidnia',
]

const ORG_SAME_AS = [
  'https://www.linkedin.com/company/serviceghostai/',
  'https://www.instagram.com/serviceghost.ai/',
]

const SCHEMA_ORG_TYPES = new Set([
  'Organization',
  'Person',
  'ImageObject',
  'Country',
  'ContactPoint',
  'WebSite',
  'Service',
  'Offer',
  'OfferCatalog',
  'UnitPriceSpecification',
  'QuantitativeValue',
  'FAQPage',
  'Question',
  'Answer',
  'ItemList',
  'ListItem',
  'BreadcrumbList',
])

/** schema.org terms used on Organization / Person / WebSite in this graph. */
const SCHEMA_ORG_PROPERTIES = new Set([
  'name',
  'alternateName',
  'legalName',
  'url',
  'logo',
  'image',
  'description',
  'disambiguatingDescription',
  'areaServed',
  'email',
  'telephone',
  'founder',
  'parentOrganization',
  'contactPoint',
  'sameAs',
  'contactType',
  'publisher',
  'inLanguage',
  'jobTitle',
  'worksFor',
  'width',
  'height',
])

function collectNodes(value: unknown, acc: Record<string, unknown>[] = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectNodes(item, acc)
    return acc
  }
  if (value && typeof value === 'object') {
    const rec = value as Record<string, unknown>
    if (typeof rec['@type'] === 'string') acc.push(rec)
    for (const [key, child] of Object.entries(rec)) {
      if (key === '@type' || key === '@id' || key === '@context') continue
      collectNodes(child, acc)
    }
  }
  return acc
}

describe('Organization JSON-LD', () => {
  const org = organizationSchema()

  it('has one Service Ghost Organization with a PNG logo >= 112px', () => {
    expect(org['@type']).toBe('Organization')
    expect(org['@id']).toBe('https://serviceghost.ai/#organization')
    expect(org.name).toBe('Service Ghost')
    expect(org.alternateName).toBe('ServiceGhost')
    expect(org.logo['@type']).toBe('ImageObject')
    expect(org.logo.url).toBe('https://serviceghost.ai/brand/logo.png')
    expect(org.logo.width).toBeGreaterThanOrEqual(112)
    expect(org.logo.height).toBeGreaterThanOrEqual(112)
  })

  it('references the canonical jasonrashidnia.com Person as founder', () => {
    expect(org.founder).toEqual({
      '@type': 'Person',
      '@id': 'https://jasonrashidnia.com/#person',
      name: 'Jason Rashidnia',
      url: 'https://jasonrashidnia.com',
    })
    expect(JSON.stringify(org)).not.toContain('serviceghost.ai/#founder')
  })

  it('points parentOrganization at the Sunbiz legal name of the LLC', () => {
    expect(org.parentOrganization).toEqual({
      '@type': 'Organization',
      '@id': 'https://coolestcompanyever.com/#organization',
      name: 'COOLESTCOMPANYEVER.COM LLC',
      legalName: 'COOLESTCOMPANYEVER.COM LLC',
      url: 'https://coolestcompanyever.com',
    })
  })

  it('disambiguates from the Ghost publishing platform and Ghost AI Systems', () => {
    expect(org.disambiguatingDescription).toMatch(/not affiliated with the Ghost publishing platform/i)
    expect(org.disambiguatingDescription).toMatch(/ghost\.org/i)
    expect(org.disambiguatingDescription).toMatch(/Ghost AI Systems/)
    expect(org.founder.name).toBe('Jason Rashidnia')
  })

  it('lists only confirmed company profiles on Organization sameAs', () => {
    expect(org.sameAs).toEqual(ORG_SAME_AS)
    expect(org.sameAs).not.toContain('https://x.com/ServiceGhost')
    expect(org.sameAs).not.toContain('https://www.youtube.com/@serviceghost')
    expect(org.sameAs).not.toContain('https://youtube.com/@serviceghost')
  })

  it('does not claim the Ghost books jobs or use retired offer names', () => {
    const blob = [
      org.description,
      org.disambiguatingDescription,
      ...FLAGSHIP_OFFERS.flatMap((o) => [o.name, o.description]),
    ].join('\n')
    expect(blob).not.toMatch(/books jobs|books appointments/i)
    expect(blob).not.toMatch(/Job Capture Launch|Website Launch|Ghost Agent|Ghost Managed/)
  })
})

describe('Person JSON-LD', () => {
  const person = personSchema()

  it('is the same Person entity as jasonrashidnia.com/#person', () => {
    expect(person['@type']).toBe('Person')
    expect(person['@id']).toBe('https://jasonrashidnia.com/#person')
    expect(person.name).toBe('Jason Rashidnia')
    expect(person.url).toBe('https://jasonrashidnia.com')
    expect(person['@id']).toBe(organizationSchema().founder['@id'])
  })

  it('keeps founder profile URLs on the Person node and drops unconfirmed GitHub', () => {
    for (const href of FOUNDER_SAME_AS) {
      expect(person.sameAs).toContain(href)
    }
    expect(person.sameAs).not.toContain('https://twitter.com/jasonrashidnia')
    expect(person.sameAs.some((href) => href.includes('github.com'))).toBe(false)
  })
})

describe('JSON-LD document', () => {
  const page = graphSchema(organizationSchema(), websiteSchema(), personSchema())

  it('parses as a schema.org @graph with valid types and properties', () => {
    const parsed = JSON.parse(JSON.stringify(page)) as {
      '@context': string
      '@graph': Record<string, unknown>[]
    }
    expect(parsed['@context']).toBe('https://schema.org')
    expect(Array.isArray(parsed['@graph'])).toBe(true)
    const nodes = collectNodes(parsed)
    expect(nodes.length).toBeGreaterThan(3)
    for (const node of nodes) {
      expect(SCHEMA_ORG_TYPES.has(node['@type'] as string)).toBe(true)
      for (const key of Object.keys(node)) {
        if (key.startsWith('@')) continue
        expect(SCHEMA_ORG_PROPERTIES.has(key)).toBe(true)
      }
    }
  })
})

describe('Offer JSON-LD', () => {
  it('exposes Ghost System, Ghost Care (monthly, annual, Priority), and a free Scorecard', () => {
    const names = FLAGSHIP_OFFERS.map((o) => o.name)
    expect(names).toEqual([
      'Ghost System',
      'Ghost Care',
      'Ghost Care Annual',
      'Ghost Care Priority',
      'Job Leak Scorecard',
    ])
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Ghost System')?.price).toBe('4997')
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Ghost Care')).toMatchObject({
      price: '497',
      unit: 'MON',
      url: '/ghost-care',
    })
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Ghost Care Annual')).toMatchObject({
      price: '4970',
      unit: 'ANN',
      url: '/ghost-care',
    })
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Ghost Care Priority')).toMatchObject({
      price: '97',
      unit: 'MON',
      url: '/ghost-care',
    })
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Job Leak Scorecard')?.price).toBe('0')
    expect(FLAGSHIP_OFFERS.some((o) => o.price === '197')).toBe(false)
    expect(FLAGSHIP_OFFERS.some((o) => o.name === 'Ghost Managed')).toBe(false)
  })

  it('emits UnitPriceSpecification for Ghost Care monthly, annual, and Priority', () => {
    const node = serviceSchema({
      name: 'Ghost Care',
      description: 'Monthly care',
      url: '/ghost-care',
      offers: GHOST_CARE_OFFERS,
    }) as {
      hasOfferCatalog: {
        itemListElement: Array<{
          name: string
          price?: string
          priceSpecification?: { '@type': string; unitCode: string; price: string }
        }>
      }
    }
    const byName = Object.fromEntries(node.hasOfferCatalog.itemListElement.map((o) => [o.name, o]))
    expect(byName['Ghost Care'].price).toBeUndefined()
    expect(byName['Ghost Care'].priceSpecification).toMatchObject({
      '@type': 'UnitPriceSpecification',
      unitCode: 'MON',
      price: '497',
    })
    expect(byName['Ghost Care Annual'].priceSpecification).toMatchObject({
      '@type': 'UnitPriceSpecification',
      unitCode: 'ANN',
      price: '4970',
    })
    expect(byName['Ghost Care Priority'].priceSpecification).toMatchObject({
      '@type': 'UnitPriceSpecification',
      unitCode: 'MON',
      price: '97',
    })
  })

  it('keeps a single Organization node when page graphs omit organizationSchema', () => {
    const page = graphSchema(
      serviceSchema({
        name: 'Ghost System',
        description: 'Install',
        url: '/ghost-system',
        offers: FLAGSHIP_OFFERS,
      })
    )
    const types = page['@graph'].map((n) => n['@type'])
    expect(types.filter((t) => t === 'Organization')).toHaveLength(0)
    expect(types).toContain('Service')
  })
})

describe('sitemap allowlist', () => {
  it('includes ghost-system and ghost-care, omits markets children', () => {
    expect(SITEMAP_PATHS).toContain('/ghost-system')
    expect(SITEMAP_PATHS).toContain('/ghost-care')
    expect(SITEMAP_PATHS).toContain('/ai-answering-service-for-contractors')
    expect(SITEMAP_PATHS).not.toContain('/ghost-managed')
    expect(SITEMAP_PATHS).not.toContain('/job-capture')
    expect(allMarketPaths().length).toBeGreaterThanOrEqual(19)
    const allow = new Set<string>(SITEMAP_PATHS)
    expect(allMarketPaths().every((p) => !allow.has(p))).toBe(true)
    expect(pseoSitemapPaths()).toEqual(['/for', ...allTradePaths()])
    expect(pseoSitemapPaths().some((p) => p.startsWith('/markets/'))).toBe(false)
  })
})
