# TypeSafe AI / Jev — System One models vs Zurvn

Research date: 2026-09-21  
Question: does [TypeSafe’s Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) relate to what Zurvn is supposed to do at its core?  
Audience: Internal architecture. Not Job Capture copy.  
Method: Firecrawl scrape of `typesafe.ai`, `docs.typesafe.ai`, GitHub org; press; Firecrawl paper index.

## Verdict

**Related at System 1. Not a substitute for Zurvn’s core.**

Jev is a **fast neural decision API**: unstructured state in, typed probabilities out, ~100 ms, no text generation. TypeSafe’s own manifesto names this the neuro-symbolic dream — *neural perception + symbolic logic* — then locates the symbolic half in **your code**, not in a persistent company graph.

Zurvn’s lock is the opposite layer: **graph, rules, permissions, evidence, decision memory, lock/correct/forget** — System 2 that survives the request. Jev does not remember a roofing company’s hours, claim whitelist, or last owner correction.

| | TypeSafe / Jev | Zurvn (canon) |
|---|---|---|
| Job | Machine-native **judgment primitive** | Shared **memory + policy engine** |
| Kahneman mapping | System 1 only (fast, typed) | System 1 *plus* System 2 *plus* meta-cognition |
| Symbolic layer | Caller’s code this request | Durable tenant graph + write policy |
| Output | Choice / Score / Noul + calibrated p | Facts, rules, unknown, evidence, decisions |
| Persistence | None (stateless API) | Lock / correct / forget |
| Tenants | Shared weights, no per-account LoRA | Hard isolation (SG client ≠ Arc org ≠ SG sales) |
| Fit | Possible **vendor** for grounding / routing | The **brain** SG and Arc consume |

Use Jev (or anything like it) *inside* Zurvn’s neural/grounding step. Do not treat it as the engine. Do not stall Launch Calls to integrate it. Do not put “System One” or TypeSafe on Job Capture cold.

## What TypeSafe is

