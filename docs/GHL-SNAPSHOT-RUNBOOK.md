# GHL master snapshot — founder runbook

**Goal:** One cloneable snapshot so Job Capture installs take ≤72 business hours.  
**You click in GHL.** Agents cannot build the snapshot for you.  
**Name:** `SG Money Trade — Lead Capture v1`  
**Companion:** [`omega/05_Plans/GHL-INSTALL-CHECKLIST.md`](../omega/05_Plans/GHL-INSTALL-CHECKLIST.md) · sales click-path [`omega/01_Leads/sdr-pack/FOUNDER-GHL-CHECKLIST.md`](../omega/01_Leads/sdr-pack/FOUNDER-GHL-CHECKLIST.md)

**Out of scope for v1:** multi-location portals, custom apps, full rebrands, Ghost Growth.

---

## Done when

From Agency view you can: **Create sub-account → apply this snapshot → fill brand fields → domain → pass the smoke tests below** without rebuilding pages/workflows.

---

## Block 0 — Agency / sales location (30–45 min)

Do once if not already done (`FOUNDER-GHL-CHECKLIST` §1–2).

- [ ] Agency plan supports **snapshots + sub-accounts**
- [ ] Location: **Service Ghost Sales** (your CRM, not the client snapshot)
- [ ] Sales pipeline stages (exact order):

```
New Lead → Attempted → Connected → Launch Call Booked → Showed
→ Won A / Won B / Won C → Deposit Paid → Installing → Live → Retained → Lost / Nurture
```

- [ ] Tags: `website_first` · `job_capture` · `ai_agent_first` · `money_trade` · `scorecard_sent` · `assessment_paid`
- [ ] Launch Call calendar = Cal.com already live: https://cal.com/coolestcompanyever/service-ghost  
  (Paste into GHL calendar or keep Cal as source of truth — one public link only.)
- [ ] Products match lock: Website Launch **$1,997** · Ghost Agent **$997** + **$497**/mo · Job Capture **$4,997** · Assessment **$999** / free Scorecard
- [ ] Deposit path: Stripe Payment Links already live — see [`STRIPE.md`](STRIPE.md)

---

## Block 1 — Blank client lab (build the snapshot here)

1. Create sub-account: **`_SNAPSHOT LAB — Money Trade`** (underscore so it sorts first).
2. Placeholder brand (replace on every install):

| Field | Placeholder |
|-------|-------------|
| Business | Bay Ridge Plumbing |
| Phone | `(813) 555-0142` |
| Trade | Plumbing |
| Cities | Tampa, FL |
| Hours | Mon–Fri 7–6 · Sat 8–2 |
| GBP | `https://maps.google.com/?q=placeholder` |

3. Do **not** use real client data in the lab account.

---

## Block 2 — Site pages (mobile-first)

Build in GHL Sites / Funnels. Sharp, fast, click-to-call. No agency fluff.

### Homepage (required)

- [ ] Sticky header: logo · **Call** (`tel:`) · **Get estimate**
- [ ] Hero: trade + city + one line (“Same-day estimates · Licensed”)
- [ ] Sticky click-to-call bar on mobile
- [ ] Services (3–6 cards)
- [ ] Service area list
- [ ] Reviews block (3 placeholders)
- [ ] GBP / “Find us on Google” link
- [ ] Footer NAP + license blank

### Quote / contact page

- [ ] Form fields: Name · Phone · Email · Address (opt) · What do you need? · Preferred time
- [ ] Submit → create/update **Contact** + opportunity in pipeline stage **New Lead**
- [ ] Notification: SMS and/or email to owner (lab: your number)
- [ ] Redirect → Thank-you page

### Thank-you / next steps

- [ ] “We got it — someone will call/text shortly”
- [ ] Optional: book estimate calendar embed
- [ ] Soft: “Prefer to talk now?” click-to-call

### Optional page

- [ ] Services detail OR emergency / after-hours note (one page max)

