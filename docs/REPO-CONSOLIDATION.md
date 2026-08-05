# Repo consolidation (2026-08-05)

## Sources (clean import — no git history merge)

| Source | What moved |
|--------|------------|
| `prospecting-hub` @ main | HOT Next.js app, components, lib, db, docs, configs |
| `service-ghost` | `omega/` (strategy), `brand/design_handoff/`, research, axon |
| This repo (pre-merge) | Senior-care kit → `research/verticals/senior-care/` |

## Explicitly excluded

- Old fake SaaS marketing site that lived in this repo pre-merge  
- Klim Untitled trial font packs  
- Raw Cursor chat JSON (`cursor_chat_serviceghost_ai_marketing_audit.json`) — distilled in markdown already  
- Older brand kits: `Service Ghost Branding/`, `service-ghost-handoff/`, zips (except social exports)  
- Hub `omega-staging/` mirror (redundant with `omega/`)

## Vercel cutover

Production was on **prospecting-hub**. Point the `serviceghost.ai` Vercel project at **this** repo (`serviceghost`), same env vars, redeploy, smoke-test, then archive hub.

## Archives

After cutover: GitHub-archive `prospecting-hub`, `service-ghost`, and the empty `prospecting` stub.

See also: [VERCEL-CUTOVER.md](VERCEL-CUTOVER.md).
