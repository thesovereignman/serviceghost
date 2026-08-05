# Vercel cutover — prospecting-hub → serviceghost

Production **serviceghost.ai** currently deploys from **prospecting-hub**. After merging consolidation PR [#7](https://github.com/thesovereignman/serviceghost/pull/7):

## Steps (Vercel dashboard)

1. Open the Vercel project that serves `serviceghost.ai`.
2. **Settings → Git** — change connected repository to `thesovereignman/serviceghost` (or add this repo and switch production branch to `main`).
3. Confirm **Root Directory** is repo root (not a monorepo subfolder).
4. Confirm **Node** = 24.x (see `package.json` engines).
5. **Env vars** — inventory from current project; mirror onto the new connection. Reference: [`.env.example`](../.env.example) (DB, auth, PostHog, Apify, Resend/Postmark, Stripe, webhooks, cron secrets).
6. Redeploy production from `serviceghost` `main`.
7. Smoke-test:
   - `https://serviceghost.ai/`
   - `https://serviceghost.ai/api/health`
   - `/login`, `/dashboard` (if using)
   - `/dealone`, `/redesign` forms
8. Confirm crons still fire (`/api/recover-stuck-jobs`, `/api/signals/run` per `vercel.json`).
9. Only then: merge archive README PRs and **GitHub Archive** `prospecting-hub`, `service-ghost`, `prospecting`.

## Domains

`vercel.json` already redirects `serviceghost.co` / `www.*` → `serviceghost.ai`. Keep those domains on the same Vercel project.
