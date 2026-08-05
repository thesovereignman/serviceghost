# Owner.com — Site structure & messaging frameworks

**Date:** 2026-08-04  
**Source:** Live site crawl (Webflow redesign published ~Jul 31, 2026) + sitemap (~162 URLs) + key pages  
**Purpose:** Extract learnings for **Service Ghost** marketing site (P2) — not to copy restaurant GTM wholesale  
**Status:** Research **adopted** into `docs/plans/sg-marketing-site-plan.md` (2026-08-04)  

---

## 1. What Owner is (for orientation)

AI growth / first-party sales system for **independent restaurants**: SEO website, commission-light online ordering, branded app + loyalty, automated email/SMS, delivery, catering; expanding into **AI phone ordering** (waitlist) and POS.

**Not a Service Ghost peer** (restaurants ≠ money trades; ordering SaaS ≠ DFY GHL install). Extremely useful as a **B2B local-operator marketing site** reference.

---

## 2. Information architecture

### Nav pillars (outcome buckets, not feature dump)

| Pillar | Job | Example URLs |
|--------|-----|----------------|
| **Grow online discovery** | Get found | `/restaurant-website-ai`, `/restaurant-seo`, `/online-menu`, `/reviews-engine`, `/listings-management` |
| **Grow online sales** | Convert | `/online-ordering`, `/smart-upsells`, `/delivery`, `/catering`, `/ai-phone-ordering` |
| **Grow repeat orders** | Retain | `/branded-apps`, `/automatic-marketing`, `/email-sms-marketing`, `/push-notifications`, `/loyalty-rewards` |
| **Run your restaurant** | Operate | `/mobile`, `/reporting-analytics`, `/kitchen-tablet`, `/pos-integrations` |
| **Resources** | Educate / SEO | `/case-studies`, `/blog`, `/downloads/*`, `/resources/*` |
| **Company** | Trust | `/our-story`, `/leadership`, `/careers`, `/press`, `/reviews`, partner programs |

**Meta-lesson:** IA is organized by **operator outcomes** (discovery → sales → repeats → ops), not by internal product names.

### Core conversion paths

```
Homepage
  ├─ Interactive grader CTA → "Get my AI report" (restaurant name dropdown)
  ├─ Social proof strip (named owners + $ metrics)
  ├─ Outcome pillars (traffic / sales / repeats / app)
  ├─ Review wall (G2/Capterra + quotes)
  ├─ Product promise ("same tech as big brands")
  ├─ Video case studies (metric pairs)
  ├─ 3 beliefs (opinionated positioning)
  ├─ Free guides / YouTube
  └─ Footer CTA: demo + "See how it works"

Secondary:
  /how-owner-works  → 4-step story → demo
  /pricing          → two plans → demo
  /demo             → form ("No contracts… Nothing to lose")
  /case-studies/*   → deep proof
  Feature pages     → same CTA pattern
```

### Content machine (scale)

- **~20 case studies** with dedicated URLs  
- **Large SEO blog** (POS comparisons, SEO, marketing checklists)  
- **Downloads / resources** (checklists, “SEO bible,” templates)  
- **Affiliate + referral partner** tracks  
- **Restaurant Grader** as productized lead magnet (mirrors their “AI report”)

Sitemap ~162 URLs; many blog/resource pages for search capture.

---

## 3. Homepage narrative arc

| Beat | What they do |
|------|----------------|
| 1. Proof chip | `4.8 across 1,000+ reviews` above the fold |
| 2. Outcome H1 | “The AI platform restaurants use to **grow online discovery**.” |
| 3. Interactive wedge | Name search → **Get my AI report** (grader UI showing “36/100… losing $450/mo”) |
| 4. Proof carousel | “Grow sales like these owners” — face + **single hard metric** + name/role |
| 5. Benefit matrix | More traffic / sales / repeats / app downloads — short verbs |
| 6. Authority | Rated #1 Capterra / G2 Leader + quote wall |
| 7. Aspiration | “Give your restaurant the **same tech as the big brands**” |
| 8. Trusted by owners | Long video case cards with **two metrics each** |
| 9. Beliefs | Three CEO-signed opinions (tradeoff + AI + profits) |
| 10. Education CTA | Free guides / YouTube |
| 11. Close | “Easiest way to grow… online” → demo |

