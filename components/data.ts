export type Product = {
  name: string;
  slug: string;
  tag: string;
  desc: string;
  tone: string;
  /** Dedicated landing (not /products/[slug]). Used by Consult Desk. */
  href?: string;
};

export const PRODUCTS: Product[] = [
  {
    name: 'Consult Desk',
    slug: 'consult-desk',
    tag: 'Advisory',
    desc: 'Free AI assessment + $20 micro sessions. Find the revenue leak before you buy the stack.',
    tone: 'mint',
    href: '/consult',
  },
  { name: 'Ad Campaigns AI', slug: 'ad-campaigns-ai', tag: 'Acquisition', desc: 'Auto-build, bid, and rotate Meta & Google ads against your ROAS target.', tone: 'yellow' },
  { name: 'Content Engine', slug: 'content-engine', tag: 'SEO', desc: 'Programmatic pages and posts that compound in search every week.', tone: 'mint' },
  { name: 'Lifecycle Loops', slug: 'lifecycle-loops', tag: 'Retention', desc: 'Email + SMS flows that detect intent, dormancy and churn signals.', tone: 'coral' },
  { name: 'Creative Studio', slug: 'creative-studio', tag: 'Brand', desc: 'On-brand visuals, video cutdowns and copy in your house style.', tone: 'ghost' },
  { name: 'Attribution Lens', slug: 'attribution-lens', tag: 'Analytics', desc: 'A single source of truth across ads, web, CRM and POS.', tone: '' },
  { name: 'Custom Agents', slug: 'custom-agents', tag: 'Platform', desc: 'Build agents on our runtime — or ship a workflow we already wrote.', tone: 'yellow' },
];

/** Products with in-app detail pages (excludes dedicated landings like Consult Desk). */
export const CATALOG_PRODUCTS = PRODUCTS.filter((p) => !p.href);

export const SOLUTIONS = [
  { name: 'Local services', slug: 'local-services', desc: 'HVAC, dental, legal — turn your service area into a lead pipeline.', tone: 'yellow' },
  { name: 'Restaurants & retail', slug: 'restaurants-retail', desc: 'Foot traffic, loyalty, repeat orders. Built for shift managers, not CMOs.', tone: 'coral' },
  { name: 'eCommerce', slug: 'ecommerce', desc: 'Shopify & Woo. From cold paid to repeat buyer in one stack.', tone: 'mint' },
  { name: 'Home services', slug: 'home-services', desc: 'Plumbers, roofers, landscapers. Hyper-local ads and same-week booking.', tone: 'ghost' },
  { name: 'Franchises', slug: 'franchises', desc: 'Multi-location campaigns with brand controls per unit.', tone: '' },
  { name: 'Agencies', slug: 'agencies', desc: 'White-label our stack. Win bigger contracts, hire less.', tone: 'yellow' },
];

export const POSTS = [
  { title: 'Why ROAS is a lying metric for SMBs', slug: 'why-roas-is-a-lying-metric', cat: 'Playbook', time: '7 min', author: 'Sam Okafor' },
  { title: 'The 12 emails every local service business should send', slug: '12-emails-local-service', cat: 'Playbook', time: '11 min', author: 'Mira Davies' },
  { title: 'We replaced our paid-ads agency with 4 prompts', slug: 'replaced-agency-with-prompts', cat: 'Field notes', time: '5 min', author: 'Sam Okafor' },
  { title: 'Programmatic SEO for restaurants: a 90-day teardown', slug: 'seo-restaurants-teardown', cat: 'Teardown', time: '14 min', author: 'Wren Halevi' },
  { title: 'The case against monthly reporting decks', slug: 'against-monthly-reporting', cat: 'Opinion', time: '4 min', author: 'Mira Davies' },
  { title: 'What changed in v4 (and what we killed)', slug: 'v4-changelog', cat: 'Changelog', time: '3 min', author: 'Service Ghost' },
];

export const CASES = [
  { name: 'Pinecrest Plumbing', cat: 'Home services', metric: '3.4× booked jobs', desc: 'Built a hyper-local funnel from cold ad to confirmed appointment.' },
  { name: 'Maple & Bone Café', cat: 'Restaurants', metric: '+186 weekly orders', desc: 'Lifecycle loops turned one-time visitors into a 6-week waitlist.' },
  { name: 'Crestwood Dental', cat: 'Local services', metric: '$14 cost-per-patient', desc: 'Replaced their PPC agency in week 2. ROAS up 4.1×.' },
  { name: 'Studio Mira', cat: 'eCommerce', metric: '-44% creative spend', desc: 'AI creative cut their freelance design bill in half, lifted CTR 28%.' },
  { name: 'Bayside HVAC', cat: 'Home services', metric: '+62% same-week bookings', desc: 'Geo-fenced campaigns across 14 zip codes, one dashboard.' },
  { name: 'Foundry Coffee', cat: 'Restaurants', metric: '1.8× wholesale leads', desc: 'B2B email sequences that closed 24 new café accounts in 60 days.' },
];
