# Ghost Agent — Voice portal + ServiceTitan plan

**Status:** DRAFT plan (research-backed 2026-08-12)  
**Product:** Ghost Agent ($997 setup + $497/mo) · included month 1 on Job Capture Launch  
**Canon locks:** Client OS = **GHL (client-owned)** · SG sales CRM = Attio · Do not block P0 cash on a proprietary voice layer  
**Research sources:** [Vapi docs](https://docs.vapi.ai/llms.txt) · [Fish Audio docs](https://docs.fish.audio/llms.txt) · ServiceTitan developer program / CRM Bookings write-path · Firecrawl scrape cache under `.firecrawl/voice-research/` (local only)

---

## 1. Verdict (read this first)

| Question | Answer |
|----------|--------|
| Is this Vapi **vs** Fish? | **No longer a pure either/or.** Fish shipped a full **Agents** stack (phone, tools, webhooks, analysis). Vapi remains the stronger **orchestration + GHL-native** layer. |
| What should we ship for Ghost Agent v1? | **Vapi as the call spine** (inbound/outbound, transfers, Server URL, analysis) **+ native GHL tools** (contacts + calendar). |
| Where does Fish fit? | **Voice quality layer:** clone the shop’s receptionist / owner voice via Fish TTS; plug into Vapi as `custom-voice` (PCM bridge). Optional later: Fish Agents as a parallel lane if we want Fish-only telephony. |
| Where does ServiceTitan fit? | **Optional fulfillment connector** for Titan shops — always through **our control plane**, never as a direct Vapi/Fish “native” tool. Mid-call + post-call writes. |
| What do operators need? | A **Service Ghost Operator Portal** that provisions a client Ghost after payment — not raw vendor dashboards as the day-to-day UX. |

**Do not block Job Capture deposits on this portal.** First Ghost Agent installs can be operator-manual in Vapi while the portal is built.

---

## 2. What each vendor actually is (deep read)

### 2.1 Vapi — voice agent orchestration

Docs index: https://docs.vapi.ai/llms.txt

**Primitives**

- **Assistant** — single prompt + tools + analysis (default for Ghost Agent).
- **Squad** — multi-assistant handoffs (later: triage → booking → estimate follow-up).
- **Phone numbers** — free Vapi US DIDs, or import Twilio / Telnyx / SIP (BYO).
- **Server URL** — bidirectional: `assistant-request`, `tool-calls`, `end-of-call-report`, transcripts, hang, transfer events (not one-way webhooks).
- **Custom TTS** — `voice.provider = "custom-voice"` POSTs text to your server; you return **raw mono 16-bit PCM** at the requested sample rate. Use this to wrap Fish.
- **Call analysis** — `analysisPlan`: summary, structuredData (JSON Schema), successEvaluation.
- **Structured outputs** — reusable extraction schemas linked to assistants.

**Why Vapi is the SG spine**

1. **Native GoHighLevel tools** (dashboard OAuth): Get Contact · Create Contact · Check Availability · Create Event — maps 1:1 to canon “book into their GHL calendar.”
2. Mature telephony (inbound, outbound campaigns, warm transfer, SIP, concurrency controls).
3. Dynamic `assistant-request` (≤7.5s) → multi-tenant routing by dialed number without hard-binding one assistant forever.
4. Tool ecosystem + CLI for operators (`vapi listen` for local webhook debug).

**Gaps**

- No first-party Fish voice provider — needs custom TTS bridge.
- GHL tools are calendar/contact oriented; ServiceTitan must be custom tools on our backend.
- Vendor lock on orchestration if we don’t keep our own event bus.

### 2.2 Fish Audio — voice models + Agents platform

Docs index: https://docs.fish.audio/llms.txt

**Two products in one brand**

| Layer | What it is | SG use |
|-------|------------|--------|
| **TTS / clone / STT** | `s2.1-pro` (+ free tier), WebSocket live TTS (MessagePack), instant + trained voice models | Brand voice for Ghost |
| **Fish Agents** | Hosted agents: Builder, draft/publish, KB, webhook/client/system tools, phone numbers (Twilio inventory), warm/cold transfer, `call.ended` / `call.analyzed` webhooks, post-call data fields + criteria | Possible alternate spine |

**Fish Agents strengths**

- Best-in-class **voice clone** story for “sounds like your front desk.”
- Clean draft → publish → bind number workflow.
- Post-call analysis with typed data fields + success criteria + HMAC webhooks.
- Webhook tools with blocking / fire-and-forget / background modes.
- Web widget / React SDK for site-side “talk to Ghost” (upsell later).

**Fish Agents gaps for SG**

- **No native GHL or ServiceTitan tools** — every CRM write is our webhook.
- Phone inventory today is **US local Twilio-managed**; transfer destinations country-limited; one transfer destination per agent (today).
- Less SIP/BYO depth than Vapi for complex carrier setups.
- Rebuilding GHL booking on Fish duplicates work Vapi already ships.

### 2.3 ServiceTitan — post-talk job system of record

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

**ST Leads Integrations (product UI):** third-party lead sources map job types → BUs; office accepts on Call Booking screen. Our app should feel like a first-class lead/booking source, not a CSV dump.

---

## 3. Recommended architecture

```
Caller ──► Client DID (forward / SIP / Vapi number)
              │
              ▼
         ┌──────────── Vapi Assistant (per client) ────────────┐
         │  STT + LLM + tools                                  │
         │  Voice: Fish custom-voice bridge (cloned)           │
         │         fallback: ElevenLabs / Cartesia             │
         └──────────────┬──────────────────────────────────────┘
                        │ Server URL + tool POSTs
                        ▼
              ┌── Service Ghost Control Plane ──┐
              │  /api/voice/vapi  (events)      │
              │  /api/voice/tools/* (mid-call)  │
              │  Tenant config + secrets vault  │
              └───────┬─────────────┬───────────┘
                      │             │
                      ▼             ▼
                 Client GHL     ServiceTitan
              (always if wired) (if tenant mapped)
                      │
                      ▼
              Attio note (SG ops) + operator portal UI
```

**Principles**

1. **GHL is default system of record for booking** (canon).  
2. **ServiceTitan is additive** for shops that live in Titan — dual-write or ST-primary when client opts in.  
3. **Vendors are swappable** below our event schema (`ghost.call.ended`, `ghost.lead.qualified`, `ghost.booking.created`).  
4. **No secrets in Vapi/Fish dashboards long-term** — OAuth tokens live in our vault; tools hit our URLs.

---

## 4. Operator portal (what “our AI operators” use)

Internal app (start under `serviceghost` dashboard or thin `ops.serviceghost.ai` later). **Not** client-facing in v1.

### 4.1 Trigger

Stripe / checkout: Job Capture deposit paid **or** Ghost Agent setup paid → Attio deal stage → portal creates **Client Voice Workspace**.

### 4.2 Screens (MVP)

| Screen | Operator actions |
|--------|------------------|
| **Client list** | Status: provisioning · QA · live · paused · churn |
| **Foundation** | Trade niche, hours, service area, job types, after-hours policy, transfer number, prohibited claims |
| **Voice** | Pick template voice **or** upload clone samples → Fish model id → bind to Vapi custom-voice |
| **Telephony** | Provision/import number; forwarding instructions for client’s carrier; after-hours only vs always-answer |
| **CRM wiring** | Connect GHL location (OAuth or PIT); calendar id; pipeline/stage for new voice leads |
| **ServiceTitan** (optional) | App install link; paste tenant credentials; run **mapping wizard** (BU / job types / campaigns / zones) |
| **Prompt & KB** | Niche system prompt + FAQ PDF/pricebook lite; publish version |
| **Tools** | Toggle: create contact, check slots, book, SMS confirm, warm transfer, ST booking |
| **QA** | Scripted test calls + listen queue; go-live checklist |
| **Live ops** | Call log, recordings, structured extract, GHL/ST write status, retry failed writes |

### 4.3 Go-live checklist (per client)

- [ ] Foundation call notes ingested (partner-owned week-1 context)  
- [ ] Prompt + job types reviewed  
- [ ] Voice clone approved by owner (or stock niche voice)  
- [ ] Number rings Ghost; transfer to human works  
- [ ] GHL: contact create + calendar book smoke test  
- [ ] If ST: mapping complete + sandbox booking accepted on Call Booking screen  
- [ ] After-hours + missed-call path documented  
- [ ] Recording / consent script matches state rules  

---

## 5. Call flows (money trades)

### 5.1 Inbound / after-hours (core Ghost Agent)

1. Answer with shop name + niche greeting.  
2. Capture: name, callback number (confirm), address/ZIP, job type, urgency, preferred window, notes.  
3. **Mid-call tools**  
   - `lookup_contact` (GHL; ST by phone if wired)  
   - `check_availability` (GHL calendar and/or ST dispatch capacity)  
   - `create_booking` (GHL event **and/or** ST booking)  
   - `transfer_human` (warm when possible)  
4. Confirm what was booked; SMS confirm via GHL workflow.  
5. **Post-call:** analysis extract → idempotent write → operator alert on failure / `success=false`.

### 5.2 Missed-call text-back (phase 2)

Carrier / GHL missed-call → SMS with link **or** Vapi outbound callback campaign (voicemail detection on). Same structured extract schema.

### 5.3 Estimate follow-up (phase 2)

Outbound: “still need the estimate?” → book or tag nurture. Never invent proof.

### 5.4 Structured extract schema (shared)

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

Map this into Vapi `analysisPlan.structuredDataSchema` **and** Fish `analysis.data_fields` if we ever dual-run.

---

## 6. ServiceTitan execution detail

### 6.1 App packaging

- Register **Service Ghost Voice** (or Ghost Agent) as ST integration app.  
- Scopes up front (adding later forces tenant re-approve): CRM read/write, JPM read/write, Dispatch read, Marketing read.  
- Sandbox first; production credentials generated by client admin.

### 6.2 Onboarding wizard (portal)

1. Client installs app → we store `clientId` / `clientSecret` / tenant id (encrypted).  
2. Pull catalogs: business units, job types, campaigns, zones, hours.  
3. Operator maps SG niche job types → ST job types + default BU + default campaign (“Service Ghost Voice” / “Inbound Phone”).  
4. Smoke: create booking for test address → visible on Call Booking → accept → job appears.

### 6.3 Runtime

| Moment | Action |
|--------|--------|
| Mid-call (blocking) | Capacity check; create booking if slot confirmed |
| Mid-call (fire-and-forget) | Tag / note append |
| Post-call (`end-of-call-report` / `call.analyzed`) | Upsert customer+location; ensure booking exists; attach summary + recording URL |
| Failure | Retry queue + Slack/Attio task for operator |

### 6.4 GHL + ST together

Default policy:

- **Always** write GHL contact + note (client owns GHL).  
- **If ST connected and `booking_target` includes ST** → Bookings API.  
- Office truth for dispatch = ST when that’s their board; GHL remains marketing/SMS/site OS.

---

## 7. Fish ↔ Vapi bridge (voice quality)

1. Operator uploads 1–3 clean clips (Fish voice clone best practices).  
2. Create Fish voice model → store `reference_id` on client workspace.  
3. Deploy small service `POST /api/voice/tts/fish`:  
   - Receive Vapi `voice-request` / custom-voice payload (`text`, `sampleRate`).  
   - Stream Fish WebSocket TTS (`latency=balanced`, PCM).  
   - Respond with raw PCM.  
4. Vapi assistant `voice.fallbackPlan` → ElevenLabs/Cartesia if Fish errors.  
5. Latency budget: keep TTFA low; prefer streaming; host near us-west-2 if Vapi-centric.

**Do not** put Fish API keys in the browser.

---

## 8. Build phases (executable)

### Phase 0 — Manual fulfillment (now, unblock cash)

- Operator creates Vapi assistant from **niche templates** (roof / HVAC / plumb / elec).  
- Wire GHL tools in Vapi dashboard to **client** location.  
- Forward client main line after-hours → Vapi number.  
- Spreadsheet QA checklist.  
- **No portal required.**

### Phase 1 — Control plane MVP (2–3 subsystems)

1. DB: `voice_clients`, `voice_providers`, `call_events`, `crm_write_attempts`, `st_tenant_maps`.  
2. Routes: `POST /api/voice/vapi` (verify + handle `end-of-call-report`, `status-update`).  
3. Tools: `POST /api/voice/tools/ghl/*` wrappers (even if Vapi native GHL is used, keep our mirror for logging).  
4. Operator UI: client create + paste Vapi assistant/phone ids + go-live flags.  
5. Attio: log Ghost Agent live date.

### Phase 2 — Provisioning automation

- API create assistant + phone from templates.  
- `assistant-request` multi-tenant router by `phoneNumberId`.  
- Fish clone + custom-voice endpoint.  
- Prompt versioning + publish.

### Phase 3 — ServiceTitan connector

- ST app + OAuth token cache.  
- Mapping wizard.  
- Mid-call capacity + Bookings tool.  
- Post-call reconcile + retry worker.

### Phase 4 — Outbound + Concierge

- Missed-call / estimate follow-up campaigns (Vapi outbound).  
- Squad: intake → financing/membership specialist (optional).  
- Client-facing listen portal (Concierge tier).

---

## 9. Decision matrix (freeze these)

| Decision | Choice | Revisit when |
|----------|--------|--------------|
| Call spine v1 | **Vapi** | Fish Agents gains native GHL + SIP parity |
| Voice timbre | **Fish custom-voice** (clone) + fallback | Latency or cost pain |
| Default booking OS | **Client GHL** | — (canon) |
| ST | Optional connector via our tools | First Titan client closes |
| Portal host | `serviceghost` dashboard `/ops/voice` first | Volume > ops pain |
| Recording retention | Match client contract + state law; default 30–90d | Enterprise asks |
| Human transfer | Warm when carrier allows; else cold + SMS context | — |

---

## 10. Risks & fences

- **Latency:** custom TTS adds a hop — measure voice-to-voice; fall back fast.  
- **ST ID hell:** never hard-code BU/job type/campaign; mapping wizard is mandatory.  
- **Duplicate customers:** always search by phone before create (GHL + ST).  
- **Hallucinated bookings:** tools must return speakable confirmation ids; success criteria fail if tool didn’t succeed.  
- **Compliance:** disclosure (“AI assistant for {Company}”), recording consent where required, TCPA on outbound.  
- **Canon fence:** do not put Ghost Growth / creator CTAs on trade phone agents.  
- **Cash fence:** portal work must not delay Job Capture installs — Phase 0 manual is allowed.

---

## 11. Immediate next actions

1. **Founder pick:** confirm Vapi-spine + Fish-voice (this plan) vs Fish-Agents-only experiment.  
2. Open Vapi + Fish org accounts under Coolest Company; store keys in Vercel/vault (not git).  
3. Draft 4 niche system prompts + extract schema in repo (`omega/05_Plans/ghost-agent-prompts/` — follow-up PR).  
4. Build Phase 0 template assistant; smoke with one Tampa HVAC friendly.  
5. Start ST developer app registration (sandbox) in parallel — long pole for Titan clients.  
6. Spec OpenAPI for `/api/voice/*` before UI polish.

---

## 12. Doc links (canonical vendor pages)

**Vapi:** Introduction · Phone · Server URL / events · Custom tools · GoHighLevel · Custom TTS · Call analysis · Structured outputs · Warm transfer · Outbound campaigns  

**Fish:** Capabilities · Models/pricing · Voice cloning · Realtime streaming · Agents overview · Webhook tools · Phone numbers · Inbound · Transfers · Post-call analysis · Webhooks  

**ServiceTitan:** Developer portal · CRM Bookings · Customers/Locations · Dispatch capacity · Marketing campaigns · Help: Leads Integrations overview  

---

*Plan authored 2026-08-12 from live vendor docs. Implementation PRs should link back here and update Status → CANON when founder approves §9.*
