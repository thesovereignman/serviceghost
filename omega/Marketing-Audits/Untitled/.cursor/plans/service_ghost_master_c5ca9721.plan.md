---
name: Service Ghost Master
overview: "Agency-first master index. Track A (DFY GTM) runs now; Track B (Twin) builds in parallel when capacity allows. Open company/ops gaps listed explicitly—tech alone does not make the plan work."
todos:
  - id: agency-lock-commercials
    content: "A0: Lock price, payment terms, guarantee, MSA/SOW, default channel SKU"
    status: pending
  - id: agency-collect-money
    content: "A0: Stripe (or invoice) path so Service Ghost collects retainers—distinct from Finix"
    status: pending
  - id: agency-proof-pack
    content: "A0: Golden demo workspace + loom + methodology one-pager + proxy case"
    status: pending
  - id: agency-outbound
    content: "A0: 200 home-services accounts + 3-touch sequence + CRM stages live"
    status: pending
  - id: agency-diagnostic-emails
    content: "A0: Diagnostic capture + Day0–2 emails (manual OK) + waitlist when full"
    status: pending
  - id: agency-friday-runbook
    content: "A0: Friday delivery checklist, access vault SOP, agent QA gates, kill rules"
    status: pending
  - id: agency-thin-workspace
    content: "A1: Thin {client}.serviceghost.app proof (agent publish + Buzz-style activity)—no Twin dependency"
    status: pending
  - id: agency-ai-site
    content: "A1: Sharpen serviceghost.ai offer + diagnostic CTA + proof; Twin footer only"
    status: pending
  - id: twin-scaffold
    content: "B0: Twin track when agency scoreboard green—Neon/Clerk/GHA/Sentry/PostHog + .app DNS"
    status: pending
  - id: twin-igfb-overnight
    content: "B1: Expo Twin IG/FB + Outstand + Inngest overnight + kill switch + Meta verification"
    status: pending
  - id: twin-testflight
    content: "B1: EAS TestFlight + ToS/Privacy + App Store labels"
    status: pending
  - id: twin-teller
    content: "B2: Teller-only attribution (after Twin overnight works)"
    status: pending
  - id: twin-finix
    content: "B3: Finix Get Paid 3a links/QR; PAX later; Tap to Pay only if Finix certifies"
    status: pending
  - id: write-twin-plan
    content: "Hygiene: write standalone ghost_twin_mobile plan file (Twin track currently only in master)"
    status: pending
isProject: false
---

# Service Ghost — master plan (agency-first)

**Source of truth for priority.** Detail for agency ops: [service_ghost_agency_gtm_1b4909b1.plan.md](service_ghost_agency_gtm_1b4909b1.plan.md). Split boundary: [agency_vs_twin_split_f6fe7017.plan.md](agency_vs_twin_split_f6fe7017.plan.md). Older stack/payment docs remain archives.

---

## 0. Critical path (locked Jul 22 2026)

**Agency GTM first. Twin second.** Do not block closes, demos, or Friday delivery on Expo / Outstand / Teller / Finix.

```mermaid
flowchart LR
  A0[A0 Commercials plus proof] --> A1[A1 Thin workspace plus GTM]
  A1 --> Seats[Fill seats deliver Fridays]
  Seats --> B0[B0 Twin scaffold]
  B0 --> B1[B1 IG FB overnight]
  B1 --> B2[B2 Teller]
  B2 --> B3[B3 Finix Get Paid]
```

| Track | Goal | Capacity |
|--|--|--|
| **A — Agency** | Sell + deliver Friday Compound; fill ≤12/quarter | **~70%** founder time |
| **B — Twin** | Grandma mobile; overnight social; later bank/pay | **~20%** until A scoreboard green |
| Ops/admin | MSA, CRM, scoreboard | **~10%** |

**Minimum for “the plan works” (business):**
1. Locked SKU + price + MSA  
2. Collect money (Stripe/invoice for *your* retainers)  
3. Deliver one Friday without heroics  
4. Proof pack for demos  
5. Outbound/diagnostic filling pipeline  
6. Twin only after 1–5 aren’t starving  

---

## 1. North star (locked)

