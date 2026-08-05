# Handoff: Service Ghost — marketing site + funnel

## Overview

Service Ghost is DFY **lead recovery** for money trades (roofing, HVAC, plumbing,
electrical) operating from **Tampa** and **San Francisco**. Canon product:
free **Job Leak Assessment** → **Job Capture Launch ($4,997)** (live GHL
lead-capture site in ≤72 business hours + booking agent path) → downsell
**Website Launch ($1,997)** → continuity **Ghost Agent ($997 + $497/mo)**.

**Marketing-desk / “Review it Monday” copy is parked** in `archive/` for later
experimentation. Voice/booking agent stack is **not locked to GHL Voice AI** —
explore best-of-market per niche; GHL remains the client site/CRM OS.

This bundle is the design system and every screen in that funnel: 30 design
files covering entry, conversion, post-sale, and connective tissue. Read
`CANON-LOCKS.md` and `research/` (imported from cloud agent bc-98b97916) before
coding.

## Read `BACKEND.md` first if you are writing server code

This file is the design side. `BACKEND.md` covers the data model, endpoints,
Stripe and Postmark behaviour, the seat/waitlist state machine, published
retention obligations, and build order.

**One thing to know before you start:** the design side is complete, including
the operator surface (`Operator Desk.dc.html`, `Operator Triage.dc.html`), but
**no backend exists.** The funnel dead-ends after submit: there is no form
endpoint, no scan worker, no Send action, no email sending. Build order is
`BACKEND.md` §10, and item 1 is the operator queue — nothing else can ship
without it.

## What's in this bundle

```
README.md          this file — design system, screens, copy rules
CANON-LOCKS.md     founder locks (Job Capture, geo, voice TBD, assessment)
BACKEND.md         data model, endpoints, Stripe/Postmark, build order
RESEARCH-FROM-bc-98b97916.md   synthesis from marketing-audit cloud agent
research/          Owner.com, HeyTurbine, site plan, product-marketing, SDR
archive/           parked marketing-desk experiment copy
assets/
  fonts/           Untitled Sans variable, roman + italic (TRIAL — see below)
  logo/            ghost mark in 3 optical cuts + reversed, 2 lockups, icons
designs/           30 prototypes (.dc.html), openable in any browser
  support.js       the design-tool runtime — DO NOT port into the codebase
  fonts/ logo/     duplicates of assets/, so the prototypes render standalone
  weekly-review-email.html   the one send-ready email
```

Open any file in `designs/` directly in a browser — no build step, no server.
`assets/` is the canonical production copy; `designs/fonts` and `designs/logo`
exist only so the prototypes don't render with broken images and fallback type.

## About the design files

**These are design references, not production code.** Each `.dc.html` is a
prototype that opens directly in a browser and shows intended look, copy, and
behavior. They are authored in a custom streaming-template runtime
(`support.js`) that exists only in the design tool.

**Do not port `.dc.html` files or `support.js` into the codebase.** Read them,
then rebuild the screens natively in whatever stack you choose. Everything you
need is in the markup: all styling is inline, all values are literal (no CSS
variables to resolve), so a component's exact spacing, color, and type are
readable straight from the element.

Recommended stack if none exists: Next.js (App Router) + Tailwind. The design
is border-and-paper, zero-radius, no shadows — it maps cleanly to utility CSS.

## Fidelity

**High-fidelity.** Final colors, typography, spacing, copy, and interaction
states. Recreate pixel-close. Copy is final and load-bearing — see
*Voice rules* below before rewriting a single line.

---

## Design tokens

### Color (authored in OKLCH — hex equivalents for convenience)

| Token | OKLCH | ~Hex | Use |
|---|---|---|---|
| `paper` | `oklch(95.5% 0.018 90)` | `#F5F0E3` | Page background |
| `paper-raised` | `oklch(98% 0.01 90)` | `#FBF8F1` | Cards sitting on paper |
| `paper-sunk` | `oklch(90% 0.012 90)` | `#E8E3D6` | Email desk / inset areas |
| `ink` | `oklch(22% 0.045 290)` | `#1A162E` | Text, borders, dark panels |
| `ink-muted` | `oklch(44% 0.025 300)` | `#54505F` | Secondary text, mono meta |
| `rule` | `oklch(77% 0.007 54)` | `#B8B3B0` | Hairline dividers |
| `madder` | `oklch(46% 0.15 25)` | `#A33124` | **Accent — see rule below** |

