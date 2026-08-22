# Fulfillment / Ops Lead playbook — Shadin

**Role:** Lead Service Ghost fulfillment & ops  
**Reports to:** Jason (direct)  
**Your pod includes:** GHL expert(s) + AI operator(s)  
**You do not:** Own cold dial / Launch Call setting (that’s **Jeth**, via Benjamin’s BPO)

Issue to specialists:

- GHL: [`FULFILLMENT-GHL-EXPERT.md`](./FULFILLMENT-GHL-EXPERT.md)  
- Voice / AI: [`FULFILLMENT-AI-OPERATOR.md`](./FULFILLMENT-AI-OPERATOR.md)

---

## 1. Mission

Turn **Won + Deposit Paid** into **Live** installs:

1. Client GHL snapshot branded and live (≤**72 business hours** from intake + access).  
2. Ghost Agent on phones (Vapi + **client** GHL calendar/tools) when SKU is B or C.  
3. Day-7 / Day-30 check-ins so month-2 Ghost Agent MRR sticks.

**Capacity:** Max **4 installs / week**. Protect quality over speed theater.

---

## 2. Fulfillment path (Assess → Optimize → Automate)

| Stage | Who | Done when |
|-------|-----|-----------|
| Intake / foundation notes | Partner or you | Hours, services, cities, phone, brand, job types, after-hours rules |
| **GHL install** | GHL expert | Snapshot cloned, domain, forms, SMS, calendar smoke pass |
| **Ghost Agent** | AI operator | Vapi assistant live, GHL tools on **client** location, transfer works |
| QA + handoff | You | Client approval; GHL sales stage → Live; Day-7 booked |

Never skip Optimize (hours, job types, who answers) before wiring the agent.

---

## 3. SKU → work order

| Won as | GHL site | Ghost Agent (Vapi) | Notes |
|--------|----------|--------------------|-------|
| **C — Job Capture $4,997** | Yes (72h) | Yes + month 1 included | Full package |
| **A — Website $1,997** | Yes | No (upsell later) | Site-only |
| **B — Ghost Agent $997+$497/mo** | Light / existing OK | Yes | Phones focus |
| Assessment $999 | Scorecard deliverable | No install yet | Maps A/B/C before build |

Deposit (C): https://buy.stripe.com/28E00k6sebmo19Q8Z633W00 — confirm paid before heavy build.

---

## 4. Systems map (memorize)

| System | Use |
|--------|-----|
| **Client GHL** | Site, CRM, SMS, calendars, workflows — **they own it** |
| **Vapi** | Ghost Agent voice (all-in for v1) |
| **GHL sales** | SG sales stages (Deposit → Installing → Live) — update when you ship |
| **Cal.com** | Launch Call is sales; client estimate calendars live in **their** GHL |
| ServiceTitan | Optional later — only if Jason assigns a Titan client |

**Fence:** Do not put Ghost Agent tools on Service Ghost’s sales GHL location. Always the **client sub-account**.

---

## 5. Your weekly ops with Jason

Bring:

1. Install pipeline: Deposit → Installing → Live (count + names)  
2. SLA breaches (anything past 72 business hours) + reason  
3. Ghost Agent: live / QA / blocked  
4. One process fix (snapshot, prompt, QA)  
5. Blockers needing Jason (access, domain, payment)

You speak with Jason **direct** on fulfillment. SDR coaching is not your meeting.

---

## 6. QA gates (you sign off)

### Site live

- [ ] Mobile click-to-call works  
- [ ] Form → contact + notify  
- [ ] Missed-call text-back ON  
- [ ] Domain or approved temp URL  
- [ ] Client “looks like us” approval  

### Agent live (B/C)

- [ ] Test call books **client** GHL calendar  
- [ ] Contact created/found in client GHL  
- [ ] Transfer to human works  
- [ ] After-hours behavior matches foundation notes  
- [ ] No fake proof / no “audit” language in prompts  

---

## 7. Escalation

Same day to Jason if:

- Client access blocked &gt;24h  
- SLA will miss 72h  
- Scope creep (custom app, multi-location portal)  
- Carrier / number forwarding stuck  
- Anything that needs a price or contract change  

---

## 8. Deep links (you + leads on your team)

- Snapshot runbook: [`docs/GHL-SNAPSHOT-RUNBOOK.md`](../GHL-SNAPSHOT-RUNBOOK.md)  
- Install checklist: [`omega/05_Plans/GHL-INSTALL-CHECKLIST.md`](../../omega/05_Plans/GHL-INSTALL-CHECKLIST.md)  
- Voice architecture: [`docs/plans/ghost-agent-voice-portal.md`](../plans/ghost-agent-voice-portal.md)  
- Stripe: [`docs/STRIPE.md`](../STRIPE.md)
