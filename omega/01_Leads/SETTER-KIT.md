# Setter kit — Launch Calls

**Use with:** `REVENUE-NOW.md` + `00_Vision/GRAND-SLAM-OFFER.md` · `SG_TODAY_TOP_300.csv`  
**Goal of every dial:** Book a 15–20 min **Launch Call** (not a full close on first ring).  
**Updated:** 2026-07-24

---

## SKU card (memorize)

| Code | Name | Price | When |
|------|------|-------|------|
| ATTR | Job Leak Audit | Free | Soft ask on every dial |
| A | Website Launch | $1,997 | Bad/no site — only if they refuse agent path |
| B | Ghost Agent | $997 + $497/mo | Site OK, missing calls / after-hours |
| C | **Job Capture Launch** | **$4,997** | Both pains / weak site — **default** |

Bridge: always pitch **C** first on website_first leads. A is the Feature Downsell. B alone only if site already converts.

---

## 90-second dial script

**1. Open** (use CSV `call_opener` if present, else:)

> “Hi {first_name}, this is {rep} with Service Ghost — quick one: I looked at {company}’s site / Google presence. Who handles what happens when a customer calls and you’re on a job?”

**2. One proof** (from `audit_reasons` / `pain_hook`):

> “Specifically I saw {audit_reasons}. That’s usually where mobile calls and after-hours jobs leak.”

**3. Soft ask:**

> “I can send a free one-page Job Leak Audit — screenshot + 3–5 fixes. If it looks useful, we book a 15-minute Launch Call and I’ll show you a live site we can stand up in about 72 hours. Fair?”

**4. Book:**

> “I’ve got {Tue 10 / Wed 2}. Which works? I’ll text the calendar link now.”

**If they want price on the phone:**

> “Website Launch starts at nineteen ninety-seven live in 72 hours. Most owners with a weak site do the Job Capture Launch at forty-nine ninety-seven — site this week, agent that covers missed calls the week after, first month included. Launch Call is where we confirm which fits — no obligation.”

---

## Launch Call agenda (15–20 min)

1. Confirm pain (site vs phones vs both) — 3 min  
2. Show similar snapshot mock / your demo GHL site — 4 min  
3. Recommend **C** default (or B / A) + timeline — 4 min  
4. Guarantee + capacity (“4 installs this week”) — 2 min  
5. Close: deposit 50% to hold slot → send intake — 5 min  

**Payment line:** “Fifty percent holds your install slot this week; balance when the site goes live.”

**If no on C:** Feature Downsell A at $1,997, or 2-Pay on C. Do not discount $4,997.

---

## Objection cards

| They say | You say |
|----------|---------|
| “We have a guy / agency” | “We’re not a 90-day rebrand — 72-hour lead-capture. Keep them for brand if you want.” |
| “AI chatbots suck” | “Agree on toys. This answers the phone, texts back missed calls, and books your calendar inside GoHighLevel.” |
| “Too expensive” | “One recovered job often covers the Job Capture Launch. Start with site-only at $1,997 if you want the low-regret path.” |
| “Send an email” | “I’ll send the audit. Launch Call is 15 minutes — that’s where the quote is real. When’s better, morning or afternoon?” |
| “We tried GHL” | “Software without install is a login. We clone a done snapshot, brand it, and wire the agent — you don’t DIY the platform.” |

---

## Intake (send after deposit)

Collect:

- Legal / DBA name, services, service area  
- Logo + brand colors  
- Phone to publish + after-hours rules  
- Domain access (or we use subdomain until DNS)  
- Google Business Profile link  
- Hours  
- Who approves go-live (name + cell)

---

## After call — log

GHL sales contact + opportunity stage **Launch Call Booked** / **Won A|B|C**  
CSV: `call_status`, `demo_booked`, `notes`  
VOC: paste 1 verbatim pain phrase into `00_Vision/VOC.md` (create on first dial)  
Tag won C as `job_capture`