**Madder is the action color and nothing else.** At most two visible uses per
screen: typically one eyebrow/status label plus one primary CTA fill. Never on
links, never on badges, never on the logo, never as a decorative wash. Its
scarcity is what makes it mean "this is the thing to click."

### Typography

- **Display** — `Instrument Serif` (Google Fonts), weights 400 only, roman +
  italic. Headlines, pull quotes. Always `letter-spacing: -0.01em` to `-0.02em`
  and `line-height: 1.02`–`1.15`.
- **Body** — `Untitled Sans` (Klim Type Foundry) variable, `100 900`, roman +
  italic. Supplied in `assets/fonts/`. **⚠ These are TRIAL files** — the
  filenames were `test-untitled-sans-vf-*`. A trial license does not permit
  production or public web use. **Purchase the Klim web license before
  deploying.** Fallback stack: `'Untitled Sans', system-ui, sans-serif`.
- **Mono** — `Commit Mono` preferred, `IBM Plex Mono` as the loaded fallback.
  Full stack: `'Commit Mono','IBM Plex Mono',ui-monospace,Menlo,monospace`.
  Used for all metadata, labels, ledgers, prices, IDs, button text.

```css
@font-face { font-family:'Untitled Sans'; src:url('fonts/untitled-sans-vf-roman.woff2') format('woff2-variations'); font-weight:100 900; font-style:normal; font-display:swap; }
@font-face { font-family:'Untitled Sans'; src:url('fonts/untitled-sans-vf-italic.woff2') format('woff2-variations'); font-weight:100 900; font-style:italic; font-display:swap; }
```

Mono uppercase always carries `letter-spacing: 0.08em`–`0.12em`. Body copy sits
at 14–17px, `line-height: 1.6`, measure `≤ 62ch`, `text-wrap: pretty`.

### Shape and depth

- **`border-radius: 0`** everywhere. No exceptions except the play button
  (circle) and the ghost mark.
- **Borders carry all structure.** `1.5px solid ink` for panel edges and
  section dividers; `1px solid rule` for rows inside a panel. There are **no
  box-shadows anywhere** in this system. If something needs to lift, it gets a
  border and a background change.
- Grid seams use the negative-margin trick: children get
  `border-left/top: 1.5px solid ink; margin-left/top: -1.5px` so shared edges
  don't double up.
- **Grain overlay** — most pages carry a fixed dot texture:
  ```css
  position:fixed; inset:0; pointer-events:none; z-index:1; opacity:0.35;
  background-image:radial-gradient(oklch(22% 0.045 290 / 0.16) 0.5px, transparent 0.5px);
  background-size:3px 3px;
  ```
  Page content sits at `z-index: 2`. **Never use this in email** — CSS patterns
  don't render in Outlook or Gmail.

### Focus ring (accessibility — non-negotiable)

2px paper inner ring + 2px madder outer ring, so it stays legible on top of a
madder CTA fill:

```css
outline: 2px solid oklch(95.5% 0.018 90);
outline-offset: -4px;
box-shadow: 0 0 0 2px oklch(46% 0.15 25);
```

See `designs/Accessibility.dc.html` for the full spec.

---

## Responsive rules — read this before writing any grid

Mobile-first, and **column counts are pinned to the viewport, never inferred
from a pixel floor.** `repeat(auto-fit, minmax(300px, 1fr))` is banned: it lets
the browser pick the track count, which silently orphans children (a 3-child
grid resolving to 2 columns leaves an empty cell).

The pinned idiom:

```css
grid-template-columns: repeat(auto-fit, minmax(clamp(<desk%>, calc((<bp>px - 100vw) * 999), <hand%>), 1fr));
```

The `calc` is a hard switch: hugely positive below `<bp>` (clamps to `<hand%>`),
hugely negative above (clamps to `<desk%>`). Rules:

1. **The chosen percentage must divide the child count** — 3 children → 33.333%,
   4 → 25% or 50%, so no grid can resolve to a shape with an empty cell.
