# Wave 0 deferred screens — status

Canon specs live in `brand/design_handoff/designs/`. Production rebuilds are native Next.js routes (do not port `.dc.html` / `support.js`).

| Spec | Route | Status |
|------|-------|--------|
| Landing Page | `/` | Shipped |
| Pricing Page | `/pricing` | Shipped |
| Free Assessment Page | `/assessment` (+ `/scorecard` redirect) | Shipped |
| About and Utility | `/about`, legal | Shipped |
| Case Study | `/work/grow-moringa` | Shipped |
| VSL Page | `/vsl` | Scaffold — placeholder player, timed CTA reveal (paid traffic) |
| Pre–Launch Call letter | `/before-the-call` (`/watch`) | Live page + shoot script; film URL via `NEXT_PUBLIC_PRECALL_VSL_URL` |
| Checkout | `/checkout` | Live — Stripe deposit Payment Link |
| Capacity and Waitlist | `/waitlist` | Scaffold — 4 seats/week; `?state=full\|confirm` previews |
| The Ledger | `/ledger` | Scaffold — Grow Moringa + “us” only (no unverified comps) |
| Operator Desk | `/ops` | Scaffold — GHL sales + Hub until native UI |
| Operator Triage | `/ops/triage` | Scaffold |
| Client Desk | `/client` | Scaffold |
| Book / Launch Call | `/book` | Live — Cal.com embed |

## Still founder / Lightning

- Master GHL snapshot
- Warm-10 + SCORECARD content
- Real VSL film asset (player is placeholder)
- Live seat count (today: constants on `/waitlist`)
- GitHub Archive of superseded repos (`prospecting-hub`, `service-ghost`, `prospecting`)
- Seed `ghostgrowth` README (cloud bot lacks push)
