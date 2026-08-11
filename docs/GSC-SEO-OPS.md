# GSC ops after SEO deploy

After merging the SEO/AEO masterplan:

1. Confirm live: `https://serviceghost.ai/robots.txt` and `https://serviceghost.ai/sitemap.xml`
2. In Google Search Console (apex property `serviceghost.ai`):
   - **Sitemaps** → submit `https://serviceghost.ai/sitemap.xml`
   - **Page indexing** → Validate fix on “Page with redirect” and “Crawled – currently not indexed”
   - **URL inspection** → Request indexing for allowlisted money URLs only (`/`, `/pricing`, `/assessment`, `/job-capture`, `/how-it-works`, `/about`)
3. Re-run [PageSpeed Insights](https://pagespeed.web.dev/) mobile + desktop on `/` and `/pricing`
4. Weekly: Indexed vs Not indexed, impressions, brand + “job capture” queries

Full pre-launch checklist: [`SEO-AEO-LAUNCH-GATE.md`](./SEO-AEO-LAUNCH-GATE.md)
