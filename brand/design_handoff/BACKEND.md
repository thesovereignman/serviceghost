# Backend & implementation spec — Service Ghost

Companion to `README.md`. That file covers what the screens look like; this one
covers what has to exist behind them. Everything here is derived from decisions
already made visible in the designs — where a design states a number, a
timeline, or a promise, it is binding.

---

## 0. Start here: the design is complete, the backend does not exist

The brand's central promise — *"a person reads it before it sends"* — requires a
screen where that person does the reading. It now exists:
`Operator Desk.dc.html` (`/ops`) and `Operator Triage.dc.html` (`/ops/triage`).
Concierge mode is the shipping default — there is no scanner at launch, so the
operator writes every finding from the scan signal. `mode: automated` holds the
phase-two behaviour for when the scanner exists. Nothing sends from the phone.

What does **not** exist is any of the machinery behind it. The operator needs to:

- see the queue of scans waiting on review
- read the machine signals collected for a domain
- write, reorder, and delete findings
- set the severity ranking
- press **Send** (which is what ends the 24-hour clock)
- see which seats are occupied and when they free up
- post a ledger entry

Until that backend exists the assessment cannot be delivered at all — the whole
funnel dead-ends after `assessment_submitted`. It is item 1 in §10 for that
reason. Treat it as a real product surface, not a CRUD admin: the designs are
specific about the collapsed rail, the writing pane, and what the phone
deliberately cannot do.

---

## 1. Stack

Nothing is chosen. Recommended, given one operator and no existing codebase:

| Concern | Recommendation | Why |
|---|---|---|
| App | Next.js (App Router) | Server actions cover the whole form/webhook surface without a separate API |
| DB | Postgres (Neon / Supabase) | Relational; the seat and engagement logic is relational |
| ORM | Drizzle or Prisma | — |
| Payments | **Stripe** | Assumed by `Checkout.dc.html`; the dunning design matches Stripe Billing |
| Email | **Postmark** | Named in `Legal Pages.dc.html` as the processor — changing it changes a published legal document |
| Auth | Anything session-based for `/desk` | Small user count; no SSO need |
| Hosting | Vercel | — |
| Queue | Postgres table + cron | Volume is four installs at a time. Do not add Redis. |

Styling is inline in the prototypes only because of the design tool. Use
Tailwind or CSS modules in the real build — see `README.md` for tokens.

---

## 2. Data model

```
Business
  id, domain (unique), name, contact_name, contact_email
  created_at
  -- one row per site we have ever scanned

AssessmentRequest
  id, business_id
  status: queued | scanning | awaiting_review | sent | failed
  requested_at, scanned_at, reviewed_at, sent_at
  reviewed_by            -- operator name; printed in the email footer
  source: 'assessment' | 'vsl' | 'waitlist'   -- which funnel produced it
  -- the 24h promise is measured requested_at -> sent_at

Finding
  id, assessment_request_id
  severity: severe | minor
  rank                   -- integer, operator-controlled ordering
  title, detail, recommendation
  -- the email shows counts by severity and the top 3 severe by rank

Engagement
  id, business_id
  product: launch | website | ghost_agent
  status: pending_payment | active | delivered | paused | cancelled
  seat_id (nullable)     -- launch/website occupy a seat; ghost_agent does not
  started_at, due_at, delivered_at

Seat
  id, index (1..6)
  engagement_id (nullable)
  frees_at               -- expected; seats free as builds finish
  -- exactly six rows. Never create a seventh.

WaitlistEntry
  id, business_id
  position               -- derived, not stored raw; recompute on read
  joined_at, left_at
  status: waiting | offered | accepted | passed | left

SeatOffer
  id, waitlist_entry_id, seat_id
  offered_at, expires_at, responded_at
  outcome: accepted | passed | expired
  -- 72h expiry. Silence == passed. Passing keeps the entry's place.

Payment
  id, engagement_id, stripe_payment_intent_id
  amount_cents, kind: deposit | balance | setup | subscription
  status, paid_at

Subscription
  id, engagement_id, stripe_subscription_id
  status: active | past_due | paused | cancelled
  cancel_at_period_end

LedgerEntry
  id, published_at, week_number
  subject                -- business_id or 'us'
  headline
  created_at
  -- APPEND ONLY. No update, no delete. Enforce in the DB.

LedgerShip
  id, ledger_entry_id, body

LedgerMiss
  id, ledger_entry_id, body
  days_to_fix            -- integer; 0 == same day
  -- the /ledger tally is computed from LedgerShip and LedgerMiss counts
  -- and the median of days_to_fix. Never store the totals.

Event
  id, name, business_id (nullable), session_id, props jsonb, at
  -- the nine events. See README.
```