Attract Polsia/Buzz-era hunger (leverage without hiring; agents visible) with a DFY SMB marketing wedge — not a company OS, not a $99 Slack SEO bot, not white-label GHL.

**Two products, one Brain (later bridge):**

| | Product A — Ghost Workspaces | Product B — Ghost Twin |
|--|--|--|
| Surface | `serviceghost.app` + `{client}.serviceghost.app` | Expo iPhone app |
| Who | DFY / cohort / higher-touch | Grandma-simple SMB self-serve |
| Does | Research, briefs, live proof, Friday compounds, agent activity | Twin → niche offers → calendar → overnight social → later bank + Get Paid |
| When | **Now** | Parallel / after A healthy |

**Shared Brain:** identity, niche, voice, offers, calendars, attribution — bridge when Twin ships; **not required** to fill the next cohort.

**Domains:** `.ai` sell · `.app` hub/run · `.dev` legacy only · `.co` mail/ops

**Non-goals:** Polsia clone, Gamma editor, Buzz/Slack as client UI, Boring $99 bot, GHL as SoR, WIP on `.ai`, selling Twin as a close dependency

---

## 2. Open gaps (why tech alone fails)

### P0 — company / money (Track A)

| Gap | Status | Owner |
|--|--|--|
| Price + payment + guarantee locked | Provisional in agency plan — **founder must confirm** | Founder |
| MSA/SOW + ad-spend on client card | Spec’d, not written | Founder |
| **Stripe/invoice for Ghost retainers** (≠ Finix) | Missing from stack | Founder |
| Capacity math validated in real hours | Guess: 6–8 hrs/client | Founder after client 1–2 |
| Friday runbook + agent QA gates | Checklist drafted; not operational | Founder |
| Credential vault SOP (Meta/Google/analytics) | Missing | Founder |
| CRM live (Attio default) + Monday scoreboard | Paper only | Founder |

### P0 — GTM / sales (Track A)

| Gap | Status |
|--|--|
| 200-account Hot/Warm list + 3-touch sequence | Named, not built |
| Diagnostic in production (manual OK) + Day0–2 emails | Spec’d |
| Golden demo workspace + loom + one-pager | Not shipped |
| Objection scripts from real VOC | Founder voice only |
| Waitlist when 12 seats full | Missing system |
| Service Ghost’s own outbound/content calendar | Under-spec’d |

### P0 — product thin path (Track A, no Twin)

| Gap | Status |
|--|--|
| Thin `{client}.serviceghost.app` without full Twin monorepo | Must ship for demos |
| Buzz-style activity cards (verb → object → outcome) as UI contract | Pattern stolen; schema not coded |
| Agent publish API + idempotency + rate limits | Designed, not built |
| DFY outcome KPI (booked jobs) — simple, not Teller | Undefined |

### P1 — Twin / tech (Track B — do not starve A)

| Gap | Status |
|--|--|
| Standalone `ghost_twin_mobile` plan file | Missing (hygiene) |
| Meta Business Verification started | Day-1 for IG/FB — not started |
| Outstand + BYOK Meta apps provisioned | Not started |
| Neon/Clerk/Inngest/Sentry/PostHog scaffold | Designed |
| Overnight kill-switch drill / Outstand outage runbook | Missing |
| Teller / Finix | Phase B2/B3 — correctly deferred |

### P1 — org / resilience

| Gap | Status |
|--|--|
| Time split enforced on calendar | Not real yet |
| Contractor trigger when hours > budget | No named backup |
| Founder-sick / Meta-ban failure modes | Unwritten |
| Insurance / entity basics for agency | Outside product plan |

---

## 3. Track A — Agency (execute now)

Full CEO operating plan: [service_ghost_agency_gtm_1b4909b1.plan.md](service_ghost_agency_gtm_1b4909b1.plan.md)

**A0 (days 1–14):** lock commercials · Stripe collect · proof pack · CRM · outbound 200 · diagnostic emails · Friday runbook + vault SOP  

**A1 (days 15–45):** thin workspace on `.app` · sharpen `.ai` · run outbound hard · close first seats · Friday ritual without heroics · instrument funnel (sheet → PostHog)  

