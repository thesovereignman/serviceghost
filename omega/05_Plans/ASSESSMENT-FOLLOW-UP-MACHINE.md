# Assessment Follow-Up Machine — 3-leak teaser + value-driven stack

**Instance:** Service Ghost  
**Trigger:** Job Leak Assessment submitted (`/assessment`)  
**List:** existing GHL contacts + new opt-ins  
**From:** Jason Rashidnia (person). Never “The Team.”  
**Convert =** book Launch Call → https://serviceghost.ai/book  
**Do not sell Swarm OS. Do not say “audit” in prospect copy.**

This is the **A** build: 3-email indoctrination + Just Following Up conversion, with the **3-leak teaser as Email 0**. Value first. The call is the next step, not the email close.

---

## How it fires (GHL)

```
Assessment submitted
      ↓
Scorecard fills 3 leaks (or Jason pastes them)
      ↓
[C0  3-LEAK TEASER]     immediate     CONVERT (deliver value)
[I1  INDOCTRINATION]    +2–5 min      BOND     (skip if already on list before this form)
      ↓
Same calendar days: I-series (bond) + C-series (book)
      ↓ book                          ↓ no book by Day 10
suppress C + I                    tag nurture_exhausted
→ Launch Call confirmation        later: segmentation broadcast
```

**Existing GHL list rule:** if the contact existed *before* this assessment, **do not** run indoctrination. They already know you. Teaser + conversion only.

**New email on the form:** run **both** series. Two emails on day 1 is correct.

**If Resend already sent the scorecard teaser:** skip C0 in GHL. Start at I1 (new only) + C2.

**Exit / suppress:** Launch Call booked, deposit paid, unsubscribed, scorecard HELD (don’t email junk sites).

---

## Custom fields (create once)

| GHL field | Example |
|---|---|
| `scorecard_score` | 41 |
| `leak_1_title` | Missed-call black hole |
| `leak_1_obs` | No click-to-call on mobile. After-hours goes to voicemail. |
| `leak_1_cost` | Night and lunch calls die in the truck. |
| `leak_2_title` / `leak_2_obs` / `leak_2_cost` | … |
| `leak_3_title` / `leak_3_obs` / `leak_3_cost` | … |
| `recommended_path` | Job Capture Launch / Website Launch / Ghost Agent |
| `scorecard_domain` | acmeplumbing.com |
| `list_status` | `existing` or `new` (set on form submit) |

Tags: `assessment_submitted` · `teaser_sent` · `indoctrination_on` · `conversion_on` · `launch_booked` · `nurture_exhausted`

---

## C0 — 3-leak teaser (immediate)

**Intent:** Convert — deliver the thing they asked for, sell the click.  
**Subject (proof):** `Your Job Leak Scorecard — {{scorecard_domain}} ({{scorecard_score}}/100)`  
**Alts:** `Three leaks on {{scorecard_domain}}` · `{{contact.first_name}}, I looked at the site`

Hi {{contact.first_name}},

You asked me to look at {{scorecard_domain}} for missed jobs — not a generic SEO report.

**Job Leak Score: {{scorecard_score}}/100.** That number is booked work slipping off the site and the phones, not “your ranking is sad.”

Here’s what I actually saw:

**1. {{leak_1_title}}**  
{{leak_1_obs}}  
What it costs: {{leak_1_cost}}

**2. {{leak_2_title}}**  
{{leak_2_obs}}  
What it costs: {{leak_2_cost}}

**3. {{leak_3_title}}**  
{{leak_3_obs}}  
What it costs: {{leak_3_cost}}

Those three are yours to keep. No pitch attached to the findings.

If you want to walk which leak to close first — site, phones, or both — that’s a 15–20 minute Launch Call:

https://serviceghost.ai/book

[ Book a Launch Call ]

I read every scorecard myself. If a line looks wrong, hit reply and tell me.

— Jason Rashidnia  
Service Ghost

P.S. If you’re new here, you’ll get a short note from me in a few minutes with the subject **who this is (and what I won’t do)**. Worth opening.

**SMS (optional, same minute):**  
`{{contact.first_name}} — 3 leaks on {{scorecard_domain}} just hit your email. If they look right, 15 min: https://serviceghost.ai/book — Jason`

**CTA mix:** button + naked URL + reply. Same intent: book or correct the leaks.