### Hard constraints

- **`Seat` has exactly six rows.** Capacity is a real promise made on
  `/waitlist` and `/about`. Enforce with a check constraint, not app logic.
- **`LedgerEntry` and children are append-only.** `/ledger` states "Nothing here
  is removed once it is posted." Revoke UPDATE and DELETE at the role level. A
  correction is a *new* entry that references the old one.
- **The `/ledger` tally must be a query, not a column.** If shipped/broke/median
  can drift from the rows below them, the page defeats its own purpose.
- **`AssessmentRequest.reviewed_by` is required before `status = sent`.** The email
  footer prints it. An unreviewed assessment must be un-sendable.

---

## 3. The scan mechanism — DECIDED: concierge MVP

**Locked.** Scans are produced semi-manually and delivered inside 24 hours. All
site copy says 24 hours, which is consistent with this mechanism. Do not
automate finding-writing until the manual version is boring. Build:

1. `POST /api/assessment` writes `AssessmentRequest(status: queued)`.
2. A worker (cron, every 5 min) collects cheap machine signals per domain:
   Lighthouse/PSI scores, meta and heading extraction, form field counts,
   sitemap and robots presence, page inventory, GBP presence, review counts.
   Store raw output on the request.
3. Status → `awaiting_review`. Operator opens the queue, turns signals into
   `Finding` rows in their own words, ranks them, presses Send.
4. Status → `sent`, `assessment_delivered` fires, email A goes out.

Only after this is boring should any finding be auto-written. The copy may not
promise faster than the mechanism — that rule already cost eleven days of a
wrong promise (see the top entry on `/ledger`).

### Concierge throughput is now a hard operational limit

Four seats caps *builds*. Concierge caps *assessments*, and nothing in the funnel
caps them today — the assessment is free, ungated, and promised in 24 hours. One
operator can realistically write findings for a handful per day. `/vsl` is a
paid-traffic destination, so a modest ad spend can put more requests in the
queue in an afternoon than can be reviewed in a day, and the first thing that
breaks is the only promise the brand repeats on every page.

Build the guardrail with the mechanism, not after it:

- Track `queue_depth` = `AssessmentRequest` where `status in (queued, scanning, awaiting_review)`.
- Track `oldest_waiting` = age of the oldest un-sent request.
- **Alert the operator** when `oldest_waiting > 16h` — that is the point where
  24 hours is still recoverable.
- Define a **queue ceiling** (start at whatever one person clears in a day, and
  measure it in week one rather than guessing). Past the ceiling, the assessment form
  does not silently accept work it cannot deliver. Two honest options, both
  on-brand, both needing a copy decision from the client:
  1. State the real wait on the form — "we are two days behind; still want it?"
  2. Close intake with the same language `/waitlist` already uses for seats.

  **Decided: option 1.** `Capacity and Waitlist.dc.html` already publishes
  "the assessment never gets gated — that's the point", so closing intake would
  contradict a live stance. `Free Assessment Page.dc.html` now carries a
  `queueDays` prop: at `0` the form is unchanged; above `0` a "We are behind ·
  read this first" notice appears above the fields, states the real wait, and
  invites them to send it anyway. Drive `queueDays` from `oldest_waiting`, not
  by hand.

  A third option — accept everything and miss the 24 hours quietly — is the one
  the brand cannot take. It would be the second time the site over-promised
  turnaround, and this time in public.