Hero is not a feature list — it’s **grader + outcome + proof**.

---

## 4. Messaging frameworks (steal the structure)

### A. Opinionated positioning (“3 beliefs”)

1. **Performance beats endless customization** — “Everyone else promises you everything. We won’t.” Explicit tradeoff: less control → proven system.  
2. **All businesses should benefit from AI** — corps have teams; small operators don’t; Owner is the equalizer.  
3. **Grow profits above all else** — anti-vendor that wins even if you don’t.

**SG translate:** Snapshot/recipes over custom agency theater; Ghost equalizes phone ops; booked jobs / time on tools above seat fees.

### B. David vs Goliath mission story (`/our-story`)

- Owners are heroes who risk everything  
- Independents shrinking vs chains  
- Tech revolution is crushing mom-and-pops  
- Owner = “proven system” so they can win anyway  
- Origin: founder helped mom’s business; co-founder from chain tech  

**SG translate:** Money-trade owners on the tools vs agencies/SEO SaaS/chat toys; origin can stay human without restaurant copy.

### C. Four-step “how it works”

1. Show up (discovery)  
2. Convert (ordering)  
3. Repeat (app + rewards)  
4. Autopilot marketing  

Numbered, each with one line + deep link. Always ends in demo.

**SG translate:** Scorecard/Assessment → Live site 72h → Ghost on phones → Day-7/30 retain (+ optional Growth Line 2 later).

### D. Metric-pair proof

Every case study card: owner face + quote + **two numbers** (e.g. +54% sales · 11,000 app installs). Homepage repeats this pattern at scale.

**SG rule:** No invented metrics. Structure the layout now; fill only with true installs later.

### E. Dual CTA language

Primary: **Get a free demo**  
Secondary: **See how it works**  
Demo page risk-reversal: “No contracts. No long-term commitment. Nothing to lose.”

**SG dual CTA:** Book Launch Call / Get Job Leak Scorecard (or Assessment for warm).

### F. Outcome vocabulary (not SaaS jargon)

Owner leans on: more traffic, more sales, more repeats, keep profits, same as big brands, army of experts, autopilot.  
Avoids sounding like “marketing automation platform” in the H1.

**SG YES words stay:** missed calls, booked jobs, live in 72 hours, after-hours, Ghost on the phones.

### G. Interactive lead magnet as hero

Restaurant picker → AI report / grader with dollarized leak (“losing $450 monthly”).

**SG parallel:** Job Leak Scorecard / Assessment as hero interaction — grade site/phone path, show leak in owner language (jobs, not “SEO score”).

### H. Pricing simplicity + qualification

- Flex $249/mo + 5% vs Flat $499/mo  
- “Best for $5k+/mo online sales” qualifies upmarket  
- Month-to-month, no lock-in as trust builder  
- All features on all plans (reduces SKU confusion on marketing site)

**SG note:** Keep cash SKUs clear on site (A/C/B/Concierge); don’t bury Grand Slam. Risk-reversal = 72h work-free-until-live + Assessment refund — not “month-to-month SaaS.”

---

## 5. Page-type patterns

| Page type | Pattern |
|-----------|---------|
| Feature | Outcome H1 → benefit bullets → social proof → demo CTA → FAQ |
| How it works | Pain H1 → 4 numbered steps → demo |
| Pricing | Two clear plans → “included on all” → proof → FAQ → demo form |
| Case study index | Grid of faces + one metric → individual stories |
| Story | Mission → enemy (chains/tech) → origin → scale vision → careers |
| Demo | Short form + rating chip + risk reversal |

Footer repeats IA + phone + support email (high-touch signal).

---

## 6. What NOT to copy for Service Ghost

