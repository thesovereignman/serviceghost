# Neurosymbolic AI for Service Ghost — Synthesis

Research date: 2026-08-01  
Sources: `raw/neurosymbolic-paper-catalog.md` (13 primary papers ingested + industry/program links)  
Audience: Internal architecture and product strategy. Not customer-facing language.  
**Imported:** 2026-08-16 from archived `thesovereignman/service-ghost` PR #1 (cloud agent [`bc-bedaafeb-b43d-42b0-bfa6-1ddcda83379f`](https://cursor.com/agents/bc-bedaafeb-b43d-42b0-bfa6-1ddcda83379f)).

## Verdict

Neurosymbolic AI is the right *internal* name for what Service Ghost already sketched as persistent strategic memory: neural systems interpret messy world data; symbolic systems hold enforceable business truth; retrieval and meta-control decide what may be believed, said, spent, or published.

The 2020–2026 literature strongly supports that split. It also warns that most published work under-invests in explainability, trustworthiness, and meta-cognition—the exact layers owners will judge SG on (“does it remember correctly?” / “why this action?” / “can I lock this?”).

Public positioning should still avoid the term. Owners buy continuity, judgment, and booked jobs—not ontology.

## What the literature converges on

1. **Hybrid is not optional for trustworthy agents.** Garcez & Lamb (“3rd Wave”) and the LLM×NeSy surveys argue pure scale does not buy reliable out-of-distribution reasoning, permissions, or accountability. Kahneman’s System 1/2 mapping is the recurring metaphor: fast perception vs deliberate rule use.

2. **Representation is the product.** Before clever learning, decide what is a fact, a rule, an inference, an unknown, and an experience. KG surveys (DeLong et al.) and agent-memory surveys (Yang et al.; arXiv:2603.07670) agree graphs beat flat vectors for relations, time, hierarchy, and inspectable retrieval paths.

3. **LLMs are best as interfaces and proposers, not sole governors.** Yang et al. (2025) organize useful patterns as Symbolic→LLM, LLM→Symbolic, and LLM+Symbolic. Cunnington et al. (NeSyGPT) show foundation models can ground raw inputs into symbols while symbolic programs keep formal guarantees—and warn that end-to-end symbol grounding is unsafe/unscalable.

4. **Memory needs a write–manage–read policy, not a bigger context window.** Agent-memory surveys formalize filtering, contradiction handling, forgetting, privacy, and evolution. This matches SG’s existing memory-write fields: source, expiry, fact vs inference, confidence, approval, sensitivity, supersession.

5. **Open-world uncertainty must be first-class.** IBM LNNs maintain truth *bounds* and distinguish unknown from false—directly useful when a plumber’s service area, financing, or warranty claim is incomplete.

6. **Meta-cognition is the gap SG can own in product.** Colelough & Regli find only ~5% of NeSy papers address systems that monitor/adjust their own reasoning. SG’s “What Service Ghost believes” surface is not a nice-to-have UI; it is the missing research category made product.

7. **Embodied agent + NAI backend is a recurring product shape.** Jaldi et al. (*Education in the Era of Neurosymbolic AI*, arXiv:2411.12763)—contributor-supplied—put a pedagogical agent in front of KG + LLM + RAG + pedagogical frameworks. Transfer to SG: Ghost is the companion interface; the business graph, rules, and evidence ledger are the back-end. Their preliminaries also echo SG build order: persona/likeness and RAG over a curated graph beat zero-shot generation; explicit strategy beats hoping the model “just knows.”

## Recommended SG neurosymbolic stack (internal)

```text
Neural layer (System 1)
  calls · website · reviews · photos · SMS · CRM crumbs
           │
           ▼
Grounding (LLM / foundation models)
  extract candidate entities, claims, intents, assets
           │
           ▼
Symbolic layer (System 2)
  business graph + rules + permissions + brand locks
  evidence ledger (known / inferred / disputed / expired)
           │
           ▼
Agent loop
  retrieve relevant slice → propose action → verify rules
  → human review when required → execute → write memory
           │
           ▼
Meta-cognition
  confidence · contradiction · owner lock/correct/forget
  decision memory (hypothesis → action → result)
```

### Symbolic objects SG should treat as non-negotiable

Drawn from landscape memory design + paper themes:

| Class | Examples | Write authority |
|---|---|---|
| Hard facts | Legal name, service categories, geo, hours, licenses | Owner confirm for high impact |
| Commercial rules | Offers, financing, exclusions, price floors | Owner / ops approve |
| Permissions | Consent, SMS/email frequency, do-not-contact | System enforced |
| Brand likeness | Voice, claims allowed/forbidden, before/after rights | Owner lockable |
| Operational constraints | Capacity, crew calendar, emergency vs routine | Owner + automation |
| Evidence | Spend, leads, bookings, revenue, attribution quality | System measured |
| Decision memory | Hypothesis, action, expected vs actual, confidence | System + review |
| Experience | What worked for this trade/season/locale | Aggregated, never silent overwrite of brand facts |

