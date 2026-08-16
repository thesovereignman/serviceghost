# Ghost Agent — Voice portal + ServiceTitan plan

**Status:** CANON direction (founder 2026-08-12) — **all-in Vapi + GHL**  
**Product:** Ghost Agent ($997 setup + $497/mo) · included month 1 on Job Capture Launch  
**Canon locks:** Client OS = **GHL (client-owned)** · SG sales CRM = **GHL sales location** (Attio deprecated) · Do not block P0 cash on a proprietary voice layer  
**Research sources:** [Vapi docs](https://docs.vapi.ai/llms.txt) · ServiceTitan developer program / CRM Bookings write-path · (Fish Audio parked — see §13)

---

## 1. Verdict (read this first)

| Question | Answer |
|----------|--------|
| Voice platform? | **Vapi only** for Ghost Agent v1+. |
| Booking / CRM? | **Client GoHighLevel** via Vapi’s **native GHL tools** (contacts + calendar). |
| Where does Fish Audio fit? | **Out of scope for now.** Parked for a later voice-quality review (§13). Use Vapi-supported voices (e.g. ElevenLabs / Cartesia / presets). |
| Where does ServiceTitan fit? | **Optional** fulfillment connector for Titan shops — through **our control plane**, not as a Vapi-native tool. Mid-call + post-call writes. |
| What do operators need? | A **Service Ghost Operator Portal** that provisions a client Ghost after payment — Vapi + GHL first-class; ST optional. |

**Do not block Job Capture deposits on this portal.** First Ghost Agent installs can be operator-manual in Vapi while the portal is built.

---

## 2. Vapi + GHL (deep read)

Docs index: https://docs.vapi.ai/llms.txt  
GHL integration: https://docs.vapi.ai/tools/go-high-level

### 2.1 Vapi primitives we use

- **Assistant** — single prompt + tools + analysis (default for Ghost Agent).
- **Squad** — multi-assistant handoffs (later: triage → booking → estimate follow-up).
- **Phone numbers** — free Vapi US DIDs, or import Twilio / Telnyx / SIP (BYO).
- **Server URL** — bidirectional: `assistant-request`, `tool-calls`, `end-of-call-report`, transcripts, hang, transfer events.
- **Voice** — Vapi Model Intelligence presets or dashboard voice providers (**ElevenLabs / Cartesia / etc.**). No custom TTS bridge in v1.
- **Call analysis** — `analysisPlan`: summary, structuredData (JSON Schema), successEvaluation.
- **Structured outputs** — reusable extraction schemas linked to assistants.
- **Warm transfer** — hand off to owner / CSR when needed.

### 2.2 Native GoHighLevel tools (core fulfillment)

Connect the **client’s** GHL account in Vapi (OAuth). Attach to each assistant:

| Tool | Job |
|------|-----|
| **Get Contact** | Lookup by phone — avoid duplicate leads |
| **Create Contact** | New caller → contact in client location |
| **Check Availability** | Open slots on the client’s GHL calendar |
| **Create Event** | Book the appointment on that calendar |

This matches canon: *“answers the phone … books your calendar in GHL … lives in your account.”*

**Operator rule:** always wire tools to the **client sub-account**, never SG’s sales location.

### 2.3 Why this stack (and not Fish)

1. GHL is already the Job Capture client OS — Vapi speaks it natively.  
2. One vendor for telephony + tools + analysis → faster Phase 0 installs.  
3. Fish Agents would force custom webhooks for every GHL write (duplicate work).  
4. Voice clone / alternate TTS can be revisited later without redoing the GHL path.

### 2.4 Gaps we still own

- ServiceTitan must be **custom tools** on our backend.  
- Keep our own event bus so we’re not locked into Vapi’s dashboard as the only source of truth.  
- GHL tools cover contact + calendar — pipeline tags / SMS confirm still via GHL workflows or our Server URL handlers.

---

## 3. ServiceTitan — post-talk job system (optional)

Auth: OAuth 2.0 **client-credentials** + required **`ST-App-Key`** header; each customer installs our app and grants scopes (sandbox `-integration` hosts → production).

**Modules that matter for Ghost**

| Module | Role |
|--------|------|
| CRM (`crm/v2`) | Customers, contacts, locations, **bookings**, tags, leads |
| JPM (`jpm/v2`) | Jobs, job types, appointments |
| Dispatch (`dispatch/v2`) | Capacity, arrival windows, zones, hours |
| Marketing | Campaigns / attribution (required FK on jobs) |

**Write-path (ordered)**

1. Discover tenant config → `businessUnitId`, `jobTypeId`, `campaignId`, zones/hours.  
2. Lookup customer by phone → create if missing.  
3. Resolve/create **service location** (jobs hang on location, not just customer).  
4. Check real capacity (don’t invent slots).  
5. Prefer **`POST …/crm/v2/tenant/{id}/bookings`** for inbound intake (lands in Call Booking queue with tenant rules) over raw job create when possible.  
6. If full book: create job + appointment with all required FKs.

**Eventing:** V2 webhooks partial — treat as best-effort; keep `modifiedOnOrAfter` polling as source of truth.

---

## 4. Recommended architecture

```
Caller ──► Client DID (forward / SIP / Vapi number)
              │
              ▼
         ┌──────────── Vapi Assistant (per client) ────────────┐
         │  STT + LLM + Vapi-supported voice                   │
         │  Native GHL tools: contact + availability + event   │
         │  transferCall → owner / CSR                         │
         └──────────────┬──────────────────────────────────────┘
                        │ Server URL + (optional) custom tool POSTs
                        ▼
              ┌── Service Ghost Control Plane ──┐
              │  /api/voice/vapi  (events)      │
              │  /api/voice/tools/st/* (opt)    │
              │  Tenant config + secrets vault  │
              └───────┬─────────────┬───────────┘
                      │             │
                      ▼             ▼
                 Client GHL     ServiceTitan
              (always if wired) (if tenant mapped)
                      │
                      ▼
              GHL sales note (SG ops) + operator portal UI
```

**Principles**

1. **GHL is default system of record for booking** (canon).  
2. **ServiceTitan is additive** for shops that live in Titan — dual-write or ST-primary when client opts in.  
3. **Normalize vendor events** into our schema (`ghost.call.ended`, `ghost.lead.qualified`, `ghost.booking.created`).  
4. **GHL OAuth** lives in Vapi for native tools; ST secrets live in our vault. Prefer tool traffic we can log.

---

## 5. Operator portal (what “our AI operators” use)

Internal app (start under `serviceghost` dashboard or thin `ops.serviceghost.ai` later). **Not** client-facing in v1.

### 5.1 Trigger

Stripe / checkout: Job Capture deposit paid **or** Ghost Agent setup paid → GHL sales opportunity stage → portal creates **Client Voice Workspace**.

### 5.2 Screens (MVP)

| Screen | Operator actions |
|--------|------------------|
| **Client list** | Status: provisioning · QA · live · paused · churn |
| **Foundation** | Trade niche, hours, service area, job types, after-hours policy, transfer number, prohibited claims |
| **Voice** | Pick Vapi voice / Model Intelligence preset per niche (no custom clone pipeline in v1) |
| **Telephony** | Provision/import number; forwarding instructions for client’s carrier; after-hours only vs always-answer |
| **GHL wiring** | Connect **client** location in Vapi; calendar id; pipeline/stage or tags for new voice leads |
| **ServiceTitan** (optional) | App install link; paste tenant credentials; run **mapping wizard** (BU / job types / campaigns / zones) |
| **Prompt & KB** | Niche system prompt + FAQ PDF/pricebook lite; publish version |
| **Tools** | Toggle: GHL get/create contact, check slots, create event, warm transfer, ST booking |
| **QA** | Scripted test calls + listen queue; go-live checklist |
| **Live ops** | Call log, recordings, structured extract, GHL/ST write status, retry failed writes |

### 5.3 Go-live checklist (per client)

- [ ] Foundation call notes ingested (partner-owned week-1 context)  
- [ ] Prompt + job types reviewed  
- [ ] Vapi voice + first message approved  
- [ ] Number rings Ghost; transfer to human works  
- [ ] **GHL:** Get Contact / Create Contact / Check Availability / Create Event smoke test on **client** calendar  
- [ ] If ST: mapping complete + sandbox booking accepted on Call Booking screen  
- [ ] After-hours + missed-call path documented  
- [ ] Recording / consent script matches state rules  

---

## 6. Call flows (money trades)

### 6.1 Inbound / after-hours (core Ghost Agent)

1. Answer with shop name + niche greeting.  
2. Capture: name, callback number (confirm), address/ZIP, job type, urgency, preferred window, notes.  
3. **Mid-call (Vapi GHL tools)**  
   - Get Contact → Create Contact if needed  
   - Check Availability → Create Event  
   - `transferCall` when caller needs a human  
4. Confirm what was booked; SMS confirm via GHL workflow.  
5. **Post-call:** `end-of-call-report` + analysis extract → our control plane → idempotent logging / ST write if wired → operator alert on failure.

### 6.2 Missed-call text-back (phase 2)

Carrier / GHL missed-call → SMS with link **or** Vapi outbound callback campaign (voicemail detection on). Same structured extract schema.

### 6.3 Estimate follow-up (phase 2)

Outbound: “still need the estimate?” → book or tag nurture. Never invent proof.

### 6.4 Structured extract schema

```json
{
  "caller_name": "string",
  "callback_phone": "e164",
  "address": "string",
  "city": "string",
  "postal": "string",
  "job_type": "enum:roof_leak|hvac_no_cool|plumb_leak|electrical|other",
  "urgency": "enum:emergency|same_day|this_week|flexible",
  "preferred_window_start": "iso8601|null",
  "preferred_window_end": "iso8601|null",
  "is_existing_customer": "boolean|null",
  "booking_created": "boolean",
  "booking_target": "enum:ghl|servicetitan|both|none",
  "transfer_occurred": "boolean",
  "summary": "string"
}
```

Map into Vapi `analysisPlan.structuredDataSchema` / structured outputs.

---

## 7. ServiceTitan execution detail

### 7.1 App packaging

- Register **Service Ghost Voice** (or Ghost Agent) as ST integration app.  
- Scopes up front (adding later forces tenant re-approve): CRM read/write, JPM read/write, Dispatch read, Marketing read.  
- Sandbox first; production credentials generated by client admin.

### 7.2 Onboarding wizard (portal)

1. Client installs app → we store `clientId` / `clientSecret` / tenant id (encrypted).  
2. Pull catalogs: business units, job types, campaigns, zones, hours.  
3. Operator maps SG niche job types → ST job types + default BU + default campaign (“Service Ghost Voice” / “Inbound Phone”).  
4. Smoke: create booking for test address → visible on Call Booking → accept → job appears.

### 7.3 Runtime

| Moment | Action |
|--------|--------|
| Mid-call (blocking custom tool) | Capacity check; create booking if slot confirmed |
| Mid-call (async) | Tag / note append |
| Post-call (`end-of-call-report`) | Upsert customer+location; ensure booking exists; attach summary + recording URL |
| Failure | Retry queue + Slack/GHL sales task for operator |

### 7.4 GHL + ST together

- **Always** write GHL contact + calendar event when Ghost books (client owns GHL).  
- **If ST connected** → Bookings API in addition (or ST-primary for dispatch shops).  
- Office truth for dispatch = ST when that’s their board; GHL remains marketing/SMS/site OS.

---

## 8. Build phases (executable)

### Phase 0 — Manual fulfillment (now, unblock cash)

- Operator creates Vapi assistant from **niche templates** (roof / HVAC / plumb / elec).  
- Connect **client** GHL in Vapi; attach Get/Create Contact + Check Availability + Create Event.  
- Pick a Vapi-supported voice; set transfer number.  
- Forward client main line after-hours → Vapi number.  
- Spreadsheet QA checklist.  
- **No portal required.**

### Phase 1 — Control plane MVP

1. DB: `voice_clients`, `call_events`, `crm_write_attempts`, `st_tenant_maps`.  
2. Routes: `POST /api/voice/vapi` (verify + handle `end-of-call-report`, `status-update`).  
3. Operator UI: client create + paste Vapi assistant/phone ids + GHL calendar id + go-live flags.  
4. GHL sales: log Ghost Agent live date.

### Phase 2 — Provisioning automation

- API create assistant + phone from templates.  
- `assistant-request` multi-tenant router by `phoneNumberId`.  
- Attach GHL tool ids programmatically where API allows.  
- Prompt versioning + publish.

### Phase 3 — ServiceTitan connector

- ST app + OAuth token cache.  
- Mapping wizard.  
- Mid-call capacity + Bookings custom tool.  
- Post-call reconcile + retry worker.

### Phase 4 — Outbound + Concierge

- Missed-call / estimate follow-up campaigns (Vapi outbound).  
- Squad: intake → specialist (optional).  
- Client-facing listen portal (Concierge tier).

---

## 9. Decision matrix (frozen)

| Decision | Choice | Revisit when |
|----------|--------|--------------|
| Call spine | **Vapi** | — |
| Voice timbre | **Vapi-supported providers** (ElevenLabs / Cartesia / presets) | Later voice-quality review (§13) |
| Booking / CRM | **Client GHL** via native Vapi GHL tools | — (canon) |
| Fish Audio | **Deferred** | Explicit later review |
| ST | Optional connector via our tools | First Titan client closes |
| Portal host | `serviceghost` dashboard `/ops/voice` first | Volume > ops pain |
| Recording retention | Match client contract + state law; default 30–90d | Enterprise asks |
| Human transfer | Warm when carrier allows; else cold + SMS context | — |

---

## 10. Risks & fences

- **GHL mis-wiring:** tools pointed at SG sales location instead of client — checklist gate.  
- **ST ID hell:** never hard-code BU/job type/campaign; mapping wizard is mandatory.  
- **Duplicate customers:** always Get Contact by phone before Create.  
- **Hallucinated bookings:** Create Event must succeed before agent claims “you’re booked”; success criteria fail otherwise.  
- **Compliance:** disclosure (“AI assistant for {Company}”), recording consent where required, TCPA on outbound.  
- **Canon fence:** no Ghost Growth / creator CTAs on trade phone agents.  
- **Cash fence:** portal work must not delay Job Capture installs — Phase 0 manual is allowed.

---

## 11. Immediate next actions

1. Open **Vapi** org under Coolest Company; store API key in vault (not git).  
2. Draft 4 niche system prompts + extract schema (`omega/05_Plans/ghost-agent-prompts/` — follow-up PR).  
3. Phase 0: one template assistant + **client GHL** tools; smoke with a friendly Tampa trade.  
4. Document GHL OAuth + calendar pick steps for operators (runbook).  
5. Start ST developer app registration (sandbox) in parallel — long pole for Titan clients.  
6. Spec OpenAPI for `/api/voice/*` before UI polish.

---

## 12. Doc links

**Vapi:** Introduction · Phone · Server URL / events · Custom tools · **GoHighLevel** · Call analysis · Structured outputs · Warm transfer · Outbound campaigns · Voice providers / Model Intelligence  

**ServiceTitan:** Developer portal · CRM Bookings · Customers/Locations · Dispatch capacity · Marketing campaigns · Help: Leads Integrations overview  

---

## 13. Parked — Fish Audio (later review only)

Fish Audio (TTS/clone + Fish Agents) was evaluated 2026-08-12 and **explicitly deferred**. Do not build custom-voice bridges, Fish phone numbers, or Fish webhook CRM paths for Ghost Agent until a dedicated review.

Reopen only if: voice clone quality becomes a sales blocker, or Vapi GHL path is insufficient and we want an alternate spine. Research notes remain in local `.firecrawl/voice-research/` (not required to ship).

---

*Direction locked 2026-08-12: all-in Vapi + GHL. Implementation PRs link here.*