San Francisco lab, founded 2024, emerged from stealth **2026-09-15** with **~$40M seed led by DCVC**. Public sites: [typesafe.ai](https://typesafe.ai), [docs.typesafe.ai](https://docs.typesafe.ai), [console.typesafe.ai](https://console.typesafe.ai), GitHub [`typesafe-ai`](https://github.com/typesafe-ai). Contact: hello@typesafe.ai / sales@typesafe.ai.

| Person | Role | Background |
|---|---|---|
| Diogo Almeida | CEO / founder | OpenAI; co-invented RLHF / InstructGPT (the ChatGPT training path); previously Google Brain |
| Sasha Sheng | COO | Meta / FAIR (News Feed, AI Experiences); NeurIPS / ECCV |
| Erik Gafni | CTO | Repeat founder (Ravel, multimodal DNA); early Invitae / Freenome |

Mission (manifesto): **“Composable AI: Build Prod, Not God.”** They argue today’s models already have enough intelligence for economic value; the bottleneck is an interface **software can depend on**. Target: ~99% machine-to-machine, 1% human chat.

Slogan of the model class: *Decisions, not strings.*

## What a System One model is

TypeSafe’s name for a **new model class**, after Kahneman’s System 1 (fast/intuitive) vs System 2 (slow/deliberate). Jev is the first public one.

Contract:

```
state (string | JSON | text[]) + questions (named, typed)
        →
answers: typed value + probability distribution [+ confidence]
```

Three primitives (mixable in one call; evaluated **in parallel and in isolation**):

| Primitive | Question | Returns |
|---|---|---|
| **Choice** | Which option? | `choice`, `probabilities{}`, `confidence` |
| **Score** | Where on a rubric? | `score`, `probabilities{}` over levels, `confidence` |
| **Noul** | Is this true? | `noul` ∈ [0,1] = P(yes). No separate `confidence` field |

They tell you to **decompose** (“rate this pitch” → separate market / feasibility / differentiation scores) and **compose in code**. That is their System 2: ordinary software.

Training contrast they publish:

| | RLHF | RLVR | **RLCD** (theirs) |
|---|---|---|---|
| Full name | Reinforcement learning from human feedback | … with verifiable rewards | **Reinforcement learning for calibrated decisions** |
| Optimizes | Human-preferred text | Program-checkable answers (math, etc.) | Decisions whose **probabilities match outcomes** |
| Produced | ChatGPT-class | Reasoning models | Jev |

Calibration claim: over many predictions, answers at p=0.8 should be right ~80% of the time. They have **not published ECE / reliability diagrams**. TechCrunch quotes Almeida as “reinforcement learning **from** calibrated decisions” (preposition drift); docs say **for**.

Data claim (TechCrunch, 2026-09-18): trained **exclusively on synthetic data**. Almeida: that bet was “better than our launch… better than RLHF.” Half the company is described as a lab for statistically well-understood synthetic data.

They also published *The Bitterest Lesson* (2026-09-10): **right task > data > compute > algorithms**, using InstructGPT vs GPT-3 as the receipts (smaller model on the right objective beat a much larger autocomplete model).

## Jev — product snapshot (jev-1.13.0)

| Spec | Value (as of 2026-09-21) |
|---|---|
| Aliases | `jev-latest` / `jev-preview` → `jev-1.13.0` |
| Endpoint | `POST https://api.typesafe.ai/v1/systemone` (Bearer) |
| Models list | `GET https://api.typesafe.ai/v1/models` |
| Price | **$0.042 / million input tokens** ($42 / billion). **Output free** |
| Latency | 70–500 ms (homepage workflow demo: 0.114 s vs 8.566 s for LLM wrappers) |
| Context | 64k tokens state+all questions; 32k state+longest single question |
| Rate limits | 250k tokens/s, 1,200 rpm (they say these are moving under launch load) |
| Input | Text only (string / JSON / text[]). No image / audio / video yet |
| Language | English best; other languages “test first” |
| Cardinality | Choice up to **255** options; higher = score-then-choose two-stage |
| Customization | **No customer LoRA.** Domain via `state` + `instructions`/`criteria` |
| Training on your traffic | Docs: not trained on customer requests. ZDR for enterprise |
| SDKs | Python `typesafe_sdk`, JS `@typesafe-ai/sdk`; env `TYPESAFE_API_KEY` |

Headline they put on the homepage (workflow evals vs Astra + Fable wrappers): **193.6× faster, 444.6× cheaper**. They caveat that this is the high end and that the workflows were written by their capabilities team.

“Zero hallucinations” = **schema is guaranteed** (cannot emit an undeclared option). It can still pick the **wrong** declared option. Confidence is the gate: high → act, mid → confirm, low → human or bigger model.

Patterns in their docs that map cleanly onto SG/Zurvn *call sites*:

- Confidence-gated routing
- Intent routing (code vs specialist LLM vs human)
- Composite scoring
- LLM guardrails / jailbreak scoring
- RAG passage classification
- Citation check
- Function-calling as closed-set Choice over tool names

Jaggedness they admit (`jev-1.13`, reviewed 2026-09-17): literal reading; **cannot count or do math**; dates as text; indirection; context rot; adversarial state; **no guaranteed logical identities** (P(yes) + P(not yes) need not be 1 across two Nouls); do not generate text by chaining choices.

## Architecture — what is known vs not

Published:

- Not a chat LLM. Gives up string generation.
- **Parallel sampler**: all question outputs in one forward pass, not token-by-token.
- TechCrunch: **transformer-based**, observers suspect an open-weight LLM underneath; Almeida is tight-lipped.
- Org also hosts [`typesafe-ai/LLaDA`](https://github.com/typesafe-ai/LLaDA) (“Large Language Diffusion Models”) — a **weak, unconfirmed hint** that non-autoregressive / masked sampling is in their toolkit. Do not treat Jev as LLaDA.

Not published (as of this note):

- Parameter count, base checkpoint, loss, reward, dataset, calibration curves
- Reproducible RLCD recipe
- Model card with ECE
- White paper / arXiv preprint **from TypeSafe**

Open-source around the *API shape* (not the weights): official SDKs, [skills](https://github.com/typesafe-ai/skills), [system-one-adapter-python](https://github.com/typesafe-ai/system-one-adapter-python) (drop-in client backed by ordinary LLMs). Community clones (`openjev`, etc.) recreate typed one-pass scoring; none reproduce RLCD.

## White papers — none from TypeSafe

Firecrawl `research search-papers` + web search found **no TypeSafe / Jev / RLCD paper**. The method is a **name and an objective**.

Read these instead. They are the actual literature around the *problem* Jev is selling, plus Almeida’s prior work.

### Founder / origin (real papers)

| Paper | ID | Why it matters |
|---|---|---|
| InstructGPT — *Training language models to follow instructions with human feedback* | [arXiv:2203.02155](https://arxiv.org/abs/2203.02155) | Almeida’s RLHF work. TypeSafe’s *Bitterest Lesson* annotates Figure 31: right **task** beat scale. |
| OpenAI RLHF / ChatGPT lineage | (InstructGPT + follow-ons) | The objective TypeSafe now rejects for automation. |

### Calibration + RL (adjacent, not TypeSafe)

| Paper | ID | Why it matters |
|---|---|---|
| *On Calibration of Modern Neural Networks* (Guo et al., 2017) | [arXiv:1706.04599](https://arxiv.org/abs/1706.04599) | Classic ECE / temperature scaling. The metric TypeSafe has not reported. |
| *Balancing Classification and Calibration… Calibration-Aware RL* | [arXiv:2601.13284](https://arxiv.org/abs/2601.13284) | Closest public name-collision: RL that trades accuracy vs calibration for LLM decisions. |
| *Decoupling Reasoning and Confidence: Resurrecting Calibration in RLVR* | [arXiv:2603.09117](https://arxiv.org/abs/2603.09117) | Shows RLVR (TypeSafe’s foil) **hurts** calibration — their marketing claim has independent academic echo. |
| *Taming Overconfidence in LLMs: Reward Calibration in RLHF* | [arXiv:2410.09724](https://arxiv.org/abs/2410.09724) | RLHF overconfidence, the failure mode they cite. |
| *Rewarding Doubt: RL for calibrated confidence in LLMs* | [arXiv:2503.02623](https://arxiv.org/abs/2503.02623) | Train models to express honest uncertainty. |
| *Verifiable Rewards for Calibrated Probabilistic Forecasting* | [arXiv:2607.00164](https://arxiv.org/abs/2607.00164) | Proper scoring rules (Brier) as RLVR-style rewards for probabilities. |

### Neurosymbolic (already in canon)

Do **not** re-ingest. Jev is System 1; these papers are why Zurvn still needs System 2 + meta-cognition.

See [`research/2026-08-01/raw/neurosymbolic-paper-catalog.md`](../2026-08-01/raw/neurosymbolic-paper-catalog.md) — Garcez & Lamb, LLM×NeSy surveys, IBM LNN (unknown ≠ false), Colelough & Regli (~5% meta-cognition), Yang et al. agent memory.

Kahneman *Thinking, Fast and Slow* is the shared metaphor, not a TypeSafe paper. Sutton’s [Bitter Lesson](http://www.incompleteideas.net/IncIdeas/BitterLesson.html) is the essay TypeSafe is arguing *past*.

LLaDA (if we ever inspect the architecture hint): Nie et al., *Large Language Diffusion Models* — [arXiv:2502.09992](https://arxiv.org/abs/2502.09992).

## Mapping to Zurvn / Service Ghost

Zurvn recommended stack (from the 2026-08-01 synthesis):

```
Neural (System 1)  →  Grounding  →  Symbolic (System 2)  →  Agent loop  →  Meta-cognition
```

| Zurvn layer | Jev? |
|---|---|
| Neural / grounding | **Yes, as a possible implementer.** Typed intent, urgency, “is this in-area?”, “does this ask for a refund?”, “is this a jailbreak?” — atomic questions, ~100 ms, confidence for HITL. |
| Symbolic graph + rules | **No.** Jev has no tenant memory. Criteria strings are prompts, not an enforceable ledger. |
| Write policy / lock / forget | **No.** Stateless. |
| Meta-cognition | **Partial.** Calibrated p + confidence ≈ “I don’t know.” Missing: contradiction across time, owner override, decision memory (hypothesis → action → result). Also: they admit Noul/Choice identities do not hold — software must not treat probabilities as a logic. |
| LLM interface | Complement, not replacement. Their cookbooks put Jev *in front of* or *beside* an LLM (guardrails, routing, citation check). |

Manifesto footnote 5 (their words): *“This is the dream of neuro-symbolic AI: neural networks for perception paired with symbolic logic for reasoning. Sometimes cheekily summarized as ‘smart if-statements.’”*

That is the **same slogan** as our synthesis. The split is **where the symbols live**:

- TypeSafe: symbols = this-request JSON schema + your `if`s.
- Zurvn: symbols = the company’s lasting truth (hours, geo, offers, DNC, brand locks) with unknown as a first-class state.

If SG used Jev tomorrow without Zurvn, we would get faster routing and still **forget** the owner’s rules tomorrow. That is the failure mode the landscape already forbids (“do not store only embeddings and call that memory”).

### If we ever call Jev from product (not a commit)

Keep it behind Zurvn. Candidate call sites only:

1. **Capture:** urgency / emergency vs routine, serviceability language, “do they want a person.” Symbolic layer still owns hours, geo, slots.
2. **Guardrails:** score outbound copy and inbound jailbreaks before an LLM or SMS send.
3. **HITL gate:** confidence < threshold → owner / CSR, never invent coverage.

Arithmetic, dates, counts, price floors stay in **code**. Brand claims stay in the **graph**.

## What we did *not* find

- Any TypeSafe white paper, tech report, or arXiv.
- Calibration numbers (ECE, reliability diagrams).
- Confirmation that Jev is LLaDA / a classifier head / a non-AR transformer.
- A public waitlist-free API (early access / console keys).
- Relevance to Job Capture **GTM** (none — fence holds).

## Sources (first-party)

- [typesafe.ai](https://typesafe.ai) · [Manifesto](https://typesafe.ai/manifesto) · [Team](https://typesafe.ai/team)
- [Introducing System One Models & Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) (2026-09-15, Almeida)
- [The Bitterest Lesson](https://typesafe.ai/blog/bitterest-lesson) (2026-09-10)
- Docs index: [docs.typesafe.ai/llms.txt](https://docs.typesafe.ai/llms.txt) — primer, primitives, confidence, jaggedness, models, cookbooks
- GitHub: [typesafe-ai](https://github.com/typesafe-ai)

Press: [BusinessWire $40M / DCVC](https://www.businesswire.com/news/home/20260915525333/en/TypeSafe-AI-Emerges-From-Stealth-With-%2440M-in-Funding-With-New-Model-for-Composable-AI) · [TechCrunch 2026-09-18](https://techcrunch.com/2026/09/18/a-new-kind-of-ai-model-from-a-chatgpt-inventor-is-thrilling-developers/) · [The Register](https://www.theregister.com/ai-and-ml/2026/09/16/typesafe-ai-debuts-model-for-machines-that-plays-doom/5296711)

Firecrawl: keyless scrape of the above (CLI v1.23.3). `map` / `search-feedback` required login; docs `llms.txt` + `llms-full.txt` covered the site map. Raw scrapes in gitignored `.firecrawl/` (local only).

**Builder follow-on:** Almeida’s own writings (InstructGPT as primary author, Complete Skeptic, *What’s next after RLHF?*) are distilled in [`almeida-zurvn-dossier.md`](almeida-zurvn-dossier.md). That corpus is how we steal the *objective* lesson without copying Jev.