2. **`<bp>` is the viewport at which *that grid's own container* fits the
   columns** — not the page's breakpoint. A grid inside a half-width pane needs
   a much later switch than the same grid at full width. Measure the container.
3. Three bands nest:
   `clamp(<desk%>, <switchA>, clamp(<lap%>, <switchB>, 100%))`.
4. A rail + content layout uses flex, not grid:
   `flex: 0 0 clamp(126px, calc((860px - 100vw) * 999), 100%)` on the rail —
   it goes full-width and forces a wrap below the switch.

Breakpoint bands: **Hand** ≤599, **Lap** 600–899, **Desk** 900+.

**Definition of done:** measured at 390 / 601 / 899 / 901 / 1280 with zero
overflow, zero clipping, zero empty cells, **and no track carrying prose under
a 150px content box.** Overflow-free is not the same as readable — a three-up
grid at 86px per card passes every structural check and is unusable.
Deliberate exceptions are recorded with `data-measure-exempt="<reason>"`.

Prefer flex/grid + `gap` over margins on siblings throughout.

---

## Screens

Each file below is a self-contained page or a panel showing several states
side by side. Panels are labelled `data-screen-label`.

### Entry
| File | Route | Notes |
|---|---|---|
| `Landing Page.dc.html` | `/` | Full marketing page. Hero → offer → proof → pricing → CTA. |
| `VSL Landing Page.dc.html` | — | **Three alternative full-page directions in one file** (1a Theater, 1b Letter, 1c Ledger split), each with a Desk and a Hand pass — six layout passes total. **Build 1a only.** 1b and 1c are marked "do not build" in-file and exist as reference. All three look finished; that is the trap. |
| `VSL Page.dc.html` | `/vsl` | Production VSL page. Video is a **placeholder** — film not shot. CTA reveals at a configurable timecode; playback position and reveal state persist to `localStorage`. |
| `VSL Script.dc.html` | — | The 07:12 shooting script, timecoded to four chapters. Print-ready. Not a web route. |
| `Free Assessment Page.dc.html` | `/assessment` | The lead form. Real validation, six states. |

### Conversion
| File | Route | Notes |
|---|---|---|
| `Pricing Page.dc.html` | `/pricing` | Job Capture Launch $4,997 · Website Launch $1,997 · Ghost Agent $997 setup + $497/mo · Assessment $0. |
| `Case Study.dc.html` | `/work/grow-moringa` | The only case study that exists. 2,100 addresses. |
| `Checkout.dc.html` | `/checkout` | Single page, inline card fields, 50% deposit. **noindex.** |
| `Website Launch Downsell.dc.html` | `/downsell` | Shown after declining Launch. **noindex** — an indexed downsell undercuts `/pricing`. |
| `Capacity and Waitlist.dc.html` | `/waitlist` | Three states: seats remain / all six taken / on the list. |

### Post-sale
| File | Notes |
|---|---|
| `Post Purchase.dc.html` | Receipt + what happens Monday. |
| `Ghost Agent Onboarding.dc.html` | Retainer setup. |
| `Client Desk.dc.html` | The logged-in product surface. Behind auth, `Disallow: /desk/`. |
| `Operator Desk.dc.html` | **`/ops` — the operator review tool. BACKEND.md §0: nothing ships without it.** Concierge mode is the default: no machine draft, operator writes each finding from the scan signal. Behind auth, `Disallow: /ops/`. |
| `Operator Triage.dc.html` | `/ops/triage` — the phone view of the same queue. Triage only: keep, flag for writing, drop. **Nothing sends from the phone.** |
| `Assessment Report.dc.html` | The delivered assessment artifact. Print/PDF. `Disallow: /assessment/report/`. |

### Connective tissue
| File | Notes |
|---|---|
| `Scan Flow.dc.html` | Four states of the assessment running. |
| `Failure States.dc.html` | Errors, timeouts, dead sites. |
| `Email Set.dc.html` | **Eight emails.** A–E transactional, F–H waitlist. Fixed 600px bodies. |
| `weekly-review-email.html` | The one send-ready HTML email (table-based, Outlook-safe). Postmark-ready. |
| `The Ledger.dc.html` | `/ledger` — public record of what shipped and what broke. **New; see below.** |
| `Legal Pages.dc.html` | Privacy, terms. |
| `About and Utility.dc.html` | `/about`, cookie notice, robots.txt, sitemap.xml, analytics event spec. |
| `Outward Set.dc.html` | 404 + OG social card. |

