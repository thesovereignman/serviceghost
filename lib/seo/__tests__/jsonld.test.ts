import { describe, expect, it } from 'vitest'
import {
  FLAGSHIP_OFFERS,
  graphSchema,
  organizationSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'
import { SITEMAP_PATHS } from '@/lib/seo/site'
import { allMarketPaths, allTradePaths, pseoSitemapPaths } from '@/lib/seo/pseo'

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

  it('disambiguates from Ghost AI Systems', () => {
    expect(org.disambiguatingDescription).toMatch(/not Ghost AI Systems/i)
    expect(org.founder.name).toBe('Jason Rashidnia')
  })
})

describe('Offer JSON-LD', () => {
  it('exposes Ghost System, Ghost Managed, and a free Scorecard — no $97 SKU', () => {
    const names = FLAGSHIP_OFFERS.map((o) => o.name)
    expect(names).toEqual(['Ghost System', 'Ghost Managed', 'Job Leak Scorecard'])
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Ghost System')?.price).toBe('4997')
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Ghost Managed')).toMatchObject({
      price: '497',
      unit: 'MON',
    })
    expect(FLAGSHIP_OFFERS.find((o) => o.name === 'Job Leak Scorecard')?.price).toBe('0')
    expect(FLAGSHIP_OFFERS.some((o) => o.price === '97' || o.price === '197')).toBe(false)
  })

  it('emits UnitPriceSpecification for Ghost Managed', () => {
    const node = serviceSchema({
      name: 'Ghost Managed',
      description: 'Monthly',
      url: '/ghost-managed',
      offers: FLAGSHIP_OFFERS.filter((o) => o.name === 'Ghost Managed'),
    }) as {
      hasOfferCatalog: {
        itemListElement: Array<{
          price?: string
          priceSpecification?: { '@type': string; unitCode: string; price: string }
        }>
      }
    }
    const offer = node.hasOfferCatalog.itemListElement[0]
    expect(offer.price).toBeUndefined()
    expect(offer.priceSpecification).toMatchObject({
      '@type': 'UnitPriceSpecification',
      unitCode: 'MON',
      price: '497',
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
  it('includes ghost-system and ghost-managed, omits markets children', () => {
    expect(SITEMAP_PATHS).toContain('/ghost-system')
    expect(SITEMAP_PATHS).toContain('/ghost-managed')
    expect(SITEMAP_PATHS).not.toContain('/job-capture')
    expect(allMarketPaths().length).toBeGreaterThanOrEqual(19)
    const allow = new Set<string>(SITEMAP_PATHS)
    expect(allMarketPaths().every((p) => !allow.has(p))).toBe(true)
    expect(pseoSitemapPaths()).toEqual(['/for', ...allTradePaths()])
    expect(pseoSitemapPaths().some((p) => p.startsWith('/markets/'))).toBe(false)
  })
})