**A2 (days 46–90):** fill toward 12 or waitlist · case studies + referrals · contractor if hours blow · **only then** raise Twin %  

**Workspace (thin, agency):** private proof + agent-first activity feed (Buzz pattern) + diagnostic → 48h demo → cohort. Manual publish OK until API exists.

**Agency collects via Stripe (or invoice).** Finix is Twin Phase B3 for *their* customers — never confuse the two.

---

## 4. Track B — Twin (parallel only if A green)

### B0 — Scaffold
Monorepo Next.js + Expo · GHA · Neon+Drizzle · Clerk · Sentry · PostHog · Cloudflare DNS `serviceghost.app` · Termly ToS · **Meta Business Verification**

### B1 — ASAP Twin MVP
IG/FB only · Outstand BYOK · calendar + Approve All · Inngest overnight · R2 · kill switch · Resend · Turnstile · Upstash · Better Stack  

**Defer:** LI/TikTok/X/Pinterest · Teller · Finix · MT · pgvector · inbox · Tap to Pay  

**Twin DoD:**
1. Owner &lt;10 min → IG/FB → Approve All → ≥1 real overnight post  
2. Kill switch stops all overnight in one flag  
3. PostHog: install → connect → Approve All → first post  

### B2 — Teller only (`BankDataProvider`) — content ↔ deposits  

### B3 — Finix Get Paid
3a Payment Links + QR + Apple Pay on link · 3b PAX D135 · 3c Tap to Pay only if Finix is Apple PSP · no Stripe Connect for NFC  

### Locked Twin stack

| Layer | Choice |
|--|--|
| Web hub | Next.js / Vercel (`serviceghost.app` + wildcard) |
| Mobile | Expo + EAS |
| Auth | Clerk |
| DB / ORM | Neon + Drizzle + PITR |
| Jobs | Inngest |
| Social | Outstand (IG/FB in B1) |
| Bank / collect | Teller (B2) / Finix (B3) |
| Ghost retainers (Agency) | **Stripe** (Track A) |
| Email / AI / media | Resend · Vercel AI SDK · R2 |
| Ops | Sentry · PostHog · Upstash · Better Stack · GHA |

**Ops sketch:** tenancy `org_id` · BFF Clerk JWT · agent API keys · Outstand webhooks verified · overnight 7-day window + kill switch · secrets never on device  

---

## 5. Strategy snapshot


| Model | Steal | Don’t become |
|--|--|--|
| Polsia | Live per-client container | Company OS |
| Gamma | Living links, view analytics | Deck editor |
| Buzz | Verb–object–outcome agent activity; earn delegation | Client Slack / Nostr forge |
| Boring Marketing | Free diagnostic, does-the-work, ship link, weekly ritual | $99 SEO PLG bot |

**ICP:** Home-services owner-operator burned by agencies; wants bookings.  
**Anti-ICP:** Polsia solo founders; DIY $99 tool shoppers; deck-only.  
**Capacity:** 12 new / quarter; max ~8 concurrent until contractor pod.  
**Positioning:** *Marketing that ships every Friday. Not pitched every quarter.*

---

## 6. Sibling plans


| Plan | Path | Role |
|--|--|--|
| Agency GTM (CEO) | [service_ghost_agency_gtm_1b4909b1.plan.md](service_ghost_agency_gtm_1b4909b1.plan.md) | Track A detail + Buzz appendix |
| Split index | [agency_vs_twin_split_f6fe7017.plan.md](agency_vs_twin_split_f6fe7017.plan.md) | Hard boundary A vs B |
| Twin standalone | *todo: write* | Track B deep dive |
| Payment rails / MVP gaps / client hub | `.cursor/plans/*` archives | Historical detail |

---

## 7. Next action

1. **Confirm founder locks** on agency commercials (price / guarantee / concurrent / CRM / SKU channels) — see agency plan §Founder locks  
2. Execute **Track A0** only until proof pack + collect-money + outbound exist  
3. Stand **thin workspace** for demos (A1) without Twin  
4. Start Twin scaffold only when Monday scoreboard shows pipeline + delivery healthy  

Do not execute Track B as the default “MVP” anymore.
