# Roof Replacement Estimate Calculator

> Derived from Ideabrowser (`roof-replacement-estimate-calculator`, listed on ideabrowser.com/updates ~2026-05-23) + Startup Heist write-up “The Roofing Quote Layer” (2026-07-31) + offer-engineering pass, 2026-08-10.
>
> **Fence:** Experiment / peer LP candidate — **not** on the Job Capture attraction ladder. Do not put Job Capture CTAs on the homeowner calculator. Promote to serviceghost.ai GTM only after profitable returns ([`docs/PROMOTE-FROM-DEV.md`](../../docs/PROMOTE-FROM-DEV.md)).

## Market diagnostic

- **Buyer (B2B):** Residential roofing contractor owner / PE roofing platform ops lead. Not a homeowner SaaS.
- **End user (B2C surface):** Homeowner shopping a replacement after storm damage or end-of-life shingles.
- **Problem:** Every local roofer site says “request a free inspection.” Homeowner can’t tell if the job is $8k or $28k, so they bounce or spray three forms and award the job to whoever calls first.
- **Awareness:** Problem-aware contractors (they know forms under-convert). Solution-aware on “instant estimator” because Roofr / Roofle / ResponsiBid already sell it — we win on **neutrality + multi-brand rollout**, not on inventing satellite measuring.
- **Sophistication:** Stage 4–5. “Instant roof quote” as a phrase is worthless positioning. Mechanism = lightest conversion layer that keeps their site, CRM, brands, and pricing.
- **Mass desire:** Booked inspections and won five-figure jobs from traffic they already pay for — especially storm surges.

## The play

**White-label instant quote widget** that bolts onto the websites and CRMs roofers already run.

1. Homeowner enters address + a few project details  
2. Gets a confidence-graded ballpark range (not a fake exact bid)  
3. Books an inspection slot  
4. Lead + property context lands in **their** CRM (GHL / JobNimbus / AccuLynx / webhook)

**Independent pitch:** Convert more of the traffic you already buy.  
**PE / multi-brand pitch:** One conversion layer across acquired local brands without forcing a shared website or OS.

## Money model (from source write-up)

| Tier | Price | Role |
|------|-------|------|
| Independent | ~$149/mo | Single-brand widget + lead webhook |
| Growth | mid tier (TBD) | Multi-location + reporting |
| Portfolio | ~$2,500+/mo | PE platforms, many brands, central conversion reporting |

Target sketch in source: 100 independents @ $149 + 10 portfolios @ $2,500 ≈ **$39K MRR**. One incremental roof job covers a contractor’s annual bill.

## Competitive lane

| Incumbent | Pattern | Our counter |
|-----------|---------|-------------|
| Roofr Instant Estimator | Estimator bolted to full CRM / measurements / payments (~$149/mo add-on) | Stay headless — no CRM grab |
| ResponsiBid | Quote → schedule → invoice platform (~$179–229/mo) | Same — conversion layer only |
| Roofle Roof Quote PRO | White-label widget with JobNimbus / AccuLynx natives | Match embed lightness; stay CRM-agnostic (webhook-first, GHL-native for SG clients) |
| RoofD / GeoQuote / Osprey | Newer widget entrants | Compete on speed-to-value + multi-brand ops, not feature sprawl |

**Open lane:** Incumbents expand into platforms. We run the opposite direction — best front door regardless of what sits behind it.

## Why this fits Service Ghost (carefully)

- ICP overlap: roofing is P0 Job Capture vertical (Tampa & SF).
- Client runtime lock: GoHighLevel — widget → GHL is a natural install path for Launch / Agent clients.
- **Do not** replace Job Leak Scorecard as the cold wedge. Scorecard diagnoses **owner** site/phone leaks; this product is a **homeowner conversion surface** sold to the owner.
- Best paths: (1) peer LP on `serviceghost-dev`, (2) paid add-on after Job Capture for roofers, (3) standalone micro-SaaS if unit economics beat attach rate.

## Product v0 (this repo)

Demo path: `/tools/roof-estimate`

Six-step homeowner flow (demo contractor “Gulf Coast Roof Co” — Tampa defaults):

1. Address  
2. Roof size band (or stories + footprint proxy)  
3. Material package (asphalt / architectural / metal)  
4. Pitch / complexity  
5. Instant low–high range + confidence grade  
6. Contact + “book inspection” (lead capture)

v0 uses **contractor pricing rules + size bands**, not live satellite geometry. Satellite / building-footprint can come later; the conversion UX and lead capture are the wedge.

## GTM sketch (hail country)

- Start with storm-state independents (TX / OK / CO / Midwest) + Tampa ICP we already dial.
- Outreach angle: “Your site asks for an inspection. Theirs shows a number. Here’s a 2-minute demo on your URL.”
- Proof metric: inspection bookings and closed jobs attributed to the widget — not form fills alone.

## Open items

- [ ] Confirm satellite / footprint data vendor (cost + ToS) before promising address-true measurements  
- [ ] GHL + generic webhook lead payloads  
- [ ] Confidence-grade copy that protects trust (range, not fake precision)  
- [ ] Decide brand name for the widget (working: **Roof Quote Layer** / route slug `roof-estimate`)  
- [ ] Peer LP on serviceghost-dev vs attach to Job Capture for roofers only  
- [ ] Portfolio tier packaging for multi-brand PE groups  

## Sources

- https://www.ideabrowser.com/idea/roof-replacement-estimate-calculator (blocked behind Vercel checkpoint from this environment; confirmed listed on `/updates`)  
- https://www.startupheist.com/the-roofing-quote-layer-39k-mrr-bolted-onto-someone-elses-website/ (public long-form of the same play; paywall cuts mid “six-step flow”)
