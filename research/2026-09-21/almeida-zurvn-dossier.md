# Diogo Almeida corpus — Zurvn builder dossier

Research date: 2026-09-21  
Question: what has Almeida **written and cited**, and what of it should shape Zurvn?  
Audience: Internal architecture. Not Job Capture copy.  
Companion: [`typesafe-jev-system-one.md`](typesafe-jev-system-one.md) (product) · bibliography [`raw/almeida-bibliography.md`](raw/almeida-bibliography.md)

## How to use this

Almeida is useful as a **negative print of ChatGPT-era post-training**, not as a blueprint to copy TypeSafe. His public work is unusually honest about a failure mode Zurvn is designed to avoid: **optimizing for a human in the loop produces assistants, not a company brain.**

Read in this order if you are building Zurvn:

1. This dossier (implications).
2. InstructGPT ([arXiv:2203.02155](https://arxiv.org/abs/2203.02155)) — he is a starred primary author.
3. Talk: *What’s next after RLHF?* ([transcript](https://ai.engineer/talks/cJ0EOzey--o-whats-next-after-rlhf) · [video](https://www.youtube.com/watch?v=cJ0EOzey--o)).
4. Essays: *The Bitterest Lesson*, *(KV) Cache Rules Everything Around Me*, *Lies, Damned Lies, and Benchmarks*.
5. Our NeSy synthesis (`research/2026-08-01/`) for the **symbolic / meta** half he does not build.

Do not wait for his unpublished RLCD paper. There isn’t one.

---

## Who this is (and who it isn’t)

| | TypeSafe founder | Homonyms — ignore |
|---|---|---|
| Identity | Diogo M. Almeida · LinkedIn [`diogomda`](https://www.linkedin.com/in/diogomda) · X [`@CompleteSkeptic`](https://x.com/CompleteSkeptic) · Scholar [`0T4y07QAAAAJ`](https://scholar.google.com/citations?user=0T4y07QAAAAJ) (~63.7k citations, almost all InstructGPT + GPT-4) | NYU Abu Dhabi linguist; robotics “Diogo Almeida” papers on dual-arm Jacobians |
| Path | RPI CS/Math → Amazon SDE → Enlitic (medical DL) → Google Brain (2017) → OpenAI Alignment / post-training (2020–2024) → TypeSafe CEO (2024–) | |
| Claimed hits | InstructGPT / RLHF (starred), ChatGPT contributor, GPT-4 technical report co-author | |
| Self-description | “One of the few people at OpenAI who actually hates on ChatGPT” (as a *training objective*, not as a product) | |

---

## Everything he has written (primary)

### A. Papers he authored (this person)

| Year | Work | ID | Role | Zurvn take |
|---|---|---|---|---|
| 2023 | *GPT-4 Technical Report* | [2303.08774](https://arxiv.org/abs/2303.08774) | Long author list | Capability ≠ reliability. System card / refusal / overconfidence is the product problem. |
| 2022 | *Training language models to follow instructions with human feedback* (InstructGPT) | [2203.02155](https://arxiv.org/abs/2203.02155) · NeurIPS 35 | **Primary author** (`*`) | **Canon.** 1.3B InstructGPT preferred to 175B GPT-3. Right **task** beats scale. Also documents **alignment tax**, KL-from-SFT, labeler≠user. |
| 2021 | *A Generalizable Approach to Learning Optimizers* | [2106.00958](https://arxiv.org/abs/2106.00958) | First author (w/ Winter, Tang, Zaremba) | He was on OpenAI **optimizer / scaling** work when Kaplan’s LR-schedule bug shipped. Lesson: the training *setup* is the result. |
| 2016 | *Genetic Architect* | [1605.07156](https://arxiv.org/abs/1605.07156) | Enlitic / genomics NAS | Learn architecture when structure is unknown — **not** a Zurvn v1 move. We prescribe the business graph. |
| 2016 | *Resnet in Resnet* | [1603.08029](https://arxiv.org/abs/1603.08029) | Targ, Almeida, Lyman | Dual-stream nets. Historical. |
| 2016 | *Concatenated ReLU* | [1603.05201](https://arxiv.org/abs/1603.05201) | Shang, Sohn, Almeida, Lee · ICML | Historical CNN trick. |
| 2015 | *GradNets* | [1511.06827](https://arxiv.org/abs/1511.06827) | Dynamic architecture interpolation | Historical. |
| 2019–20 | Enlitic medical-scan patents (US 10,340,044 etc.) | USPTO | Co-inventor | High-stakes imaging + HITL. Analog: **don’t let the model invent coverage**. |

Scholar also attributes *Introducing ChatGPT* (OpenAI blog, 2022) via the long contributor list.

There is **no Almeida paper on RLCD, calibration curves, or Jev**.

### B. Essays (Complete Skeptic + TypeSafe blog)

All 2026. Substack: [completeskeptic.com](https://www.completeskeptic.com).

| Date | Piece | One-line claim | Zurvn take |
|---|---|---|---|
| 2026-07-04 | [*Scaling Laws, Honestly*](https://www.completeskeptic.com/p/scaling-laws-honestly) | Kaplan et al. were **wrong because of a bug** (fixed tokens + cosine LR to zero + “schedule doesn’t matter”). Chinchilla is the real law. He missed it while on optimizer work. | Don’t treat a scaling curve as a product strategy. **Task and data first.** |
| 2026-07-23 | [*Is it even possible for the Chinese Labs to distill US models?*](https://www.completeskeptic.com/p/is-it-even-possible-for-the-chinese) | Distillation ≠ one thing: logits (Hinton) vs behavior cloning vs “behavior parroting” of hidden CoT. | Hidden traces don’t buy you a company graph. **Write policy must be ours.** |
| 2026-09-09 | [*(KV) Cache Rules Everything Around Me*](https://www.completeskeptic.com/p/kv-cache-rules-everything-around) | Agent bills are **re-reading context** (N×T), not output tokens. Routing/subagents that share full context **thrash the cache**. Parallel non-AR models are the tease. | **This is the Zurvn argument in cost language.** Company memory must live **outside** the LLM context window — graph, not “stuff it in the prompt every turn.” |
| 2026-09-10 | [*The Bitterest Lesson*](https://www.completeskeptic.com/p/the-bitterest-lesson) (also [typesafe.ai/blog](https://typesafe.ai/blog/bitterest-lesson)) | **Right task > data > compute > algorithms.** InstructGPT Fig. 31: GPT-2-sized model on the right task beat GPT-3. FLAN without the right task **hurt**. | Zurvn’s task is **durable company truth + unknown**, not next-token or preference. |
| 2026-09-11 | [*Lies, Damned Lies, and Benchmarks*](https://www.completeskeptic.com/p/lies-damned-lies-and-benchmarks) | Public evals are a streetlight / p-hack. TypeSafe will **not** ship a standard bench table; private dated snapshots, publish the ugly. | SG evals: invented-coverage rate, lock violations, booked-job lift — **not** MMLU. |
| 2026-06-19 | TypeSafe: *AI: too good to be true, too bad to be useful* | Title only in scrape (JS-empty). Same thesis as the talk opener. | Assistance vs automation. |
| 2026-09-15 | [*Introducing System One Models & Jev*](https://typesafe.ai/blog/introducing-system-one-models-and-jev) | Product launch. RLCD named, not specified. | System 1 vendor, not the engine. |

### C. Talks

| Date | Talk | Where | Zurvn take |
|---|---|---|---|
| 2026-06 | *What’s next after RLHF?* | AI Engineer World’s Fair · [video](https://www.youtube.com/watch?v=cJ0EOzey--o) · [edited transcript](https://ai.engineer/talks/cJ0EOzey--o-whats-next-after-rlhf) | Full assistance/automation split. Claude Code = still assistance. “API shape follows the objective.” Reward-model **punishes visible uncertainty**. |
| 2026-06 | Databricks Data+AI Summit | Occam’s razor on preference LLMs vs bubble vs automation | Same thesis; little TypeSafe detail (still stealth). |
| 2016 | Three Enlitic-era YouTube talks (modular DL, medical DL, “what DL can do”) | LinkedIn pubs | Historical; high-stakes HITL. |

### D. Posts (not papers, still primary)

LinkedIn [`diogomda`](https://www.linkedin.com/in/diogomda) 2026-09-03: RLHF makes people-pleasers; “Salesforce is still Salesforce”; software needs numbers/enums/probabilities. Waitlist CTA.

X [`@CompleteSkeptic`](https://x.com/completeskeptic) — he started it around the WF talk. AI Engineer bio cites [a post on tool-use reliability / on-policy RL](https://x.com/completeskeptic/status/2073506868098662783): too much on-policy RL weakens tool use **outside** the familiar setting (hurts decomposition, abstraction, state management). **Zurvn implication:** don’t RL the whole agent loop; keep tools/state as code + graph.

Hiring post (2026-06): “making data for foundation models is closer to **frontend** than pipelines” — taste, tiny details. If Zurvn ever trains, the **typed examples and owner corrections** are the dataset.

---

## What he cites (the stack behind InstructGPT + the essays)

These are the papers **his own writing stands on**. Full table: [`raw/almeida-bibliography.md`](raw/almeida-bibliography.md).

### Post-training lineage (read)

| Paper | ID | Why he uses it | Zurvn analog |
|---|---|---|---|
| Christiano et al. *Deep RL from Human Preferences* | [1706.03741](https://arxiv.org/abs/1706.03741) | Original RLHF (robots/Atari) | Preference ≠ business truth |
| Ziegler et al. *Fine-tuning LMs from human preferences* | [1909.08593](https://arxiv.org/abs/1909.08593) | LM RLHF starter | |
| Stiennon et al. *Learning to summarize from human feedback* | [2009.01325](https://arxiv.org/abs/2009.01325) | Direct recipe InstructGPT copies (RM + PPO + KL) | **KL-from-SFT ≈ don’t drift the approved graph** |
| Schulman et al. PPO | [1707.06347](https://arxiv.org/abs/1707.06347) | Policy optimizer | |
| Brown et al. GPT-3 | [2005.14165](https://arxiv.org/abs/2005.14165) | The autocomplete they had to retask | Huge model, wrong task |
| Wei et al. FLAN | [2109.01652](https://arxiv.org/abs/2109.01652) | Big instruction mix that **hurt** their API distribution | Wrong task, lots of data |
| Sanh et al. T0 | [2110.08207](https://arxiv.org/abs/2110.08207) | Same | |

InstructGPT’s own findings to steal **as design constraints**, not as a training recipe:

1. **Alignment tax** — PPO hurt SQuAD/DROP/HellaSwag/WMT; mixing pretrain gradients (PPO-ptx) recovered them. Neural updates will degrade locked facts unless a **symbolic prior** holds them.
2. **Labeler ≠ user** — they say it in the paper. Owner intent is not contractor preference. Write authority table in the NeSy synthesis stays.
3. **RM overfit if you shuffle pairwise comps** — correlated labels. Don’t treat 40 SDR opinions as independent “truth.”
4. **SFT overfits val loss but still helps RM/human scores** — “loss going down” is not the product metric.
5. **Inter-annotator ~73%** — even trained humans disagree. Unknown/dispute states are mandatory.

### Objective / honesty (read)

| Paper / essay | ID | Why |
|---|---|---|
| Sutton *The Bitter Lesson* | [incompleteideas.net](http://www.incompleteideas.net/IncIdeas/BitterLesson.html) | He argues **past** it: task > data > compute > algorithms |
| Kaplan et al. scaling laws | [2001.08361](https://arxiv.org/abs/2001.08361) | The bug he documents |
| Hoffmann et al. Chinchilla | [2203.15556](https://arxiv.org/abs/2203.15556) | The corrected law |
| Guo et al. *On Calibration of Modern Neural Networks* | [1706.04599](https://arxiv.org/abs/1706.04599) | What RLCD *claims* without publishing ECE |
| Goodfellow et al. GANs | [1406.2661](https://arxiv.org/abs/1406.2661) | His **mode-drop / reward-asymmetry** metaphor |
| Hinton et al. Distilling the Knowledge | [1503.02531](https://arxiv.org/abs/1503.02531) | Logit distillation vs cloning |

### Adjacent (not his; needed for Zurvn’s half)

Already in `research/2026-08-01/raw/neurosymbolic-paper-catalog.md`: Garcez & Lamb, Colelough & Regli (meta-cognition 5%), IBM LNN (unknown ≠ false), Yang agent-memory surveys.

Calibration/RL cousins from the Jev note (not Almeida): [2601.13284](https://arxiv.org/abs/2601.13284), [2603.09117](https://arxiv.org/abs/2603.09117), [2410.09724](https://arxiv.org/abs/2410.09724), [2503.02623](https://arxiv.org/abs/2503.02623).

---

## Zurvn builder rules extracted from this corpus

These are **implementation constraints**, worded for our stack. They do not change P0 (Scorecard → Launch $4,997) or GHL-as-client-OS.

### 1. Pick the task before the model

Almeida’s bitterest lesson is our engine lock in different words. Zurvn’s task is:

> Remember this tenant’s facts/rules/permissions, distinguish unknown from false, ask before changing the plan, and leave an evidence trail.

Not: “sound helpful.” Not: “win LMSYS.” Not: “scale a chat LLM.”

### 2. Do not train for owner-pleasing on the write path

RLHF put the human **in the objective**. Result: models that would rather invent than abstain. InstructGPT even reported *fewer* hallucinations than GPT-3 **and** Almeida still treats overconfidence as structural (reward-model asymmetry: doubt is easy to punish).

Zurvn write policy:

| Signal | Do |
|---|---|
| High-impact fact (geo, hours, license, price floor) | Owner confirm |
| Permission / DNC | System enforced, never “the model thought it was OK” |
| Low confidence / incomplete evidence | **Unknown** — escalate. Do not optimize this away. |
| Owner correction | Lock. Subsequent neural proposals may not silently overwrite. |

The KL-from-SFT trick in InstructGPT is the math version of this: **don’t let RL drift the approved policy.** Our approved policy is the graph, not an SFT checkpoint.

### 3. Memory lives outside the context window

The KV-cache essay is the cost proof of the landscape doc’s “don’t store only embeddings.” Agent loops re-read history N×T times; routing to a second model **throws the cache away**. Zurvn’s graph is the shared state both SG and Arc (separate tenants) can query without stuffing 60k tokens of job history into every call.

If we ever use Jev or an LLM, they see a **retrieved slice**, not the company.

### 4. API shape follows objective

Talk Q&A: RLHF, RLVR, and calibrated-decisions **expose different interfaces**. Bolting a chatbot onto GHL is the assistance-era product. Zurvn’s interface is typed objects: fact / rule / unknown / evidence / decision — the synthesis object classes — not a messages array.

Jev’s `state + questions → typed answers` is a **possible neural adapter** into that. It is not the schema of the ledger.

### 5. Decompose; compose in code (and in the graph)

TypeSafe: atomic questions, compose with `if`s. Zurvn: atomic **writes**, compose with rules. Don’t ask one model “should we book this emergency job?” Ask separately: in-area? after hours? crew capacity? owner-lock on emergency rate? Then **code + graph** decide.

Arithmetic, dates, counts stay in code (Jev jaggedness + Almeida’s “software primitives”).

### 6. Private evals, not public benches

From *Lies, Damned Lies*: we will get what we measure. Measure:

- invented coverage / invented claim rate  
- lock violations (write attempted on locked node)  
- unknown-when-unknown (abstain quality)  
- owner-correction stickiness  
- booked-job / Show rate only as **downstream**, not as a model leaderboard  

### 7. Don’t wait for a giant custom net

InstructGPT 1.3B > GPT-3 175B on the right task. Genetic Architect / GradNets are **not** v1. Ship graph + rules + HITL; swap the neural vendor (LLM, Jev, classifier) behind the grounding layer.

### 8. Synthetic / curated data is taste, not a firehose

His hiring post + TechCrunch quote (all-synthetic RLCD). For Zurvn, the analog is **owner-locked examples and correction traces**, not scraping the internet into the tenant graph.

### 9. Tools and state management are not on-policy RL

If on-policy RL degrades OOD tool use (his X post), Zurvn should keep GHL, calendars, and dialer as **deterministic tools** with a permission layer — not an agent that rediscovers SMS policy every session.

---

## What this corpus does **not** give us

- RLCD loss, reward, dataset, ECE.
- How to implement lock/correct/forget (that’s NeSy + our synthesis).
- Tenant isolation.
- Trade-specific ontology for roof/HVAC/plumb/elec.
- Whether Jev is LLaDA / a classifier head (still rumor).

Almeida redesigned **System 1 elicitation**. Zurvn still has to build **System 2 + meta-cognition**. His writing is the best public explanation of *why* System 1-only (chat, or even Jev-in-code-without-a-graph) will not be a company brain.

## Method

Firecrawl scrape of Complete Skeptic (all five posts), TypeSafe blog, Scholar profile, LinkedIn publications, AI Engineer talk page; arXiv HTML of InstructGPT; OpenAI instruction-following post. arXiv `au:"Diogo Almeida"` returns many **other** Diogos (robotics, perovskites) — filtered via Scholar + LinkedIn pubs + starred InstructGPT authorship.
