# Fulfillment — AI Operator handout

**Role:** Ghost Agent / voice operator (Vapi + client GHL)  
**Lead:** Shadin · **Founder:** Jason  
**Stack (locked):** **Vapi + client GoHighLevel** — no Fish Audio in v1  

You make the phone Ghost book jobs into the **client’s** GHL calendar. GHL expert owns the site snapshot; you own voice.

Architecture (lead/Shadin): [`docs/plans/ghost-agent-voice-portal.md`](../plans/ghost-agent-voice-portal.md)

---

## 1. What “Agent Live” means

- Inbound / after-hours test call reaches the Ghost  
- Ghost finds or creates **contact in client GHL**  
- Ghost checks availability + **creates event on client calendar**  
- Warm/cold **transfer to human** works  
- After-hours behavior matches foundation notes  
- Prompt has no fake proof and never says “audit”

---

## 2. Phase 0 install (manual — current standard)

Do this for every B/C client until the operator portal exists.

### A. Intake from GHL expert / Shadin

- [ ] Client GHL location ready (calendar + contacts working)  
- [ ] Business name, trade, cities, hours, services  
- [ ] Main number + **transfer / CSR number**  
- [ ] After-hours policy (always answer vs overflow only)  
- [ ] Emergency / “we’ll quote on-site” pricing posture  
- [ ] Words to avoid (competitors, guarantees we don’t make)  

### B. Vapi assistant

1. [ ] Create assistant from niche template (roof / HVAC / plumb / elec)  
2. [ ] First message = shop name + clear AI disclosure  
3. [ ] System prompt = foundation notes (hours, service area, job types)  
4. [ ] Voice = Vapi-supported provider / preset (ElevenLabs, Cartesia, etc.)  
5. [ ] Enable transfer to human  

### C. Native GHL tools (critical)

In Vapi, connect the **client** GHL account (not SG sales). Attach:

| Tool | Purpose |
|------|---------|
| Get Contact | Lookup by phone — no dupes |
| Create Contact | New caller → client CRM |
| Check Availability | Open slots on **client** calendar |
| Create Event | Book the appointment |

**Mis-wire = P0 bug.** If tools point at the wrong location, stop and fix before go-live.

### D. Telephony

- [ ] Vapi number provisioned **or** client DID forwarded after-hours / always  
- [ ] Document forwarding steps for the client’s carrier  
- [ ] Test from a real cell (not only dashboard talk)  

### E. Analysis

- [ ] Structured extract on: name, phone, address/ZIP, job type, urgency, window, booked Y/N, transfer Y/N, summary  
- [ ] Success = booking tool succeeded **or** clean transfer / clear next step  

### F. Smoke + handoff

- [ ] Happy path: book test job on client calendar  
- [ ] Existing contact path: Get Contact hits  
- [ ] Transfer path  
- [ ] After-hours path  
- [ ] Tell Shadin: **Agent Live** + recording of test call  

---

## 3. Call flow you encode in the prompt

1. Greet with shop name + AI assistant disclosure.  
2. Capture: name, callback (read back), address/ZIP, job type, urgency, preferred window.  
3. Tools: Get Contact → Create if needed → Check Availability → Create Event.  
4. Confirm booking aloud; don’t claim booked if tool failed.  
5. Transfer when asked or when emergency / angry / out of scope.  
6. SMS confirm via GHL workflow if the snapshot provides it.

---

## 4. Niche prompt fence

| Allowed | Forbidden |
|---------|-----------|
| Missed calls → booked jobs | Fake case studies / fake logos |
| “We’ll quote on-site” | Guaranteed price on the phone |
| Service area cities from intake | Ghost Growth / creator CTAs |
| Job Leak / Scorecard language if relevant | “Audit,” “SOC 2,” “600+ SMBs” |

---

## 5. Daily / weekly ops

| Cadence | Do |
|---------|-----|
| Per live client | Skim failed calls / no-book rates |
| Weekly | 3 call listens; one prompt tweak max unless broken |
| Always | Log blockers to Shadin same day |

ServiceTitan: **do not** build unless Shadin/Jason assign a Titan client and mapping sheet.

---

## 6. When stuck

| Problem | Escalate to |
|---------|-------------|
| GHL calendar / OAuth / wrong location | GHL expert → Shadin |
| Prompt / voice / Vapi number | Shadin |
| Scope / SLA / client politics | Shadin → Jason |
| Carrier forwarding | Shadin (+ client) |

Do not add new voice vendors. Do not put API keys in client-facing docs or chat screenshots.