---

## Indoctrination (new contacts only) — bond, no offer

Prescribe next steps. Do not sell Job Capture in this series.

### I1 — Welcome + what a job leak is (Day 0, +2–5 min after C0)

**Subject (curiosity):** `who this is (and what I won’t do)`  
**Alts:** `wait — who emailed me the leaks?` · `{{contact.first_name}}, quick hello`

{{contact.first_name}},

Jason Rashidnia. I run Service Ghost.

You didn’t subscribe for a newsletter. You asked me to look at where jobs die on {{scorecard_domain}}. That’s the only reason I’m in your inbox.

A job leak is a ready-to-book customer who stops moving — missed call, dead mobile site, estimate that never gets a follow-up. Small friction. Real money.

What you’ll get from me:

- Straight talk on those leaks (you already have the first three)  
- How we install a lead-capture site in **your** GoHighLevel in 72 business hours, and put a Ghost on the phones  
- Occasional Launch Call invite when it’s the honest next step  

What you will **not** get: a 90-day rebrand, me touching your ad budget, or a chatbot widget pretending it’s a receptionist.

If you want the emails: add this address to contacts so the next ones don’t sit in Promotions.

Talk tomorrow.

— Jason

P.S. Tomorrow I’m sending the one objection I hear on almost every call — and why it’s fair. Subject will look like: **not another agency**.

P.P.S. If you only wanted the scorecard and nothing else, reply “just the leaks” and I’ll keep it quiet.

### I2 — Brand story / objection (Day 2)

**Subject (direct):** `not another agency`  
**Alts:** `the middle path` · `why I’m not selling you a chatbot`

{{contact.first_name}},

Most owners I talk to have already been burned two ways:

1. An expensive retainer that produced decks, not booked jobs.  
2. A cheap tool stack nobody on the crew actually runs.

I’m the middle path on purpose. One person, a lot of software, and a human review before anything reaches your customer.

We install into **your** GHL. You own the account. Site live in 72 business hours of intake + access — or I keep working at no extra labor until it is. Max four installs a week because that’s real capacity, not a fake countdown.

I don’t guarantee a job count. Nobody honest can. I guarantee the leak-fix ships on the clock.

You already have three leaks on {{scorecard_domain}}. That’s the starting map. Not a sales deck.

— Jason

P.S. Tomorrow I send the last intro note, then I stop talking about me. Subject: **your three leaks are the brief**.

### I3 — Value + first prescription (Day 3)

**Subject (direct):** `your three leaks are the brief`  
**Alts:** `where I’d start` · `{{contact.first_name}} — next step (not a pitch deck)`

{{contact.first_name}},

If yesterday or the day before bounced, search your inbox for **Your Job Leak Scorecard**. I’ll wait.

You’re back. Good.

Those three leaks **are** the brief:

1. {{leak_1_title}}  
2. {{leak_2_title}}  
3. {{leak_3_title}}

The Launch Call is not a demo of 40 features. It’s 15–20 minutes to pick the first leak to close — Website Launch, Ghost Agent, or Job Capture (site + phones, month 1 included).

If that’s useful:

https://serviceghost.ai/book

If it’s not, keep the scorecard. It’s yours.

— Jason

P.S. Reply with the leak that hurts most. I read it.

---

## Conversion — Just Following Up (everyone who got the teaser)

Runs **with** indoctrination for new contacts. Alone for existing list. Stop the day they book.

### C2 — +15 minutes (from Jason)

**Subject (curiosity):** `nice to meet you, {{contact.first_name}}`  
**Alts:** `those 3 leaks` · `did that score feel high or low?`

{{contact.first_name}},

Jason again — following the scorecard I just sent on {{scorecard_domain}}.

I’m guessing you ran the assessment because at least one of these is true:

- You’re on the tools and the phone dies in the truck  
- The site looks fine on a laptop and falls apart on a phone  
- Estimates go out and nobody walks them to a booked job  

If none of those are you, you’re probably not my person. That’s fine.

If one of them is you, you already qualify for a free 15–20 minute walkthrough of **those three leaks** — not a generic marketing consult. Details sit under the findings. Grab a slot here:

https://serviceghost.ai/book

[ Book a Launch Call ]

You can skip the form and reply to this email. I’m the one who reads it.

