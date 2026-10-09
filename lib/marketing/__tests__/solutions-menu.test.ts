import { describe, expect, it } from 'vitest'
import { TRADES } from '@/lib/seo/pseo/trades'
import {
  SERVICES_LABEL,
  SOLUTIONS_SEE_ALL,
  WHO_WE_SERVE_LABEL,
  isServicesPath,
  isSolutionsPath,
  servicesEntries,
  solutionsWhat,
  solutionsWho,
} from '../solutions-menu'

describe('solutions menu', () => {
  it('lists every live /for trade with a one-line description', () => {
    const who = solutionsWho()
    expect(who.map((e) => e.href)).toEqual(TRADES.map((t) => `/for/${t.slug}`))
    for (const entry of who) {
      expect(entry.label.length).toBeGreaterThan(0)
      expect(entry.description.length).toBeGreaterThan(10)
      expect(entry.description).not.toMatch(/\u2014/)
      expect(entry.description + entry.label).not.toMatch(/HighLevel|GoHighLevel|GHL/i)
    }
  })

  it('lists only existing solution pages and a See all trades link', () => {
    expect(solutionsWhat().map((e) => e.href)).toEqual([
      '/ai-answering-service-for-contractors',
      '/ghost-system',
      '/ghost-care',
      '/how-it-works',
      '/assessment',
    ])
    expect(SOLUTIONS_SEE_ALL.href).toBe('/for')
    for (const entry of solutionsWhat()) {
      expect(entry.description).not.toMatch(/\u2014/)
      expect(entry.description + entry.label).not.toMatch(/HighLevel|GoHighLevel|GHL/i)
    }
  })

  it('uses the exact Who We Serve and Services trigger labels', () => {
    expect(WHO_WE_SERVE_LABEL).toBe('Who We Serve')
    expect(SERVICES_LABEL).toBe('Services')
  })

  it('lists every service page in Services with a one-line description', () => {
    expect(servicesEntries().map((e) => e.href)).toEqual(solutionsWhat().map((e) => e.href))
  })

  it('highlights Who We Serve on trades and Services on service pages', () => {
    expect(isSolutionsPath('/for/plumbing')).toBe(true)
    expect(isSolutionsPath('/ghost-system')).toBe(false)
    expect(isSolutionsPath('/pricing')).toBe(false)
    expect(isServicesPath('/ghost-system')).toBe(true)
    expect(isServicesPath('/ghost-care')).toBe(false)
    expect(isServicesPath('/pricing')).toBe(false)
    expect(isSolutionsPath('/')).toBe(false)
  })
})
