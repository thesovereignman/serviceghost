# Lightning path — P0 cash ops (human)

**Goal:** Site live + payment + calendar + snapshot + Scorecard wedge + warm-10 + SCORECARD content path — without blocking on Hub features.

Canon: [`SERVICE-GHOST-HANDOFF.md`](SERVICE-GHOST-HANDOFF.md) · build plan P0 · [`sdr/`](sdr/) · Stripe: [`STRIPE.md`](STRIPE.md) · PostHog: [`POSTHOG.md`](POSTHOG.md)

| # | Item | Done when | Notes |
|---|------|-----------|--------|
| 1 | **Marketing site** | serviceghost.ai Job Capture pages live from this repo | Wave 0 shipped; OG card live |
| 2 | **Stripe** | Deposit + Assessment payment links usable | ✅ [`STRIPE.md`](STRIPE.md); `/checkout` wired |
| 3 | **Launch Call calendar** | Setter books in &lt;30s | ✅ https://cal.com/coolestcompanyever/service-ghost → `/book` |
| 4 | **Master GHL snapshot** | Clone into client account in one pass | **You click →** [`GHL-SNAPSHOT-RUNBOOK.md`](GHL-SNAPSHOT-RUNBOOK.md) (no HighLevel API in this env) |
| 5 | **Scorecard / Assessment** | Free 1-pager deliverable + `/assessment` form | Public `/assessment` (+ `/scorecard`); rubric [`SCORECARD-RUBRIC.md`](SCORECARD-RUBRIC.md) |
| 6 | **Warm-10** | 10 Assessment texts sent | Pack ready → [`WARM-10.md`](WARM-10.md) (you send 1:1) |
| 7 | **SCORECARD content** | YouTube/reels CTA → `/scorecard` | Film pack ready → [`CONTENT-SCORECARD-GTM.md`](CONTENT-SCORECARD-GTM.md) |
| 8 | **Canonical domain guard** | `serviceghost.co` / `www.*` always 308 to `https://serviceghost.ai` | CI: `.github/workflows/domain-canonical-guard.yml` · runbook: [`VERCEL-CUTOVER.md`](VERCEL-CUTOVER.md) |

**Exit:** ≥1 paid Job Capture / Website Launch deposit + install clock started.

**This week order:** (4) build snapshot lab → smoke + clone test → (6) send Warm-10 → (7) film hooks 1–3 from the film pack.

Do **not** block on: MotherDuck, Hub→GHL sync, Command Center live DB, Ghost Growth, Klim fonts.