### Foundation / reference
`Brand Guidelines Book.dc.html` · `Art Direction.dc.html` ·
`Logo Assets.dc.html` · `Icons and Social.dc.html` · `Mobile.dc.html` ·
`Responsive Rules.dc.html` · `Accessibility.dc.html`

---

## The Ledger (`/ledger`)

A public, append-only record of what Service Ghost shipped each week **and what
it got wrong** — including the week it shipped nothing, and the eleven days its
own site overpromised turnaround. This is the brand's sharpest differentiator:
every competitor claims transparency, none publish their misses.

Implementation notes:
- Entries are **append-only**. Nothing is edited or removed after posting —
  say so in the UI and enforce it in the data model.
- Each entry: date, week number, subject (client or "us"), one or more `Ship`
  rows, and an optional `We got this wrong · <time to fix>` block with a madder
  left border.
- The tally strip is **derived from the entries, not hand-written**. Shipped
  count, broke count, and median time-to-fix must recompute — if they can drift
  from the list below them, the page defeats its own purpose.
- Tweakable props in the design: `showTally`, `showEmptyWeek`, `closingCta`.

---

## Interactions & behavior

### Free assessment form (`Free Assessment Page.dc.html`)
- Fields in order: **URL, name, email.** Ask for the minimum, and ask late.
- States: default → focus → invalid URL → submitting (`"Reading your site…"`)
  → success → error. All six are designed; build all six.
- **Seventh state: behind schedule.** The `queueDays` prop (0 = on time) adds a
  "We are behind · read this first" notice above the fields that states the real
  wait and still lets them submit. Wire it to the live queue age — see
  `BACKEND.md` §3. The assessment is never gated; it just stops lying about timing.
- The success state repeats whatever deadline the form quoted — at `queueDays > 0` it
  says "in about two days", not the default day. The page must never confirm a
  faster promise than the one it just made.
- Client-side validation only until a scan backend exists.
- Success state names the email address back to the user and states the 24-hour
  promise.
- **No endpoint exists yet.** You need to build the submit target.

### VSL player (`VSL Page.dc.html`)
- CTA is hidden until a configurable reveal timecode, then persists as revealed.
- A "skip to the offer" affordance is always available — no dark patterns.
- Playback position and reveal state persist across reloads.
- Events: `vsl_play` (first play only), `vsl_cta_reveal` (`{method: 'timed'|'skip'}`),
  `vsl_cta_click`.

### Capacity
Four concurrent installs / week (real capacity only). Seats free as builds
finish. States: seats remain (shows count) / all four taken (assessment still
runs, waitlist offered) / on the list (shows position). The assessment is
**never** gated behind capacity.

### Banned patterns
Countdown timers, exit-intent modals, sticky bars, pop-ups, fake scarcity, fake
social proof, autoplaying anything. The capacity number is real or the line is
omitted.

---

## Analytics — nine events

Spec lives in `About and Utility.dc.html`.

| Event | Trigger |
|---|---|
| `page_view` | All routes |
| `assessment_started` | Field 1 focus |
| `assessment_submitted` | **Conversion — assessment path** |
| `assessment_delivered` | Server-side |
| `report_opened` | Email link |
| `checkout_paid` | **Revenue** |
| `vsl_play` | First play only |
| `vsl_cta_reveal` | `{method: 'timed'|'skip'}` |
| `vsl_cta_click` | **Conversion — VSL path** |

**Deliberately not tracked:** scroll depth, time on page, heatmaps, session
replay, anything needing a third-party ad cookie.

**Two funnels, one denominator each — never summed.** Assessment path converts on
`assessment_submitted`; VSL path on `vsl_cta_click`. Reporting them as one number
is wrong.

Currently these push into a stub `dataLayer`-style array. **You need to wire a
real sink.**

---

## SEO / utility

**`/sitemap.xml` — 10 URLs:**
`/` · `/pricing` · `/work/grow-moringa` · `/assessment` · `/vsl` · `/waitlist` ·
`/about` · `/privacy` · `/terms` · `/404`

Add `/ledger` when it ships.