- Whichever way it breaks, it goes on `/ledger`. That is what the page is for.

---

## 4. Endpoints

| Method | Path | Notes |
|---|---|---|
| `POST` | `/api/assessment` | `{url, name, email}`. Validate, upsert `Business`, create `AssessmentRequest`. Rate-limit by IP and by domain. Idempotent on (domain, 24h). |
| `POST` | `/api/waitlist` | Join. Returns position. |
| `DELETE` | `/api/waitlist/:token` | "Leave the list" — one click, no login. |
| `POST` | `/api/seat-offer/:token/accept` | Returns a Stripe Checkout URL. |
| `POST` | `/api/seat-offer/:token/pass` | Keeps place. |
| `POST` | `/api/checkout` | Creates a Stripe Checkout Session for the engagement. |
| `POST` | `/api/webhooks/stripe` | Verify signature. See §5. |
| `POST` | `/api/webhooks/postmark` | Bounces, spam complaints, opens for `report_opened`. |
| `POST` | `/api/events` | Analytics sink. Server-side where possible. |
| `GET` | `/api/ledger` | Public. Entries + computed tally. |
| — | `/desk/*` | Client, authed. |
| — | `/ops/*` | **Operator, authed. Designed (`Operator Desk`, `Operator Triage`); not built — see §0 and §10.1.** |

