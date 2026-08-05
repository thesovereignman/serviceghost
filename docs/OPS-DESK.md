# Operator Desk + Client Desk

Brand specs (reference only — rebuild natively, do not port `support.js`):

| Surface | Spec |
|---------|------|
| Operator Desk | `brand/design_handoff/designs/Operator Desk.dc.html` |
| Operator Triage | `brand/design_handoff/designs/Operator Triage.dc.html` |
| Client Desk | `brand/design_handoff/designs/Client Desk.dc.html` |

## In this repo (scaffolding)

| Route | Role |
|-------|------|
| `/ops` | Operator entry (password dashboard shell) |
| `/ops/triage` | Triage queue stub |
| `/client` | Client Desk stub (post-purchase portal) |

Full UI ships after Lightning path cash (P0). Until then stubs point operators to GHL + Attio + this rubric pack.

## Backend notes

See `brand/design_handoff/BACKEND.md` for desk data shapes. Prefer Attio for SG sales objects; GHL for client-owned runtime.