**`/robots.txt`:**
```
Allow: /
Disallow: /desk/
Disallow: /ops/
Disallow: /assessment/report/
Disallow: /checkout
Disallow: /downsell
Sitemap: https://serviceghost.ai/sitemap.xml
```

`/checkout` and `/downsell` are disallowed rather than listed — an indexed
downsell page undercuts the price on `/pricing`. Client report pages hold
client business data and stay out of the index.

**Nav surfaces four items only:** Work · Pricing · About · Free assessment.
`/vsl` is a paid-traffic destination and `/waitlist` is a state you get sent
to — deliberately not in nav.

---

---

## ⚠ Page copy vs. panel copy — read before shipping any headline

Some files are **single pages** (build the copy as-is). Others are **design
panels**: a wrapper that shows several states side by side, with a title and
notes written *for the designer*, not the visitor. Panels carry a black stamp
reading "Design panel · this title and the notes are not page copy."

**Never ship:** the numbered eyebrow (`06 · Checkout`), the panel `<h1>`, the
lede under it, or the closing note above the bottom rule. Everything *inside*
the state cards is real copy.

### These H1s are real page copy — ship them

| Route | H1 |
|---|---|
| `/` | Your marketing, handled. Review it Monday. |
| `/pricing` | Every number is on this page. |
| `/assessment` | See what your site is losing. |
| `/vsl` | Put $1 in. Take $2 out. |
| `/work/grow-moringa` | Kendrick Henry tripled Grow Moringa's annual revenue. |
| `/ledger` | Everything we shipped. Including what we broke. |
| `/about` | One person, and a lot of software. |
| `/downsell` | Website Launch, $1,997. |

### These H1s are doc titles — do NOT ship them

| File | Doc title (internal) | What the route actually needs |
|---|---|---|
| `Checkout.dc.html` | "Taking the money without a sales call." | No page H1 — the engagement summary and card fields are the content. Do not add a headline. |
| `Legal Pages.dc.html` | "Legal pages that read like the rest of the brand." | `/privacy` → "Privacy" · `/terms` → "Terms". Section headings inside are real. |
| `Capacity and Waitlist.dc.html` | "Six seats, and what happens at the seventh." | `/waitlist` uses the headline of whichever state card applies. |
| `Scan Flow.dc.html` | "Everything that happens after Send." | Inline states on `/assessment`, no page of their own. |
| `Failure States.dc.html` | "Five ways this breaks, five things to say." | Error states, no page of their own. |
| `Post Purchase.dc.html` | "The two screens between paying and starting." | Two post-checkout screens; use each card's own headline. |
| `Email Set.dc.html` | "The eight emails the funnel can't run without." | Email subjects and bodies only. |
| `Outward Set.dc.html` | "Three surfaces people meet first." | 404 + OG card. |
| `Art Direction.dc.html` | "Three imagery lanes. Lock one." | An instruction to the client, not copy. Imagery rules only. |
| `VSL Landing Page.dc.html` | panel header names the decision | Build 1a Theater. 1b and 1c must not ship. |
| `Client Desk.dc.html` | "Where the client sees the work." | App surface behind auth. |
| `Operator Desk.dc.html` | "Ops · the desk" | Internal tool. No prospect-facing copy. Queue rail collapses to a 44px strip; expand only when you need it. |
| `Operator Triage.dc.html` | "Ops · triage" | Internal tool, phone only. Writing is deliberately absent — the desk owns it. |
| `Ghost Agent Onboarding.dc.html` | eyebrow `07 · Ghost Agent onboarding` | H1 "Three things from you, then it works." **is** real copy — only the eyebrow is internal. |

Also internal, inside otherwise-public files:

- `Legal Pages.dc.html` — the madder "**Not legal advice.** The structure and
  voice are designed; the substance needs a lawyer" note is addressed to the
  client, not the visitor. Strip it, and have a lawyer review the terms.
- `About and Utility.dc.html` — the `/about` page content is real. The
  cookie-notice, `robots.txt`, `sitemap.xml` and analytics-event blocks are
  **specifications**, not page sections.
- `data-measure-exempt` / `data-spec-exempt` attributes are QC annotations.
  Drop them.
- Panel index numbers are inconsistent (`09` and `07` each appear twice) —
  further proof they are scaffolding, not information architecture.

