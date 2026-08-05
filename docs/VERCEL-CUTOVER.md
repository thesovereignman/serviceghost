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

`vercel.json` redirects `serviceghost.co` / `www.*` → `serviceghost.ai`. Keep those domains on the same Vercel project.

## Still open (founder)

GitHub-Archive `prospecting-hub`, `service-ghost`, and `prospecting` (README redirects already live; API archive needs owner).
