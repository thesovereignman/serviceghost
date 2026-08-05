# New Vercel project — Service Ghost

The broken deploy was **not** env/config theater — `docs/canvases/*.canvas.tsx` imported `cursor/canvas`, which Next typechecks on Vercel and fails. That is fixed in `tsconfig.json` (canvases + `omega-staging` excluded).

## Option A — Keep existing project (fastest)

Push/merge the `tsconfig` fix. Redeploy `coolcompany/serviceghost-prospecting-hub`.  
Failed deploy reference: `dpl_FPfinUzpPogUAvzepC91e8CjyPgq`

## Option B — Brand-new Vercel project (what you asked for)

Run **on your Mac** (logged into Vercel CLI as the `coolcompany` team):

```bash
cd /path/to/prospecting-hub
git pull
npm i -g vercel   # if needed

# 1) Create + link a NEW project (do NOT reuse serviceghost-prospecting-hub)
rm -rf .vercel
vercel link --yes --project serviceghost-ai --scope coolcompany
# If the project doesn't exist yet, CLI will prompt to create it — create new.

# Or explicitly:
vercel project add serviceghost-ai

# 2) Copy env vars from the old project (or set from .env.example)
# Required at runtime:
#   DATABASE_URL, APP_PASSWORD, SESSION_SECRET,
#   NEXT_PUBLIC_APP_URL, APIFY_TOKEN, APIFY_WEBHOOK_SECRET, CRON_SECRET
vercel env pull .env.local   # only works after link; or paste manually in dashboard

# Easiest: Vercel Dashboard → old project → Settings → Environment Variables
# → bulk copy into new project for Production + Preview.

# 3) Set Node
# Project Settings → General → Node.js Version → 22.x or 24.x
# (package.json currently asks for 24.x)

# 4) Deploy production
vercel --prod --yes

# 5) Point domain
# Dashboard → new project → Domains → add serviceghost.ai
# Remove domain from OLD project first if Vercel complains.
```

### GitHub connection (auto deploys)

1. Vercel → new project → **Connect Git Repository** → `thesovereignman/prospecting-hub`  
2. Old project → Settings → Git → **Disconnect** (stops double builds)  
3. Production branch: `main` (or whichever you ship)

### Minimal required env (Production)

| Var | Notes |
|-----|--------|
| `DATABASE_URL` | Supabase session mode |
| `DATABASE_URL_POOLED` | optional but recommended |
| `APP_PASSWORD` | dashboard login |
| `SESSION_SECRET` | ≥32 chars |
| `NEXT_PUBLIC_APP_URL` | `https://serviceghost.ai` |
| `APIFY_TOKEN` | Apify |
| `APIFY_WEBHOOK_SECRET` | ≥16 chars |
| `CRON_SECRET` | ≥16 chars |
| `RESEND_API_KEY` | optional |
| `NEXT_PUBLIC_POSTHOG_KEY` | optional |

Build-time: `SKIP_ENV_VALIDATION` is not required — `lib/env.ts` already relaxes during `next build`.

## Verify locally before deploy

```bash
SKIP_ENV_VALIDATION=1 npm run build
```

Must exit 0 (confirmed after canvas exclude).
