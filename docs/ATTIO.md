# Attio = Service Ghost sales CRM

| System | Role |
|--------|------|
| **Attio** | **SG sales CRM** — pipeline, Launch Calls, Assessment deals, warm-10, founder dial outcomes |
| **GoHighLevel** | **Client OS** — site, CRM, SMS, Voice AI, calendars, reviews **in the client’s account** |

## Rules

- Do not use GHL sales location as the long-term source of truth for *our* pipeline if Attio is connected.
- Snapshot / install still happens in **client GHL**.
- Calendar booking links may live in Attio, Cal.com, or GHL — one public URL on the site (`NEXT_PUBLIC_LAUNCH_CALL_URL`).
- Composio / Attio MCP: use for CRM reads/writes when authenticated; never invent deal stages.

## Stages (minimum)

`Lead → Scorecard sent → Launch Call booked → Assessment ($999) → Won A/B/C/Concierge → Deposit → Install → Live → Retained`

Align field names with [`SERVICE-GHOST-HANDOFF.md`](SERVICE-GHOST-HANDOFF.md) § offer ladder.
