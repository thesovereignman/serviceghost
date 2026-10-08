import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import {
  bareDomain,
  directoryListingFound,
  findOrganicRank,
  organicDepth,
  parseOrganicSerp,
  parseRankedKeywords,
} from '../dataforseo-serp'

describe('parseOrganicSerp', () => {
  it('reads the AI Overview and the businesses it links to', () => {
    const serp = parseOrganicSerp(loadFixture('serp-cctv-atlanta.json'))
    expect(serp.keyword).toBe('CCTV installation Atlanta')
    expect(serp.datetime).toBe('2026-10-08 06:06:19 +00:00')
    expect(serp.aiOverview.shown).toBe(true)
    expect(serp.aiOverview.businessesNamed).toEqual([
      'The Camera Guys',
      'Pro Tech Multimedia Solutions LLC',
      'Security One Services',
    ])
  })

  it('reports no AI Overview when Google showed none', () => {
    const serp = parseOrganicSerp(loadFixture('serp-access-control-atlanta.json'))
    expect(serp.aiOverview).toEqual({ shown: false, text: '', businessesNamed: [], urls: [] })
    expect(serp.localPack.map(p => p.title)).toEqual([
      'Security One Services',
      'True Protection Home Security and Alarm Atlanta',
      'Pro Tech Multimedia Solutions LLC',
    ])
  })

  it('finds no organic position for advancedproptech.com in any of the 4 searches', () => {
    const files = [
      'serp-access-control-atlanta.json',
      'serp-best-access-control-atlanta.json',
      'serp-cctv-atlanta.json',
      'organic_live_advanced_loadAIO__security_camera_installation_9611.json',
    ]
    const serps = files.map(f => parseOrganicSerp(loadFixture(f)))
    expect(serps.map(s => findOrganicRank(s, 'advancedproptech.com'))).toEqual([null, null, null, null])
    expect(serps.map(organicDepth)).toEqual([18, 20, 18, 15])
  })

  it('matches an organic result by bare domain', () => {
    const serp = parseOrganicSerp(loadFixture('serp-cctv-atlanta.json'))
    const first = serp.organic[0]
    expect(findOrganicRank(serp, `https://www.${bareDomain(first.domain)}/`)).toBe(first.rank)
  })
})

describe('directoryListingFound', () => {
  it('finds no Advanced Prop Tech listing on Yelp, BBB, Angi or Nextdoor', () => {
    const checks = [
      ['yelp.com', 'organic_live_advanced__site_yelp_advanced_prop_tech_2ffb.json'],
      ['bbb.org', 'organic_live_advanced__site_bbb_advanced_prop_tech_d219.json'],
      ['angi.com', 'organic_live_advanced__site_angi_advanced_prop_tech_4a18.json'],
      ['nextdoor.com', 'organic_live_advanced__site_nextdoor_advanced_prop_tech_0030.json'],
    ]
    for (const [domain, file] of checks) {
      expect(directoryListingFound(parseOrganicSerp(loadFixture(file)), domain, 'Advanced Prop Tech')).toBe(false)
    }
  })

  it('needs both the directory domain and the business name in the title', () => {
    const serp = parseOrganicSerp({
      tasks: [{ result: [{ keyword: 'site:yelp.com "Acme Plumbing"', items: [
        { type: 'organic', rank_group: 1, domain: 'www.yelp.com', url: 'https://www.yelp.com/biz/x', title: 'Best Plumbers near Atlanta' },
        { type: 'organic', rank_group: 2, domain: 'acme.com', url: 'https://acme.com/', title: 'Acme Plumbing' },
      ] }] }],
    })
    expect(directoryListingFound(serp, 'yelp.com', 'Acme Plumbing')).toBe(false)

    serp.organic.push({ rank: 3, domain: 'm.yelp.com', url: 'https://m.yelp.com/biz/acme', title: 'ACME PLUMBING - Atlanta GA' })
    expect(directoryListingFound(serp, 'yelp.com', 'Acme Plumbing')).toBe(true)
  })
})

describe('parseRankedKeywords', () => {
  it('lists the searches the domain ranks for, best first', () => {
    const ranked = parseRankedKeywords(loadFixture('labs_ranked_keywords_live__advancedproptech.com_b0f2.json'))
    expect(ranked).toHaveLength(11)
    expect(ranked[0]).toEqual({ keyword: 'property technology solutions', rank: 11, url: 'https://www.advancedproptech.com/' })
    expect(ranked.map(k => k.rank)).toEqual([...ranked.map(k => k.rank)].sort((a, b) => a - b))
  })
})

describe('bareDomain', () => {
  it('strips the protocol, www./m. prefixes and the path', () => {
    expect(bareDomain('https://www.AdvancedPropTech.com/contact/')).toBe('advancedproptech.com')
    expect(bareDomain('m.m.yelp.com')).toBe('yelp.com')
  })
})