### Integration pattern to prefer

**LLM → Symbolic → (optional) LLM**, with hard stops:

1. Neural/LLM grounds a call or site into typed proposals.  
2. Symbolic validator checks constraints and open-world status.  
3. High-impact or low-confidence writes require human review.  
4. Execution agents only see the approved slice.  
5. Outcomes update evidence and decision memory; they do not silently rewrite positioning.

This follows the LLM+Symbolic / NeSyGPT spirit without requiring LNNs or ASP on day one. Start with an explicit graph + rules engine + approval gates; deepen formality where failure is expensive (compliance, spend, brand claims).

## Implications by SG surface

### Grand Slam / Capture

- Neural: transcription, intent, urgency, address extraction.  
- Symbolic: hours, serviceability, emergency rules, booking slots, escalation.  
- Meta: never invent coverage; escalate unknowns.

### Plan / Create

- Neural: draft copy and creative in likeness.  
- Symbolic: approved offers, claim whitelist, geo, seasonality, frequency caps.  
- Meta: every asset linked to a goal hypothesis for later learning.

### Customers / Results

- Neural: summarize conversations and objections.  
- Symbolic: pipeline states, consent, attribution definitions.  
- Meta: decision memory closes the loop from action to revenue.

### Prospecting Hub (internal)

- Same architecture, different tenant: SG’s own acquisition memory—do not confuse with customer product ontology.

## What *not* to do

- Do not market “neurosymbolic AI,” knowledge graphs, or orchestration jargon to owners (already stated in landscape strategy).  
- Do not store only embeddings of calls/sites and call that “memory.”  
- Do not let a caller’s opinion or a single LLM pass become company positioning.  
- Do not train a bespoke end-to-end NeSy model per trade before a typed business graph exists.  
- Do not equate Chain-of-Thought verbosity with System 2 guarantees.

## Design principles (paper-backed, SG-worded)

1. **Generated suggestions may be probabilistic; business truth, permissions, spend limits, and publication rules must be explicit and enforceable.** (Existing SG principle; reinforced by Garcez/Lamb, LNN, NeSyGPT.)  
2. **Unknown is a first-class state.** Prefer abstain/escalate over confident fiction.  
3. **Every durable memory has provenance and a path to correction.**  
4. **Retrieval is policy, not similarity alone.** Query intent should choose semantic vs temporal vs causal vs entity traversal (MAGMA / graph-memory surveys).  
5. **Show the belief state.** Meta-cognition is the product differentiator research under-serves.  
6. **Measure learning by outcomes, not by tokens stored.** Evidence ledger over chat logs.

## Priority reading order for builders

1. Garcez & Lamb — *Neurosymbolic AI: The 3rd Wave* (why)  
2. Colelough & Regli — *NeSy in 2024* systematic review (map + gaps)  
3. Yang et al. — LLM reasoning × NeSy survey (integration patterns)  
4. Cunnington et al. — NeSyGPT (foundation-model grounding)  
5. DeLong et al. — NeSy over knowledge graphs (structure)  
6. Yang et al. — Graph-based agent memory (implementation substrate)  
7. arXiv:2603.07670 — Agent memory mechanisms (write path & eval)  
8. Riegel et al. — Logical Neural Networks (open-world bounds; optional depth)  
9. Jaldi et al. — *Education in the Era of Neurosymbolic AI* (agent+KG+RAG pattern; transfer only)

Full bibliographic detail: `raw/neurosymbolic-paper-catalog.md`.

## Open questions for founder / architecture review

1. What is the **minimum viable business graph** for a roofing/HVAC/plumbing/electrical install in 72 business hours?  
2. Which writes are **hard-gated** (owner must approve) vs soft-gated (Ghost may act within policy)?  
3. Should decision memory be **per-business only**, or also contribute anonymized experience priors by trade/geo?  
4. Where does GoHighLevel remain system-of-record vs where SG’s symbolic ledger is authoritative?  
5. What owner-visible language replaces “neurosymbolic” entirely—“remembers,” “knows your rules,” “won’t invent,” “asks before changing the plan”?

## Relationship to prior SG brain docs

- Extends `research/2026-07-31/landscape-and-product-strategy.md` § persistent memory / neurosymbolic rationale with primary literature.  
- Does not change Job Capture Grand Slam, Scorecard language, or GHL-as-client-OS locks.  
- **Engine lock (2026-08-16):** this layer is the core of **Zurvn**. Zurvn powers **Company Arc** and **Service Ghost**. Shared engine; separate brands, GTM, and tenants. See `docs/ZURVN.md`.  
- **TypeSafe / Jev (2026-09-21):** industrial System 1 decision API. Related to the neural/grounding step only — not the memory core. No vendor white paper. See `research/2026-09-21/typesafe-jev-system-one.md`. Almeida corpus (InstructGPT + essays + RLHF talk) distilled for builders: `research/2026-09-21/almeida-zurvn-dossier.md`.  
- Company Arc / “AI cofounder” stays out of Service Ghost’s *public* category. The shared engine does not merge the products.
