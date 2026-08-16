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
| `/team` · `/team/[slug]` | **Shareable role handouts** (noindex) — Benjamin, setters, Shadin, GHL, AI |

**Portal status (2026-08-16):** No full Operator Desk UI yet. **SG sales CRM = GHL sales location** (Attio deprecated). Hub scrapes → Gold/Silver sync into sales GHL for Jeth. Client Desk `/client` scaffold. Ghost Agent operator portal planned — Phase 0 manual Vapi. `/team` = shareable handouts.

Full Operator Desk UI ships after Lightning path cash (P0). Until then stubs point operators to GHL sales + client GHL + this rubric pack + `/team` handouts.

## Backend notes

See `brand/design_handoff/BACKEND.md` for desk data shapes. Prefer GHL **sales location** for SG sales objects; client GHL for installs/runtime.
