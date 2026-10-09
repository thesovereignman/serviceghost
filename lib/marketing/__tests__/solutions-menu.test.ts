import { describe, expect, it } from 'vitest'
import { MENU_ICON_NAMES, menuIconName } from '@/components/daylight/menu-icons'
import { TRADES } from '@/lib/seo/pseo/trades'
import {
  AI_ANSWERING_LABEL,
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
    const answering = solutionsWhat().find((e) => e.href === '/ai-answering-service-for-contractors')
    expect(answering?.label).toBe(AI_ANSWERING_LABEL)
    expect(answering?.label).toBe('AI Answering Service')
    expect(answering?.description).toBe(
      'Compare AI receptionists, live answering and missed-call text back.'
    )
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

  it('maps a Lucide icon for every Who We Serve and Services entry', () => {
    const hrefs = [
      ...solutionsWho().map((e) => e.href),
      ...solutionsWhat().map((e) => e.href),
      SOLUTIONS_SEE_ALL.href,
      '/pricing',
      '/book',
    ]
    for (const href of hrefs) {
      expect(menuIconName(href)).not.toBe('CircleHelp')
      expect(MENU_ICON_NAMES[href]).toBeTruthy()
    }
    expect(menuIconName('/for/solar')).toBe('Sun')
    expect(menuIconName('/for')).toBe('LayoutGrid')
    expect(menuIconName('/ai-answering-service-for-contractors')).toBe('PhoneCall')
    expect(menuIconName('/unknown')).toBe('CircleHelp')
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
