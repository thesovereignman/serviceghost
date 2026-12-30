# Hub wireframes

Static HTML + PNG. **Fixture copy only** — the Next app was not started and no live DB, SES, or GoHighLevel was touched.

| File | What |
|------|------|
| `v1-dashboard.png` | Current `/dashboard` pipeline counts |
| `v1-ops-triage.png` | Current `/ops/triage` |
| `v1-prospect-detail.png` | Current `/dashboard/prospects/[id]` (demo fixture: Precision Roofing) |
| `v1-leads.png` | Current `/dashboard/leads` “CRM” |
| `today.png` | Proposed Today / inbox |
| `pipeline.png` | Proposed deals kanban |
| `lead-detail.png` | Proposed company + timeline |
| `scorecards.png` | Proposed Path A + 3.0 queue |
| `tasks.png` | Proposed tasks (no-show setter call) |
| `settings.png` | Proposed flags / cutover |

HTML sources sit next to the PNGs. Tokens from `brand/design_handoff/README.md` (paper / ink / madder / Instrument Serif). v1 screens use the existing shadcn-ish gray chrome on purpose.

Live Hub pages were **not** screenshotted: they query production Postgres. `/dashboard/prospects/demo` is fixture-only in code but still needs a running Next + env, which this environment does not have.