| Owner pattern | Why SG should not clone |
|---------------|-------------------------|
| Restaurant / menu / DoorDash war | Wrong ICP |
| SEO-as-primary hero (“grow online discovery”) | SG fences SEO SaaS; lead with phones + live capture |
| $249–$499 SaaS framing as the offer | SG is DFY install + continuity cash wedge |
| “Customization is bad” absolute | SG already opinionated via snapshots — keep softer: recipes beat custom forever |
| Fake/unearned proof volume | Owner has 10k restaurants; SG must stay honest until true |
| Massive SEO content farm before cash | P2 after P0; dialer stays Core Four #1 |

---

## 7. SG website marketing plan — recommended takeaways

### Site map (proposed, Owner-inspired)

```
/                         Hero: outcome wall line + Scorecard/Assessment CTA + honest proof
/how-it-works             Assess → Optimize → Automate / 72h path (4 steps)
/job-capture              Grand Slam C
/website-launch           Downsell A
/ghost-agent              Continuity B (+ Concierge)
/assessment               Paid gate (warm)
/scorecard                Free attraction
/case-studies             Only real installs (structure ready empty/honest)
/about                    Mission for money-trade owners
/pricing or offer         Clear A/B/C/Concierge — no fake stacks
(/growth)                 Line 2 later — fenced, not in primary nav until live
```

### Messaging frameworks to adopt

1. **Opinionated 3 beliefs** (SG-native draft — not locked copy):  
   - Performance recipes beat endless custom agency builds  
   - Trade owners deserve the same phone/booking ops as big brands — without a marketing hire  
   - Booked jobs and time on tools beat software seat vanity  
2. **Hero = interactive leak + outcome H1** (Scorecard), not feature collage  
3. **Proof as metric pairs** once true (jobs recovered / time-to-live / retained MRR)  
4. **Dual CTA** everywhere: Launch Call + Scorecard  
5. **IA by outcomes:** Get found/convert on site · Catch phones · Keep jobs · (optional Growth)  
6. **Risk reversal** near every money CTA  
7. **Owner-as-hero photography** (trucks, job sites) — not purple SaaS dashboards  
8. **Short “how it works”** page before deep SKU pages  

### Alignment with SG canon

| Owner lesson | SG lock |
|--------------|---------|
| Interactive grader | Job Leak Scorecard / Assessment |
| Opinionated tradeoff | Snapshot + recipes; client-owned GHL |
| Army of experts / autopilot | Install + recipes + accountability (HITL — nothing publishes alone) |
| Big brand parity | “Same booking ops without a front desk hire” |
| Case video wall | Build after first cash; layout can wait |
| SEO blog empire | Defer; P0 dialer + warm/meetup first |

### Brand note

Visuals still follow Omega `02_Brand/Service Ghost Branding/`. Owner’s green/Webflow aesthetic is **not** SG brand — steal **structure and rhetoric**, not palette.

---

## 8. Competitive / category note

Owner’s **AI phone ordering** waitlist (“answers every call you’re missing”) is closer to Ghost Agent than their SEO site. Fence on dials if needed: they serve restaurants’ order-taking; SG serves money trades’ job booking on GHL with a live capture site in 72h.

---

## 9. Sources

- https://www.owner.com/ (home, beliefs, proof wall)  
- https://www.owner.com/how-owner-works  
- https://www.owner.com/pricing  
- https://www.owner.com/our-story  
- https://www.owner.com/demo  
- https://www.owner.com/ai-phone-ordering  
- https://www.owner.com/sitemap.xml (~162 URLs)  
- Secondary analysis: Demand Collective on “opinionated positioning”; public Series C / review coverage (context only)

---

## 10. Adoption

- [x] Turned into P2 plan: `docs/plans/sg-marketing-site-plan.md`  
- [x] SG “3 beliefs” drafted in that plan (founder may tighten copy)  
- [ ] Spec Scorecard hero interaction (fields, grade, CTA) — build-time  
- [ ] Ship site after P0 cash per build plan P2  

Phone-lane fence vs Owner AI ordering noted in §8; add to dialer objections only if prospects bring it up.