— Jason Rashidnia  
Service Ghost · Tampa & San Francisco

P.S. Out of curiosity — which leak felt the most expensive when you read it?

### C3 — Day 2–3

**Subject (direct):** `did those leaks look right?`  
**Alts:** `{{leak_1_title}}` · `how’s the scorecard sitting?`

{{contact.first_name}},

Checking in on the three leaks for {{scorecard_domain}}.

Have you had a chance to look — or even better, watch a missed call or a mobile visit hit one of them in real time?

If the write-up is off, tell me. I’ll correct it. If it’s on, the Launch Call is where we map site vs phones vs both:

https://serviceghost.ai/book

If you’re slammed and want me to leave you alone, say so. I won’t be offended.

— Jason

P.S. If you’d rather skip the back-and-forth: 15 minutes, we pick one leak to close first. Reply “book” and I’ll send times.

### C4 — Day 8

**Subject (curiosity):** `quick question`  
**Alts:** `still leaking those jobs?` · `are you still {{contact.first_name}}’s problem?`

{{contact.first_name}} — are you still losing jobs to {{leak_1_title}}?

— Jason

(Nothing else. A “no” is a win. A “yes” is a Launch Call.)

### C5 — Day 10 takeaway

**Subject (direct):** `I’ll leave this with you`  
**Alts:** `last note on {{scorecard_domain}}` · `scorecard stays yours`

{{contact.first_name}},

We didn’t get a chance to walk the three leaks on {{scorecard_domain}}. That’s okay.

The scorecard stays yours. If something changes — busy season, a week of voicemail, a site that still doesn’t click-to-call — reply here or grab 15 minutes:

https://serviceghost.ai/book

I’m not going to chase you past this.

— Jason

P.S. If a partner or office manager should have the leaks instead, forward this. I’ll talk to them.

**SMS Day 1 (existing list, if email C0 already went):**  
`{{contact.first_name}} — did those 3 leaks look right? 15 min to map the fix: https://serviceghost.ai/book`

**SMS Day 3–4:**  
`Biggest leak I flagged: {{leak_1_title}}. Launch Call is site vs phones vs both. https://serviceghost.ai/book`

Max 2 SMS. Then stop. STOP = suppress.

---

## Subject-line story (read as a set)

| When | Subject | Type |
|---|---|---|
| 0 | Your Job Leak Scorecard — domain (score/100) | Proof |
| I1 | who this is (and what I won’t do) | Curiosity |
| C2 | nice to meet you, First | Curiosity |
| I2 | not another agency | Direct |
| C3 | did those leaks look right? | Direct |
| I3 | your three leaks are the brief | Direct |
| C4 | quick question | Curiosity |
| C5 | I’ll leave this with you | Direct |

No fake midnight deadlines. Capacity (“4 this week”) only if the calendar is true — say it on the **call**, not in this series.

---

## Claims allowed vs forbidden

**May say:** 72 business hours or we work free until live · 50% deposit, balance on live · 4 installs/week · client-owned GHL · Job Capture $4,997 / Website $1,997 / Ghost $997+$497/mo · Grow Moringa tripled annual revenue via email/SMS (only if you explicitly want that story — it is **not** Job Capture proof; default is **leave it out** of this series).

**May not say:** audit · guaranteed jobs booked · invented ROI · “600+ SMBs” · Swarm OS as an offer.

---

## GHL workflow checklist

- [ ] Form `/assessment` → create/update contact, tag `assessment_submitted`  
- [ ] Wait until `leak_1_title` is not empty (or internal task: Jason paste / scorecard webhook)  
- [ ] If scorecard HELD → notify Jason, **do not** send C0  
- [ ] Send C0 + SMS; tag `teaser_sent`  
- [ ] If `list_status = new` → enroll I1–I3  
- [ ] Enroll C2–C5  
- [ ] Goal: calendar appointment Launch Call → remove from I + C, send confirmation from FUNNEL-COPY  
- [ ] Day 10 no book → `nurture_exhausted` (later segmentation broadcast, not more automation)  
- [ ] Prove manually on 5 real assessments before turning the workflow on for the whole list  

---

## What this is not

- Not Gain/Logic/Fear for a $7 product. Price is $4,997; the email sells the **call**.  
- Not a re-intro to people already on your GHL list.  
- Not a second Resend teaser stacked on top of GHL C0.