## Voice rules — read before touching copy

The copy is the product here. It is doing more work than the layout.

1. **Exact counting.** "Fourth. Three names cleared." "July, in four lines."
   "Nine things, ranked. Three of them matter." If a number appears, it must be
   true and it must reconcile with every other number on the page. Off-by-one
   errors read as lies in this voice.
2. **Every claim checkable.** No invented metrics, no invented testimonials, no
   invented logos, no "10×". Missing numbers stay visibly labelled as samples.
3. **Never promise faster than the mechanism.** Turnaround is **24 hours**,
   written as "within a day" in prose and "within 24 hours" in data rows and
   spec tables. Both are live and correct — do not "unify" them, and do not
   substitute anything faster (same day, within the hour, instantly). The
   mechanism is one person writing findings by hand; a faster promise is a lie
   and it already cost eleven public days once (see the top `/ledger` entry).
4. **Admit things.** The renewal email names what broke that month. The ledger
   is a whole page of it. This is the brand's best asset; protect it.
5. **Promises bind.** The assessment follow-up email says *"This is the last email
   you'll get from us unless you reply"* — so there is no nurture sequence on
   that path, by design. The waitlist emails exist only because those people
   explicitly asked to be told.
6. **Plain, short, unhurried.** No exclamation marks, no emoji, no hype
   adjectives. Sentences can be fragments. Contractions are fine.

---

## Email implementation

Nine templates total: **eight** in `Email Set.dc.html` (A–E transactional,
F–H waitlist — H *is* the seat-offer email) plus `weekly-review-email.html`.

- **Fixed 600px body** inside a 640px desk. Table-based layout.
- **Header is the ghost mark alone, no wordmark.** Brand name lives in the
  footer.
- The mark ships as `<img src="…/ghost-mark-26-2x.png" width="26" height="26"
  alt="Service Ghost">` — **not inline SVG**, which Outlook's Word engine will
  not render. `-3x.png` is supplied for retina. Since the wordmark is gone from
  the header, the `alt` text is the only fallback — do not omit it.
- **No CSS grain, no border-radius, no box-shadow** — none survive Outlook.
- `src` must be an absolute HTTPS URL on your CDN in production.
- C and D are transactional and carry **no unsubscribe link, by design.**
- E (monthly renewal) carries a one-click cancel link. Every month. Keep it.

---

## Assets

`assets/logo/` — ghost mark in three optical cuts (`ghost-ui` for UI,
`ghost-solid` below 24px, `ghost-display` for large), each with a reversed
variant for dark panels; two lockups; favicon, apple-touch-icon, maskable-512;
plus `ghost-mark-26-2x.png` / `-3x.png` rasters for email.

`assets/fonts/` — Untitled Sans variable, roman + italic. **Trial license —
purchase before production.**

Instrument Serif and IBM Plex Mono load from Google Fonts. Commit Mono is a
paid face listed first in the mono stack; it degrades to IBM Plex Mono cleanly
if you don't license it.

**Missing assets you will need:** the 07:12 VSL film, real screenshots of the
Client Desk, a second case study, and photography for the Kendrick testimonial
on the VSL page. Naming Grow Moringa and Kendrick Henry publicly is cleared by
the client.

---

## Known gaps at handoff

1. **VSL video not shot.** `/vsl` is built around a placeholder. Script is
   final in `VSL Script.dc.html`.
2. **Kendrick photography not shot.** The named quote is cleared to publish;
   five slots are open (Kendrick packing table, portrait, VSL still, the
   operator desk, an overhead workspace). The quote can ship without a photo —
   the slot collapses.
3. **Art-direction lane not locked.** `Art Direction.dc.html` shows three lanes
   and asks for one to be chosen. Photography can't be briefed until it is.
4. **One case study.** Grow Moringa carries all the proof load.
5. **Untitled Sans is trial-licensed.** Buy it or the site is not legal to
   deploy.
6. **No backend.** No form endpoint, no scan worker, no Send action, no email
   sending, no analytics sink. See `BACKEND.md` §0 and §10.
7. **Nothing user-tested.** The seat model, the "$2 out" claim, and the
   free-assessment-then-silence promise have never been read by a real service
   business owner.