Public forms need: honeypot or Turnstile, per-IP rate limit, and a real
server-side URL validator (the design's client-side validation is presentation).

---

## 5. Stripe

**Products:** Launch $4,997 · Website $1,997 · Ghost Agent $997 one-time setup +
$497/mo recurring.

**Launch and Website are split payments**, not subscriptions:
- deposit = 50% at checkout (`$2,498.50` for Launch — this exact figure appears
  in `Checkout.dc.html`, `Post Purchase.dc.html`, and email H)
- balance invoiced on delivery, not auto-charged

`Legal Pages.dc.html` publishes the cancellation terms — read it before writing
refund logic; it is a contract, not copy.

**Dunning is fully specified by email D.** Implement exactly:

| Day | Action |
|---|---|
| 0 | Charge fails → email D. Nothing pauses. |
| 3 | Retry, silently |
| 7 | Retry |
| 10 | **A human emails them.** Not automated. |
| 14 | Pause the subscription — **never delete the account or data** |

Configure Stripe's smart retries off and drive this schedule yourself, or the
dates will not match the email you already sent them.

**Cancellation:** one click, effective at period end. The link is in every
monthly renewal email (E). Do not add a retention flow, a "are you sure", or a
save offer — the design deliberately omits them.

---

## 6. Email

Nine templates: A–H in `Email Set.dc.html` — eight emails, where **H is the
seat-offer email** — plus `weekly-review-email.html`, the only one already
written as send-ready table HTML.

Rules that are not stylistic:
- **C and D carry no unsubscribe link.** Transactional, by design. Keep them on
  a separate Postmark message stream from A/B/E/F/G/H so a marketing
  unsubscribe cannot suppress a receipt.
- **E carries a working one-click cancel link every month.**
- **B is terminal on the assessment path.** It says *"This is the last email you'll
  get from us unless you reply."* There is no nurture sequence there. Do not add
  one; it would make a published promise false.
- F/G/H exist only because waitlist members asked to be told.
- The header mark is a PNG `<img>` with `alt`, never inline SVG. Absolute HTTPS
  URL on your CDN.
- `reviewed_by` and the review timestamp print in A's footer from real data.

**DNS before the first send:** SPF, DKIM, and DMARC on the sending domain, plus
a custom Return-Path. Warm the domain for a week before any volume.

---

## 7. Seat and waitlist logic

Six concurrent seats. Seats free as builds finish, typically on the 1st.

```
seatsOpen()        = 6 - count(Seat where engagement_id is not null)
position(entry)    = rank by joined_at among status='waiting'
```

When a seat frees:
1. Take the lowest-position `waiting` entry.
2. Create `SeatOffer` with `expires_at = now + 72h`. Send email H.
3. On accept → Stripe Checkout → on payment, bind seat, status `accepted`.
4. On pass or expiry → status returns to `waiting`, **place is kept**, offer the
   next position. Email H's footer promises exactly this.

The free assessment is **never** gated on capacity. When all four seats are full the
assessment still runs and still sends — `Capacity and Waitlist.dc.html` is explicit.

---

## 8. Privacy and retention — already published

`Legal Pages.dc.html` is a live commitment under Jamaica's **Data Protection Act
2020**. Build to it:

- Assessment requests: **deleted after 12 months.** Needs a real scheduled job.
- Client records: **kept 7 years** (tax).
- Erasure on request must actually work.
- **No third-party advertising cookies.** No Meta pixel, no Google Ads tag, no
  session replay, no heatmaps. This is published on `/privacy` and specified in
  the analytics panel. It constrains your entire measurement stack.
- Processors are named publicly (Postmark, Stripe). Adding one means updating a
  legal page.

Analytics are first-party. `page_view` can be server-rendered; the VSL events
need the client. Store in `Event`; no external analytics SaaS required.

---

## 9. Environment

```
DATABASE_URL
STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET
STRIPE_PRICE_LAUNCH / _WEBSITE / _AGENT_SETUP / _AGENT_MONTHLY
POSTMARK_SERVER_TOKEN
POSTMARK_STREAM_TRANSACTIONAL / _BROADCAST
PSI_API_KEY                  -- Lighthouse signals for the scan
APP_URL
SESSION_SECRET
TURNSTILE_SECRET             -- or equivalent form protection
ASSET_CDN_URL                -- email images
```

---

## 10. Build order

1. **`/ops` queue + review + send.** Designed but not built. Nothing ships
   without it (§0).
2. `POST /api/assessment` + email A + queue-depth alerting (§3). The funnel now
   completes end to end.
3. Static pages: `/`, `/pricing`, `/assessment`, `/work/grow-moringa`, `/about`,
   `/privacy`, `/terms`, `/404`.
4. Stripe: Checkout, `/checkout`, `/downsell`, email C, `Post Purchase`.
5. Seats, `/waitlist`, emails F/G/H.
6. `Event` sink + the nine events.
7. Subscriptions, dunning schedule, emails D and E.
8. `/desk` behind auth, weekly review email.
9. `/ledger` — append-only, tally computed.
10. `/vsl` last: it is built around a film that does not exist yet.

---

## 11. Still blocked on you

1. **No backend at all** (§0, §10). The design side is done; every endpoint,
   the scan worker, and the Send action are unbuilt.
2. **VSL film not shot.** Script is final in `VSL Script.dc.html`.
3. **Kendrick photography not shot.** Naming Grow Moringa and Kendrick Henry is
   cleared by the client; only the images are outstanding. Five slots are open:
   Kendrick packing table, Kendrick portrait, Kendrick VSL still, the operator
   desk, and an overhead workspace. The named quote can ship without a portrait
   — the slot collapses.
4. **Art-direction lane not locked.** `Art Direction.dc.html` presents three
   lanes and asks the client to pick one. Photography cannot be briefed until
   it is picked.
5. **Untitled Sans is trial-licensed.** Buy the Klim web license before deploy.
6. **Terms and privacy need a lawyer.** Structure and voice are designed; the
   substance is not legal advice.
7. **Nothing user-tested.** The seat model, "$2 out", and the
   free-assessment-then-silence promise have never been read by a real service
   business owner.