**Brand swap checklist (per install):** logo, colors, phone, cities, services copy, GBP, domain — nothing else.

---

## Block 3 — CRM + calendar (client location)

- [ ] Pipeline: `New Lead → Contacted → Booked → Won → Lost` (client-side; keep simple)
- [ ] Calendar: **Estimate / callback** (30 min) — timezone set
- [ ] Form → opportunity + contact ownership clear
- [ ] Custom fields (optional): `trade`, `service_city`, `source` (webform / missed_call / agent)

---

## Block 4 — Workflows (must ship in v1)

### 4a Missed Call Text-Back — ON

Trigger: inbound missed / no-answer.  
SMS within ~60s:

> Hey — sorry we missed you at {{business_name}}. Text what you need (leak, install, estimate) and a good time to call. Or tap: {{contact.us_phone}}

- [ ] Opt-out line present  
- [ ] Creates/updates contact + tags `missed_call`

### 4b Form notification

- [ ] Owner SMS/email on every quote form submit  
- [ ] Includes name, phone, message, link to contact in GHL

### 4c Appointment reminders

- [ ] 24h + 2h SMS/email before estimate calendar event  
- [ ] Include address / “reply C to cancel”

### 4d Review request (post-job)

- [ ] Trigger on tag `job_complete` (manual for v1)  
- [ ] SMS with GBP review link placeholder

### 4e Estimate follow-up (Job Capture / Agent SKUs)

- [ ] Tag `estimate_sent` → day 1 / 3 / 7 SMS cadence (stop on Booked / Won / opt-out)

---

## Block 5 — Conversation AI + voice (v1 posture)

Canon: **Ghost on the phones** — voice stack is **not** locked to GHL Voice AI. For snapshot v1:

**Must:**

- [ ] Conversation AI / chatbot: FAQ (hours, services, cities), capture name+phone, handoff to human, book estimate calendar when possible
- [ ] Missed Call Text-Back (Block 4a) — this is the non-negotiable phone recovery wedge

**Should (if GHL Voice is ready today):**

- [ ] Voice AI: answer → qualify trade/city → book estimate calendar → after-hours message  
- [ ] Knowledge: no invented pricing (“we quote on-site”), emergency escalation rules

**If Voice AI not ready:** ship snapshot without it; add best-fit voice in Agent week (`GHL-INSTALL-CHECKLIST` §D). Do **not** block snapshot on Voice.

---

## Block 6 — Snapshot it

1. Agency → Snapshots → **Create from** `_SNAPSHOT LAB — Money Trade`
2. Name: **`SG Money Trade — Lead Capture v1`**
3. Include: sites/funnels · forms · pipelines · calendars · workflows · conversation AI (and Voice if present)
4. Exclude: lab phone numbers that must stay yours only if they’re hard-coded — prefer merge fields / business profile fields
5. Write version note: date + “no Voice” or “Voice included”

- [ ] Snapshot appears in library  
- [ ] Test clone into a second throwaway sub-account **once**

---

## Smoke tests (lab + first clone)

| # | Test | Pass |
|---|------|------|
| 1 | Mobile: sticky call dials placeholder | |
| 2 | Quote form → contact + New Lead + owner notify | |
| 3 | Thank-you loads | |
| 4 | Missed-call simulation → text-back SMS | |
| 5 | Book estimate on calendar → reminder fires (or queued) | |
| 6 | Clone snapshot → swap phone → form still notifies new owner | |

---

## Per-client install clock (after deposit)

Use `GHL-INSTALL-CHECKLIST` §C. Clock starts when: deposit paid + intake form + domain/access in hand.

---

## Timebox

| Block | Target |
|-------|--------|
| 0 Sales location | 45 min (skip if done) |
| 1–2 Lab + pages | 2–3 h |
| 3–4 CRM + workflows | 1–2 h |
| 5 Conversation AI | 45–90 min |
| 6 Snapshot + clone test | 30 min |

**Same-day finish is the goal.** Do not polish copy past “clone works.”
