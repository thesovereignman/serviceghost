import { describe, it, expect } from 'vitest'
import { loadFixture } from '../../load-fixture'
import { parseWebsiteCrawl } from '../website-crawl'

describe('parseWebsiteCrawl (Advanced Prop Tech crawl fixture)', () => {
  const crawl = parseWebsiteCrawl(loadFixture('crawl-advanced-prop-tech_dd8c.json'))

  it('reads the job-capture facts', () => {
    expect(crawl.tapToCall).toBe(false)
    expect(crawl.phoneOnSite).toBe('(470) 470-6964')
    expect(crawl.contactForm).toEqual({
      present: true,
      page: 'https://www.advancedproptech.com/contact/',
      onHomepage: false,
    })
    expect(crawl.booking).toBe(false)
    expect(crawl.chat).toBe(true)
  })

  it('finds no service pages among the 6 live pages', () => {
    expect(crawl.livePages.map(p => p.label)).toEqual(['Home', 'About', 'Contact', 'Careers', 'Blog', 'Privacy Policy'])
    expect(crawl.servicePages).toEqual([])
  })

  it('reads the expired certificate and the WordPress stack', () => {
    expect(crawl.ssl).toEqual({ valid: false, expiresAt: '2026-08-31T16:12:49Z' })
    expect(crawl.cms).toBe('WordPress')
    expect(crawl.viewportMeta).toBe(true)
  })

  it('treats the LinkedIn admin URL in hidden page code as unusable', () => {
    expect(crawl.socialLinks).toEqual([
      { platform: 'linkedin', url: 'https://www.linkedin.com/company/91543642/admin/', visible: false, adminUrl: true },
    ])
  })

  it('finds Google Analytics 4 as the only tracker and no local-business schema', () => {
    expect(crawl.trackers).toEqual(['Google Analytics 4'])
    expect(crawl.localBusinessSchema).toBe(false)
  })

  it('reads the name, address and phone shown on the site', () => {
    expect(crawl.nap).toEqual({
      name: 'Advanced Prop Tech, LLC',
      address: '8215 Roswell Road, Suite 935, Atlanta, GA 30350',
      phone: '(470) 470-6964',
    })
    expect(crawl.homeTitle).toBe('Home - Advanced Property Tech Solutions')
  })

  it('counts live pages outside the generic set as service pages', () => {
    const facts = parseWebsiteCrawl({
      final_url: 'https://example.com/',
      recorded_at: '2026-10-08T00:00:00Z',
      pages_crawled: [
        { url: 'https://example.com/', status: 200 },
        { url: 'https://example.com/access-control/', status: 200 },
        { url: 'https://example.com/blog/a-post/', status: 200 },
        { url: 'https://example.com/cctv/', status: 404 },
      ],
      facts: { contact_form: { present: true, page: 'https://example.com/' } },
    })
    expect(facts.servicePages).toEqual(['https://example.com/access-control/'])
    expect(facts.contactForm.onHomepage).toBe(true)
  })
})
