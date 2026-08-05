export type Tone = 'yellow' | 'mint' | 'coral' | 'ghost' | ''

export interface Product {
  slug: string
  name: string
  tag: string
  tone: Tone
  desc: string
  integrations: string[]
}

export interface Solution {
  slug: string
  name: string
  tone: Tone
  desc: string
}

export const PRODUCTS: Product[] = [
  {
    slug: 'ad-campaigns-ai',
    name: 'Ad Campaigns AI',
    tag: 'Acquisition',
    tone: 'yellow',
    desc: 'Auto-build, bid, and rotate Meta & Google ads against your ROAS target.',
    integrations: ['Meta', 'Google Ads', 'GA4', 'HubSpot', 'Shopify', 'Square', 'HighLevel', 'Slack'],
  },
  {
    slug: 'content-engine',
    name: 'Content Engine',
    tag: 'SEO',
    tone: 'mint',
    desc: 'Programmatic pages and posts that compound in search every week.',
    integrations: ['WordPress', 'Webflow', 'Shopify', 'GA4', 'Search Console', 'Ahrefs', 'Notion', 'Slack'],
  },
  {
    slug: 'lifecycle-loops',
    name: 'Lifecycle Loops',
    tag: 'Retention',
    tone: 'coral',
    desc: 'Email + SMS flows that detect intent, dormancy and churn signals.',
    integrations: ['Klaviyo', 'HubSpot', 'ActiveCampaign', 'Twilio', 'Postscript', 'Square', 'Shopify', 'Slack'],
  },
  {
    slug: 'creative-studio',
    name: 'Creative Studio',
    tag: 'Brand',
    tone: 'ghost',
    desc: 'On-brand visuals, video cutdowns and copy in your house style.',
    integrations: ['Figma', 'Canva', 'Meta', 'Google Ads', 'YouTube', 'TikTok', 'Dropbox', 'Slack'],
  },
  {
    slug: 'attribution-lens',
    name: 'Attribution Lens',
    tag: 'Analytics',
    tone: '' as Tone,
    desc: 'A single source of truth across ads, web, CRM and POS.',
    integrations: ['GA4', 'Meta', 'Google Ads', 'HubSpot', 'Shopify', 'Square', 'Salesforce', 'Slack'],
  },
  {
    slug: 'custom-agents',
    name: 'Custom Agents',
    tag: 'Platform',
    tone: 'yellow',
    desc: 'Build agents on our runtime — or ship a workflow we already wrote.',
    integrations: ['Zapier', 'Make', 'Slack', 'HubSpot', 'Notion', 'Airtable', 'Linear', 'GitHub'],
  },
]

export const SOLUTIONS: Solution[] = [
  { slug: 'local-services', name: 'Local services', tone: 'yellow', desc: 'HVAC, dental, legal — turn your service area into a lead pipeline.' },
  { slug: 'restaurants-retail', name: 'Restaurants & retail', tone: 'coral', desc: 'Foot traffic, loyalty, repeat orders. Built for shift managers, not CMOs.' },
  { slug: 'ecommerce', name: 'eCommerce', tone: 'mint', desc: 'Shopify & Woo. From cold paid to repeat buyer in one stack.' },
  { slug: 'home-services', name: 'Home services', tone: 'ghost', desc: 'Plumbers, roofers, landscapers. Hyper-local ads and same-week booking.' },
  { slug: 'franchises', name: 'Franchises', tone: '' as Tone, desc: 'Multi-location campaigns with brand controls per unit.' },
  { slug: 'agencies', name: 'Agencies', tone: 'yellow', desc: 'White-label our stack. Win bigger contracts, hire less.' },
]

export const BLOG_POSTS = [
  { slug: 'why-roas-is-lying', title: 'Why ROAS is a lying metric for SMBs', cat: 'Playbook', time: '7 min', author: 'Sam Okafor' },
  { slug: '12-emails-local-service', title: 'The 12 emails every local service business should send', cat: 'Playbook', time: '11 min', author: 'Mira Davies' },
  { slug: 'replaced-agency-with-4-prompts', title: 'We replaced our paid-ads agency with 4 prompts', cat: 'Field notes', time: '5 min', author: 'Sam Okafor' },
  { slug: 'programmatic-seo-restaurants', title: 'Programmatic SEO for restaurants: a 90-day teardown', cat: 'Teardown', time: '14 min', author: 'Wren Halevi' },
  { slug: 'against-monthly-decks', title: 'The case against monthly reporting decks', cat: 'Opinion', time: '4 min', author: 'Mira Davies' },
  { slug: 'whats-new-v4', title: 'What changed in v4 (and what we killed)', cat: 'Changelog', time: '3 min', author: 'Service Ghost' },
]

export const CASE_STUDIES = [
  { name: 'Pinecrest Plumbing', cat: 'Home services', metric: '3.4× booked jobs', desc: 'Built a hyper-local funnel from cold ad to confirmed appointment in 90 days.' },
  { name: 'Maple & Bone Café', cat: 'Restaurants', metric: '+186 weekly orders', desc: 'Lifecycle loops turned one-time visitors into a 6-week waitlist.' },
  { name: 'Crestwood Dental', cat: 'Local services', metric: '$14 cost-per-patient', desc: 'Replaced their PPC agency in week 2. ROAS up 4.1×.' },
  { name: 'Studio Mira', cat: 'eCommerce', metric: '-44% creative spend', desc: 'AI creative cut their freelance design bill in half, lifted CTR 28%.' },
  { name: 'Bayside HVAC', cat: 'Home services', metric: '+62% same-week bookings', desc: 'Geo-fenced campaigns across 14 zip codes, one dashboard.' },
  { name: 'Foundry Coffee', cat: 'Restaurants', metric: '1.8× wholesale leads', desc: 'B2B email sequences that closed 24 new café accounts in 60 days.' },
]
