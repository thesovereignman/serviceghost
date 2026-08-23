# Neurosymbolic AI — Paper Catalog (Ingested)

Research date: 2026-08-01  
Method: arXiv PDF download + abstract/intro extraction; Springer/IBM public pages for secondary sources. Exa MCP was rate-limited; primary retrieval used arXiv and web search.  
Status: Source-level ingestion for Service Ghost project brain. Claims below are from the papers unless noted.  
**Imported:** 2026-08-16 from archived `thesovereignman/service-ghost` PR #1 (cloud agent [`bc-bedaafeb-b43d-42b0-bfa6-1ddcda83379f`](https://cursor.com/agents/bc-bedaafeb-b43d-42b0-bfa6-1ddcda83379f)).

PDFs cached locally during research under `/tmp/nesy-papers/` (not committed). Canonical links are arXiv abs/pdf URLs.

---

## A. Foundational surveys and white papers

### A1. Neurosymbolic AI: The 3rd Wave
- **Authors:** Artur d’Avila Garcez, Luís C. Lamb  
- **Venue:** Artificial Intelligence Review 56:12387–12406 (2023); preprint Dec 2020  
- **IDs:** arXiv:2012.05876 · DOI 10.1007/s10462-023-10448-w · [City open access PDF](https://openaccess.city.ac.uk/id/eprint/32536/1/2012.05876.pdf)  
- **Type:** Foundational position / survey  
- **Abstract (abridged):** Relates ~20 years of neural-symbolic research to the need for trust, safety, interpretability, and accountability. Argues for principled integration of neural learning with symbolic knowledge representation and logical reasoning as ingredients of the next AI wave.  
- **Key claims for SG:**
  - Maps Kahneman System 1 / System 2 onto neural (fast, perceptual) vs symbolic (deliberate, rule-governed) computation.
  - Representation precedes learning and reasoning; localist vs distributed representations matter more than “neuron vs symbol” slogans.
  - Critiques pure DL for brittleness, weak out-of-distribution generalization, opacity, and data/energy cost.
  - Variable grounding, symbol manipulation, and compositionality are first-class design problems.
  - Distinguishes approximate *commonsense* knowledge from precise *expert* knowledge that should prove properties.
- **SG relevance:** Canonical justification for SG’s internal split: neural interpretation of messy calls/sites/reviews vs symbolic business truth, permissions, and publish rules.

### A2. Neuro-Symbolic AI in 2024: A Systematic Review
- **Authors:** Brandon C. Colelough, William Regli  
- **Venue:** arXiv preprint (Jan 2025); CEUR-style systematic review  
- **ID:** arXiv:2501.05435 · [PDF](https://arxiv.org/pdf/2501.05435)  
- **Type:** PRISMA systematic review (2020–2024)  
- **Abstract (abridged):** From 1,428 candidates, 167 code-backed papers analyzed. Introduces Meta-Cognition as a NeSy category. Finds concentration in learning & inference (63%), knowledge representation (44%), logic & reasoning (35%); thinner coverage of explainability/trust (28%) and meta-cognition (5%).  
- **Taxonomy used:**
  1. Knowledge representation  
  2. Learning and inference  
  3. Explainability and trustworthiness  
  4. Logic and reasoning  
  5. Meta-cognition (self-monitor, evaluate, adjust)  
- **Key claims for SG:**
  - Meta-cognition is the least explored—and most needed for autonomy, error correction, and trust in dynamic environments.
  - Open questions: incremental symbolic evolution from new experience; context-aware inference; fine-grained explainability of inference chains; write-path governance of what becomes knowledge.
  - AlphaGeometry cited as rare intersection of KR + learning + explainability + logic.
- **SG relevance:** Validates SG’s “decision memory / evidence ledger / What SG believes” as a *meta-cognitive* control plane, not just RAG.

### A3. A Survey on Neural-Symbolic Learning Systems
- **Authors:** Dongran Yu, Bo Yang, Dayou Liu, Hui Wang, Shirui Pan  
- **ID:** arXiv:2111.08164 · [PDF](https://arxiv.org/pdf/2111.08164)  
- **Type:** Survey  
- **Abstract (abridged):** Contrasts neural perception strength with symbolic cognitive strength; surveys challenges, methods, applications, and future directions for systems that combine both.  
- **SG relevance:** Framing paper for hybrid pipelines: perception → symbols → decision → action.

### A4. Neurosymbolic AI and its Taxonomy: A Survey
- **Authors:** W. Gibaut et al.  
- **ID:** arXiv:2305.08876 · [PDF](https://arxiv.org/pdf/2305.08876)  
- **Type:** Taxonomy survey  
- **Abstract (abridged):** Classifies and compares neurosymbolic models as an AGI-oriented alternative to pure scale; emphasizes learning over data distribution + reasoning on prior/learned knowledge.  
- **SG relevance:** Useful when choosing *where* in the stack symbols live (compiled into net, constrained loss, external reasoner, etc.).

### A5. Towards Cognitive AI Systems: A Survey and Prospective on Neuro-Symbolic AI
- **Authors:** Zishen Wan, Che-Kai Liu, Hanchen Yang, Chaojian Li, Haoran You, Yonggan Fu, Cheng Wan, Tushar Krishna, Yingyan Lin, Arijit Raychowdhury  
- **ID:** arXiv:2401.01040 · [PDF](https://arxiv.org/pdf/2401.01040)  
- **Type:** Systems/architecture survey  
- **Abstract (abridged):** Positions NSAI as response to unsustainable compute, limited robustness, and lack of explainability. Reviews performance characteristics and computational operators; discusses system and architectural challenges for collaborative human–AI scenarios.  
- **SG relevance:** Reinforces human-reviewed agent loops and efficiency (important for multi-tenant local-business ops).

### A6. Neuro-symbolic artificial intelligence: a survey (Springer)
- **Authors:** (Neural Computing and Applications review, published June 2024)  
- **DOI:** 10.1007/s00521-024-09960-z · [Springer](https://link.springer.com/article/10.1007/s00521-024-09960-z)  
- **Type:** Broad literature survey (~two decades)  
- **Themes:** Representation, learning, reasoning, decision-making; applications (QA, robotics, vision, healthcare); scalability, explainability, ethics.  
- **SG relevance:** Secondary bibliographic map; cites Garcez/Lamb, Yu et al., Cunnington et al., Besold et al.

### A7. Survey on Applications of Neurosymbolic Artificial Intelligence
- **Authors:** Djallel Bouneffouf, Charu C. Aggarwal (IBM Research)  
- **ID:** arXiv:2209.12618 · [PDF](https://arxiv.org/pdf/2209.12618)  
- **Type:** Applications survey  
- **Domains called out:** Recommenders, IR, healthcare, finance, and other real-world deployments.  
- **SG relevance:** Shows NeSy is already used where decisions must be constrained (finance/health)—analogous to spend, consent, and publication constraints in marketing ops.

---

## B. Knowledge graphs and structured reasoning

### B1. Neurosymbolic AI for Reasoning over Knowledge Graphs: A Survey
- **Authors:** Lauren Nicole DeLong, Ramon Fernández Mir, Jacques D. Fleuriot  
- **ID:** arXiv:2302.07200v3 · [HTML](https://arxiv.org/html/2302.07200v3) · [PDF](https://arxiv.org/pdf/2302.07200)  
- **Type:** KG neurosymbolic survey + taxonomy  
- **Taxonomy:**
  1. Logically-informed embedding approaches  
  2. Embedding approaches with logical constraints  
  3. Rule learning approaches  
- **Key claims for SG:**
  - Pure embeddings lose interpretability; pure rules struggle with incompleteness/noise.
  - Hybrid KG methods aim for competitive performance *and* expert-knowledge injection *and* inspectable paths.
- **SG relevance:** Blueprint for business graph: entities (owner, services, service areas, offers, customers, campaigns, assets, constraints) with typed edges and rule-constrained updates.

---

## C. LLMs + neurosymbolic (directly agent-relevant)

### C1. Neuro-Symbolic Artificial Intelligence: Towards Improving the Reasoning Abilities of Large Language Models
- **Authors:** Xiao-Wen Yang, Jie-Jing Shao, Lan-Zhe Guo, et al. (Nanjing University / LAMDA)  
- **ID:** arXiv:2508.13678 · [PDF](https://arxiv.org/pdf/2508.13678)  
- **Companion:** https://github.com/LAMDASZ-ML/Awesome-LLM-Reasoning-with-NeSy  
- **Type:** LLM×NeSy survey (2025)  
- **Integration patterns:**
  - **Symbolic → LLM:** symbolic structure/data/constraints improve LLM training or prompting  
  - **LLM → Symbolic:** LLM extracts/translates into formal programs, logic, or solvers  
  - **LLM + Symbolic:** interleaved hybrid loops (generate, verify, repair)  
- **Key claims for SG:**
  - LLMs often *imitate* reasoning traces rather than reliably reason.
  - Dual-process framing again: neural System 1 + symbolic System 2.
  - Challenges include reasoning-data scarcity, function errors, and representation errors.
- **SG relevance:** Operational pattern for Ghost agents: LLM proposes; symbolic layer checks permissions, capacity, compliance, brand locks; only then execute.

### C2. The Role of Foundation Models in Neuro-Symbolic Learning and Reasoning (NeSyGPT)
- **Authors:** Daniel Cunnington, Mark Law, Jorge Lobo, Alessandra Russo  
- **ID:** arXiv:2402.01889 · NeSy 2024 / LNCS  
- **Type:** Architecture paper (foundation model → symbolic features → ASP/LAS)  
- **Key claims for SG:**
  - Sequential NeSy pipelines need heavy labeling; end-to-end NeSy hits symbol-grounding combinatorial explosion and safety risk (unintended concepts).
  - Foundation models reduce labeling by extracting symbolic features from raw data; LLM can also generate the neural↔symbolic interface code.
  - Interpretable symbolic programs provide formal behavior guarantees.
- **SG relevance:** Matches SG launch reality: use foundation models to *ground* messy business artifacts into typed facts, then enforce rules symbolically—not train a giant end-to-end black box per trade.

---

## D. Agent memory (adjacent, high SG priority)

These are not always labeled “neurosymbolic,” but they are the practical substrate for SG’s persistent strategic memory—graph structure + write/manage/read policies = symbolic scaffolding around neural agents.

### D1. Graph-based Agent Memory: Taxonomy, Techniques, and Applications
- **Authors:** Chang Yang et al. (PolyU / collaborators)  
- **ID:** arXiv:2602.05665 · [PDF](https://arxiv.org/pdf/2602.05665)  
- **Companion:** https://github.com/DEEP-PolyU/Awesome-GraphMemory  
- **Type:** Survey (graph memory for LLM agents)  
- **Taxonomy highlights:** short- vs long-term; knowledge vs experience; non-structural vs structural; lifecycle = extract → store → retrieve → evolve.  
- **Why graphs win (as argued):** explicit relations, hierarchy, temporal structure, structured retrieval paths.  
- **SG relevance:** Strongest recent academic map for “remember what happened → next decision better.” Prefer graph/entity memory over pure vector stores for business truth.

### D2. Memory for Autonomous LLM Agents: Mechanisms, Evaluation, and Emerging Frontiers
- **Authors:** (survey covering 2022–early 2026)  
- **ID:** arXiv:2603.07670 · [PDF](https://arxiv.org/pdf/2603.07670)  
- **Type:** Agent memory survey  
- **Core formalization:** write–manage–read loop coupled to perception and action.  
- **Three-dimensional taxonomy:** temporal scope × representational substrate × control policy.  
- **Mechanism families:** context compression; retrieval-augmented stores; reflective self-improvement; hierarchical virtual context; policy-learned management.  
- **Engineering realities called out:** write-path filtering, contradiction handling, latency, privacy governance; challenges include continual consolidation, causally grounded retrieval, trustworthy reflection, learned forgetting.  
- **SG relevance:** Almost a checklist for SG memory-write policy already sketched in landscape strategy (source, expiry, fact vs inference, confidence, approval, sensitivity, supersession).

### D3. Related secondary sources (not fully PDF-ingested)
- **MAGMA** multi-graph agentic memory (semantic/temporal/causal/entity graphs; policy-guided traversal) — ACL 2026 long paper: https://aclanthology.org/2026.acl-long.1709.pdf  
- **From Storage to Experience** — ACL 2026 Findings survey on memory evolution (storage → reflection → experience): https://aclanthology.org/2026.findings-acl.2069.pdf  

---

## E. Domain application: education (contributor-supplied)

### E0. Education in the Era of Neurosymbolic AI
- **Authors:** Chris Davis Jaldi, Eleni Ilkou, Noah Schroeder, Cogan Shimizu  
- **Affiliations:** Wright State; L3S / Leibniz University Hannover; University of Florida  
- **ID:** arXiv:2411.12763 · [abs](https://arxiv.org/abs/2411.12763) · [PDF](https://arxiv.org/pdf/2411.12763) · [HTML](https://arxiv.org/html/2411.12763)  
- **Also:** open-access deposit at [uni-hannover repo](https://repo.uni-hannover.de/items/195162c7-c638-4b96-9708-801fdfa0d7d4/full)  
- **Contributor note:** Shared via Slack file `education_in_the_era_of_neuro-symbolic_ai.pdf` (slack-files URL expired 404; ingested from arXiv matching title/filename).  
- **Type:** Position / system-design paper (preprint Nov 2024); education domain, HC focus  
- **Abstract (abridged):** Argues NAI will enable deeply adaptive personalized learning grounded in pedagogical frameworks. Proposes hybrid architecture with **NAI-augmented pedagogical agents (NaPAs)**—embodied front-ends backed by KG + LLM neurosymbolic systems that diagnose fine-grained understanding gaps and adapt instruction.  
- **Architecture proposed:**
  - **Neural:** LLMs for conversational generation/multimodal interaction  
  - **Symbolic:** educational KGs (domain/curriculum structure, prerequisites) + personal KGs (learner state, analytics) + evidence-based pedagogical frameworks (retrieval practice, spacing, interleaving)  
  - **Glue:** RAG over curated curriculum KG; iterative learning–intervention cycle  
  - **UX:** pedagogical agent as social/embodied interface (CASTLE theory: social schemata improve learning/motivation)  
- **Preliminary findings (exploratory, not large RCT):**
  - Zero-shot LLM curriculum content is weak baseline.  
  - Persona-conditioned prompts improve audience fit.  
  - RAG over a manually curated curriculum KG markedly improved relevance/coverage.  
  - With explicit pedagogical prompts, system introduced prerequisites, revisited concepts for reinforcement, and adapted language per persona.  
- **Risks they flag:** LLM hallucination especially dangerous in education (confident false “facts”); privacy; bias/fairness; educator acceptance; continuous evaluation.  
- **SG relevance (transfer, not domain):**
  - **Ghost ≈ pedagogical agent:** embodied companion front-end; NAI is the back-end—do not ship “just ChatGPT.”  
  - **Business graph ≈ educational KG; owner memory ≈ personal KG.**  
  - **Prerequisite / gap diagnosis ≈ leak diagnosis:** find missing foundations before advancing (missed-call capture before demand gen).  
  - **Pedagogical frameworks as symbolic constraints ≈ brand/compliance/offer rules** that govern *how* the neural layer may teach/sell/speak.  
  - **Persona adaptation ≈ owner likeness / trade language.**  
  - Empirically reinforces: curated KG + RAG beats zero-shot; explicit strategy prompts beat implicit hope.  
  - Hallucination in “sensitive ground-truth” domains maps to financing claims, licenses, service areas, warranties.

---

## F. Industry / research-org white material

### F1. Logical Neural Networks (IBM Research)
- **Authors:** Ryan Riegel, Alexander Gray, Francois Luus, et al.  
- **ID:** arXiv:2006.13155 · [PDF](https://arxiv.org/pdf/2006.13155) · docs: https://ibm.github.io/LNN/  
- **Type:** Framework paper / industrial research white paper  
- **Abstract (abridged):** 1-to-1 correspondence between neurons and weighted real-valued logic formulae; omnidirectional inference ≈ theorem proving; differentiable; contradiction-minimizing loss; open-world truth *bounds* for incomplete knowledge.  
- **SG relevance:** Concrete model of “unknown vs false,” useful for partial business facts (service area uncertain, financing option unverified) without hallucinating certainty.

### F2. IBM Neuro-Symbolic AI initiative (program page)
- **URL:** https://ibm.github.io/neuro-symbolic-ai/  
- **Stated goals:** solve harder problems; learn with dramatically less data across many tasks; inherently understandable and controllable decisions.  
- **Motivating use cases listed:** NLU via QA; automatic data science/programming/math; financial trading/risk.  
- **Related:** NSQA / LNN for knowledge-based QA — https://research.ibm.com/blog/ai-neurosymbolic-common-sense  
- **Neuro-Vector-Symbolic Architecture:** https://research.ibm.com/projects/neuro-vector-symbolic-architecture  

### F3. Compendium / books (reference, not extracted)
- Hitzler, Sarker, Eberhart (eds.), *Compendium of Neurosymbolic Artificial Intelligence*, FAIA vol. 369, IOS Press, 2023.  
- Hitzler & Sarker, *Neuro-Symbolic Artificial Intelligence: The State of the Art*, 2021.  
- Shakarian et al., *Neuro Symbolic Reasoning and Learning*, SpringerBriefs, 2023.  
- Besold et al., “Neural-symbolic learning and reasoning: a survey and interpretation” (widely cited precursor).  
- Marra, Dumančić, Manhaeve, De Raedt, “From statistical relational to neurosymbolic artificial intelligence: A survey,” *Artificial Intelligence* 328 (2024) 104062.

---

## G. Quick crosswalk: paper themes → SG architecture language

| Paper theme | SG internal concept (already in landscape docs) |
|---|---|
| System 1 neural / System 2 symbolic | Call/site/review interpretation vs rules, permissions, spend caps |
| Knowledge graphs + rule learning | Business facts graph + offer/strategy/constraint ontology |
| Symbolic → LLM / LLM → Symbolic / hybrid | Ghost proposes; ledger/rules verify; human approves high-impact writes |
| Foundation model grounding (NeSyGPT) | URL/call/asset → typed symbols without per-customer DL training |
| Meta-cognition gap | “What Service Ghost believes,” confidence, lock/correct/forget |
| Agent memory write–manage–read | Memory-write policy; evidence ledger; supersession |
| Open-world truth bounds (LNN) | Fact vs inference vs unknown; never silently promote caller opinion to positioning |
| Explainability under-served in literature | Owner-facing rationale (“why this next action”) as product, not research afterthought |
| NaPA = embodied agent + NAI backend (Jaldi et al.) | Ghost front-end; KG/rules/RAG back-end—not a naked LLM |
| Educational KG + personal KG | Trade/domain ontology + per-business owner memory |
| Prerequisite gap diagnosis | Capture leaks / foundational gaps before expansion ladder steps |
| Pedagogical frameworks as constraints | Brand, compliance, offer, and capacity rules governing generation |
| Persona + RAG over curated KG | Owner likeness + grounded retrieval beats zero-shot creatives |

---

## H. Ingestion inventory

| # | ID / link | Local PDF fetched | Digest status |
|---|---|---|---|
| 1 | 2012.05876 | yes | ingested |
| 2 | 2501.05435 | yes | ingested |
| 3 | 2111.08164 | yes | ingested |
| 4 | 2305.08876 | yes | ingested |
| 5 | 2401.01040 | yes | ingested |
| 6 | 2302.07200 | yes | ingested |
| 7 | 2508.13678 | yes | ingested |
| 8 | 2402.01889 | yes | ingested |
| 9 | 2602.05665 | yes | ingested |
| 10 | 2603.07670 | yes | ingested |
| 11 | 2209.12618 | yes | ingested |
| 12 | 2006.13155 (LNN) | yes | ingested |
| 13 | 2411.12763 (Education / NaPA) | yes (via arXiv; Slack URL 404) | ingested |
| 14 | Springer 10.1007/s00521-024-09960-z | page/metadata | linked |
| 15 | IBM NS program pages | web | linked |
| 16 | MAGMA / Storage→Experience | linked | secondary |

---

## I. Notes on source quality

- Prefer peer-reviewed versions when citing externally; arXiv IDs above are the working corpus for internal strategy.
- Application surveys and IBM pages mix research claims with program marketing—treat as directional, not product proof.
- Agent-memory 2026 surveys are fast-moving; re-check Awesome-GraphMemory and Awesome-LLM-Reasoning-with-NeSy when designing implementation spikes.
- Jaldi et al. is education-domain and partly aspirational; transfer the architecture pattern (agent + KG + RAG + frameworks), not the schooling use case.
