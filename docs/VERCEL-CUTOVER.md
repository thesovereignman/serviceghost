# Vercel cutover — COMPLETE

**Status:** Done (2026-08-05). Production **serviceghost.ai** deploys from **`thesovereignman/serviceghost`** `main`.

Vercel project name is still **`prospectinghub`** (historical) — that project’s Production alias is `serviceghost.ai`. Do not point the domain at the separate unused `serviceghost` Vercel project unless intentionally migrating the project shell.

Former host repo: `prospecting-hub` (README redirect only — GitHub-Archive when ready).

## Verified smoke

| Check | Result |
|-------|--------|
| `https://serviceghost.ai/` | 200 |
| `https://serviceghost.ai/api/health` | 200 |
| `https://serviceghost.ai/opengraph-image` | 200 |

## Historical steps (already executed)

1. Connected Vercel project for `serviceghost.ai` → `thesovereignman/serviceghost`
2. Root directory = repo root; Node **24.x**
3. Env vars mirrored from former hub project (see [`.env.example`](../.env.example))
4. Redeployed production from `serviceghost` `main`
5. Confirmed PostHog / Resend / auth / crons on the new connection

## Domains

Public canonical host is **`serviceghost.ai`**.

`serviceghost.co`, `www.serviceghost.co`, and `www.serviceghost.ai` **308 to `https://serviceghost.ai`** (path + query kept).

**Source of truth (live now):** Vercel project `prospectinghub` domain records with `redirect=serviceghost.ai` / `308`. Do **not** `vercel alias set` `.co` onto a specific deployment — that pinned `.co/` to a 20-day-old production build (`dpl_ABy8L1jtFUoMvfR4upb2HQfbdB1V`) and served the old “Marketing on autopilot” homepage while inner paths still redirected.

**In-repo belt-and-suspenders** (in case a domain redirect is removed):

- `vercel.json` — host redirects. **Must include `source: "/"`** as well as `/:path*` (`/:path*` does not match the homepage).
- `proxy.ts` — same alias allowlist, 308 to apex.

Keep `.co` on this same project. Do not point it at the unused Vercel project named `serviceghost`.

## Still open (founder)

GitHub-Archive `prospecting-hub`, `service-ghost`, and `prospecting` (README redirects already live; API archive needs owner).
