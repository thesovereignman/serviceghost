# Wave 0 deferred screens — status

Canon specs live in `brand/design_handoff/designs/`. Production rebuilds are native Next.js routes (do not port `.dc.html` / `support.js`).

| Spec | Route | Status |
|------|-------|--------|
| Landing Page | `/` | Shipped |
| Pricing Page | `/pricing` | Shipped |
| Free Assessment Page | `/assessment` (+ `/scorecard` redirect) | Shipped |
| About and Utility | `/about`, legal | Shipped |
| Case Study | `/work/grow-moringa` | Shipped |
| VSL Page | `/vsl` | Scaffold — placeholder player, timed CTA reveal |
| Checkout | `/checkout` | Scaffold — noindex; needs `NEXT_PUBLIC_STRIPE_CHECKOUT_URL` |
| Capacity and Waitlist | `/waitlist` | Scaffold — 4 seats/week; `?state=full\|confirm` previews |
| The Ledger | `/ledger` | Scaffold — Grow Moringa + “us” only (no unverified comps) |
| Operator Desk | `/ops` | Scaffold — Attio/GHL until native UI |
| Operator Triage | `/ops/triage` | Scaffold |
| Client Desk | `/client` | Scaffold |

## Still founder / Lightning

- Stripe Payment Link → env for `/checkout`
- Calendar / Launch Call URL
- Real VSL film asset (player is placeholder)
- Live seat count (today: constants on `/waitlist`)
- GitHub Archive of superseded repos
