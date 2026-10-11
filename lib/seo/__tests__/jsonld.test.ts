import { describe, expect, it } from 'vitest'
import {
  FLAGSHIP_OFFERS,
  GHOST_CARE_OFFERS,
  graphSchema,
  organizationSchema,
  personSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'
import { SITEMAP_PATHS } from '@/lib/seo/site'
import { allMarketPaths, allTradePaths, pseoSitemapPaths } from '@/lib/seo/pseo'

const FOUNDER_SAME_AS = [
  'https://www.linkedin.com/in/jasonrashidnia',
  'https://x.com/jasonrashidnia',
  'https://www.instagram.com/jasonrashidnia',
]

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

  it('names the founder as a Person with live profile URLs', () => {
    expect(org.founder).toMatchObject({
      '@type': 'Person',
      name: 'Jason Rashidnia',
      url: 'https://jasonrashidnia.com',
    })
    expect(org.founder.sameAs).toEqual(FOUNDER_SAME_AS)
  })

  it('disambiguates from the Ghost publishing platform and Ghost AI Systems', () => {
    expect(org.disambiguatingDescription).toMatch(/not affiliated with the Ghost publishing platform/i)
    expect(org.disambiguatingDescription).toMatch(/ghost\.org/i)
    expect(org.disambiguatingDescription).toMatch(/Ghost AI Systems/)
    expect(org.founder.name).toBe('Jason Rashidnia')
  })

  it('does not invent Organization sameAs for missing company listings', () => {
    expect(org).not.toHaveProperty('sameAs')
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

  it('keeps founder profile URLs on the Person node', () => {
    expect(person['@type']).toBe('Person')
    expect(person.name).toBe('Jason Rashidnia')
    expect(person.url).toBe('https://jasonrashidnia.com')
    for (const href of FOUNDER_SAME_AS) {
      expect(person.sameAs).toContain(href)
    }
    expect(person.sameAs).not.toContain('https://twitter.com/jasonrashidnia')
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
