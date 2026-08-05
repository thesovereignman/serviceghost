# Service Ghost Prospecting Hub Handoff

Last updated: 2026-08-01

## Business Direction

Service Ghost should be built as an internal SMB prospecting and fulfillment engine, not as a broad SaaS product yet.

The core offer:

> We upgrade a local business's digital presence into a local lead engine.

The wedge is not "websites" or "SEO" by themselves. The wedge is finding local businesses that are visibly leaking trust, calls, and booked jobs because their website, Google Business Profile, reviews, social presence, and follow-up system are weak.

## Target Customer

Start with high-value local service businesses where one new customer is worth enough to justify a real marketing upgrade:

- HVAC
- Roofing
- Dentists
- Med spas
- Injury/legal
- Remodelers
- Plumbers and electricians

Best-fit owners have:

- Existing revenue
- Weak digital presence
- High customer value
- Poor local SEO or review execution
- Owner-operated decision making
- Enough reviews or history to prove the business is real

## Product Concept

Prospecting Hub should become the internal command center that:

1. Scrapes local SMBs by niche and city.
2. Scores each business for digital presence opportunity.
3. Identifies the main revenue leak.
4. Recommends the package to sell.
5. Generates personalized outreach and audit talking points.
6. Pushes qualified opportunities into a CRM or HighLevel.
7. Tracks outreach, replies, audits, proposals, and closed revenue.

## Service Ghost Presence Score

The first product step is the Service Ghost Presence Score.

High score means:

- The business appears established enough to buy.
- The online presence has clear gaps.
- The gap can be turned into a concrete sales angle.

Current score inputs:

- Rating
- Review count
- Has website
- Mobile PageSpeed
- SSL validity
- Years on Google Maps

Future score inputs:

- Google Business Profile completeness
- Review recency and owner responses
- Local pack ranking
- Citation consistency
- Website conversion paths
- Social profile consistency
- Brand trust signals
- Competitor gap in the same city
- Missed-call or booking availability

## Packages

### Presence Fix

Entry offer for businesses that need trust cleanup.

Includes:

- Google Business Profile optimization
- Social profile refresh
- Basic brand cleanup
- Review request flow
- Tracking basics

### Lead-Gen Website

Primary setup-fee offer.

Includes:

- Branded website rebuild
- Conversion copy
- Service pages
- Forms or booking calendar
- Analytics
- Schema
- Speed optimization
- Google profile integration

### Local Domination

Primary recurring package.

Includes:

- Website improvements
- Google Business Profile posting
- Local SEO pages
- Citations
- Review engine
- Ranking/reporting
- Monthly content improvements

### Growth Engine

Premium managed service.

Includes:

- Everything above
- Email/SMS nurture
- Referral campaigns
- Seasonal campaigns
- Reactivation campaigns
- CRO experiments
- Paid ads readiness

## Suggested Pricing

- Presence Fix: $750-$1,500 setup
- Lead-Gen Website: $2,500-$7,500 setup
- Local Domination: $1,500-$3,500/month
- Growth Engine: $3,500-$7,500/month

Do not compete on cheap retainers. Price around booked calls, trust, and revenue opportunity.

## Recommended Stack

Keep the stack small for fast profit.

Core v1:

- Prospecting Hub
- Supabase
- Apify Google Maps scraping
- Google PageSpeed Insights
- Anthropic for diagnosis/outreach generation
- HighLevel for CRM, pipeline, bookings, automations, and client delivery

Later:

- Wappalyzer for website technology detection
- DataForSEO for local ranking and map intelligence
- Deliveryman.ai or Smartlead for outbound sending infrastructure
- Firecrawl or Browserbase for deeper website research

## Sales Motion

Use the diagnosis as the hook.

Owner-friendly framing:

> Your business may be losing customers before they ever call. I found a few places where your online presence is making you look less trustworthy than nearby competitors. Want me to send over the quick audit?

Campaign flow:

1. Pick one niche and one city.
2. Scrape 50-100 businesses.
3. Sort by opportunity score.
4. Manually review the top 25.
5. Generate diagnosis and outreach.
6. Send personalized emails or SMS.
7. Offer a quick Presence Audit.
8. Close into Lead-Gen Website or Local Domination.

North-star metric:

> MRR added per 100 qualified prospects.

## Fulfillment SOPs Needed

Profit depends on repeatable delivery, not custom agency work for every client.

Create SOPs for:

- Client onboarding
- Asset collection
- Website rebuild
- Google Business Profile optimization
- Social profile refresh
- Review request setup
- Local SEO page creation
- Citation cleanup
- Reporting
- Monthly growth tasks
- Revisions and approval limits

## What Was Built First

Initial code work added the first Presence Score layer.

New files:

- `lib/presence/score.ts`
- `lib/presence/prospect.ts`

Updated files:

- `lib/qualification/score.ts`
- `components/prospects/ProspectsTable.tsx`
- `components/prospects/ProspectDetail.tsx`
- `app/(dashboard)/dashboard/prospects/actions.ts`
- `lib/ai/prompts.ts`

Behavior added:

- Calculates a Service Ghost opportunity score.
- Recommends a package per prospect.
- Identifies the primary revenue leak.
- Shows package and leak context in the prospects table.
- Shows a Sales Angle section on the prospect detail page.
- Sends package and revenue leak context into the AI prompt.

## Current Implementation Notes

The Presence Score reuses the existing `qualificationScore` and `qualificationTier` fields for now. No database migration was required for the first pass.

This is intentional. The first version should prove whether the sales workflow improves prospect prioritization before adding new schema.

Recommended next database fields once the workflow is validated:

- `presence_score`
- `recommended_package`
- `primary_revenue_leak`
- `presence_signals`
- `last_scored_at`

## Verification Issue

Verification was blocked by a local dependency/install issue.

Observed:

- `node_modules/.bin/tsc` existed.
- `node_modules/typescript` was missing.
- `npm run typecheck` failed because `tsc` could not be found.
- `npm exec tsc` attempted to reach the npm registry.
- A later interrupted install generated `.npm-cache` files inside the repo and may need cleanup.

Recommended cleanup:

1. Remove the repo-local `.npm-cache` folder if it exists.
2. Restore unintended `package.json` or `package-lock.json` changes if the interrupted install modified them.
3. Run `npm install` or `npm ci` cleanly.
4. Run:

```bash
npm run typecheck
npm run lint
```

## Immediate Next Step

Finish the Presence Score workflow:

1. Clean and restore the dependency environment.
2. Verify TypeScript and lint.
3. Run one real scrape for one niche and city.
4. Review the top 25 prospects by opportunity score.
5. Generate AI copy for 5 prospects.
6. Manually judge whether the package recommendation and revenue leak are useful.
7. Tune the scoring weights before adding new tools.

## Do Not Build Yet

Avoid these until the first sales loop works:

- Client-facing SaaS portal
- Complex dashboards
- Multi-tenant billing
- Advanced CRM replacement
- Fully automated outreach without human review
- Broad B2B startup lane

The fastest path to profit is a sharp internal sales machine plus repeatable fulfillment packages.
