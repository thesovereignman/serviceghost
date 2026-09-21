import {
  Stack,
  H1,
  H2,
  Text,
  Row,
  Pill,
  Table,
  Divider,
  Callout,
  Stat,
  Spacer,
  Button,
  useCanvasState,
  useCanvasAction,
} from "cursor/canvas";

type Tab = "verdict" | "system" | "vs-zurvn" | "papers" | "almeida" | "if-ever";

/**
 * TypeSafe / Jev vs Zurvn — R&D board.
 * Source: research/2026-09-21/typesafe-jev-system-one.md
 * Shareable: https://serviceghost.ai/team/rnd
 */
export default function TypesafeJevCanvas() {
  const [tab, setTab] = useCanvasState<Tab>("tab", "verdict");
  const dispatch = useCanvasAction();
  const openDoc = (path: string) => dispatch({ type: "openFile", path });

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1100 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>TypeSafe / Jev vs Zurvn</H1>
          <Spacer />
          <Pill tone="warning" active>
            System 1 only
          </Pill>
          <Pill tone="info" active>
            2026-09-21
          </Pill>
        </Row>
        <Text tone="secondary">
          Fast typed-decision API. Same Kahneman slogan as our stack. Not the memory engine.
          No vendor white paper. Not Job Capture copy.
        </Text>
      </Stack>

      <Callout tone="warning" title="Fence">
        Do not put TypeSafe, System One, or Jev on Job Capture cold. Launch Calls stay P0. If we
        ever call this API, it sits behind Zurvn — never instead of it.
      </Callout>

      <Row gap={12}>
        <Stat value="~100 ms" label="Jev latency" />
        <Stat value="$0.042" label="Per million input tokens" />
        <Stat value="0" label="TypeSafe papers published" tone="warning" />
        <Stat value="System 1" label="Overlap with Zurvn" tone="success" />
      </Row>

      <Row gap={8} wrap>
        {(
          [
            ["verdict", "Verdict"],
            ["system", "What it is"],
            ["vs-zurvn", "vs Zurvn"],
            ["papers", "Papers"],
            ["almeida", "Almeida → Zurvn"],
            ["if-ever", "If we ever call it"],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            variant={tab === id ? "primary" : "secondary"}
            onClick={() => setTab(id)}
          >
            {label}
          </Button>
        ))}
      </Row>

      <Divider />

      {tab === "verdict" && (
        <Stack gap={16}>
          <H2>Related at System 1. Not Zurvn’s core.</H2>
          <Text>
            Jev: unstructured state in, Choice / Score / Noul probabilities out, no text, no
            memory. TypeSafe’s manifesto even calls this neuro-symbolic “smart if-statements.”
            Their symbolic half is your code this request. Zurvn’s is the company’s lasting
            graph — rules, permissions, evidence, lock / correct / forget.
          </Text>
          <Table
            headers={["Layer", "Jev", "Zurvn"]}
            rows={[
              ["Job", "Judgment primitive", "Memory + policy engine"],
              ["Kahneman", "System 1 only", "1 + 2 + meta-cognition"],
              ["Symbols live in", "This-request JSON + ifs", "Tenant graph + write policy"],
              ["Persistence", "None", "Lock / correct / forget"],
              ["Fit", "Possible vendor behind Zurvn", "The brain SG and Arc consume"],
            ]}
          />
          <Row gap={8} wrap>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-09-21/typesafe-jev-system-one.md")}
            >
              Open full note
            </Button>
            <Button variant="secondary" onClick={() => openDoc("docs/ZURVN.md")}>
              Open Zurvn lock
            </Button>
          </Row>
        </Stack>
      )}

      {tab === "system" && (
        <Stack gap={16}>
          <H2>System One + Jev (jev-1.13.0)</H2>
          <Text>
            SF lab, ~$40M seed (DCVC), launched 2026-09-15. CEO Diogo Almeida co-invented RLHF /
            InstructGPT, then left OpenAI to train for calibrated decisions instead of preferred
            chat.
          </Text>
          <Table
            headers={["Primitive", "Asks", "Returns"]}
            rows={[
              ["Choice", "Which option?", "choice + probabilities + confidence"],
              ["Score", "Where on a rubric?", "score + level probabilities + confidence"],
              ["Noul", "Is this true?", "P(yes) in 0–1 (no separate confidence)"],
            ]}
          />
          <Table
            headers={["Spec", "Value"]}
            rows={[
              ["Endpoint", "POST api.typesafe.ai/v1/systemone"],
              ["Training", "RLCD — named objective, unpublished recipe; synthetic data"],
              ["Sampler", "Parallel (all questions, one pass) — not token-by-token"],
              ["Price / speed", "$0.042/MTok in, output free; 70–500 ms"],
              ["Limits", "64k context; text only; English best; no customer LoRA"],
            ]}
          />
          <Callout tone="info" title="Zero hallucinations means schema, not truth">
            It cannot emit an undeclared option. It can still pick the wrong declared option.
            Confidence is the HITL gate. They admit Noul/Choice identities need not hold.
          </Callout>
        </Stack>
      )}

      {tab === "vs-zurvn" && (
        <Stack gap={16}>
          <H2>Where it sits on our stack</H2>
          <Table
            headers={["Zurvn layer", "Jev?"]}
            rows={[
              [
                "Neural / grounding",
                "Yes as a possible implementer — intent, urgency, in-area, jailbreak",
              ],
              ["Symbolic graph + rules", "No. Criteria strings are prompts, not a ledger."],
              ["Write policy / lock / forget", "No. Stateless."],
              [
                "Meta-cognition",
                "Partial: calibrated p. Missing contradiction-over-time and owner override.",
              ],
            ]}
          />
          <Callout tone="danger" title="Without Zurvn">
            Faster routing that still forgets the owner’s hours, claim whitelist, and last
            correction. Same failure as “embeddings-only memory.”
          </Callout>
          <Row gap={8} wrap>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-08-01/neurosymbolic-ai-synthesis.md")}
            >
              Open NeSy synthesis
            </Button>
          </Row>
        </Stack>
      )}

      {tab === "papers" && (
        <Stack gap={16}>
          <H2>No TypeSafe white paper</H2>
          <Text>
            RLCD is a name and a goal. Read Almeida’s InstructGPT work plus independent
            calibration/RL papers. NeSy catalog stays the System 2 literature.
          </Text>
          <Table
            headers={["Paper", "ID", "Why"]}
            rows={[
              ["InstructGPT (Almeida / RLHF)", "2203.02155", "The objective they now reject"],
              ["On Calibration of Modern NNs", "1706.04599", "ECE they have not published"],
              ["Calibration-aware RL for LLM decisions", "2601.13284", "Closest public cousin"],
              ["RLVR hurts calibration", "2603.09117", "Independent echo of their foil"],
              ["Reward calibration in RLHF", "2410.09724", "Overconfidence they cite"],
              ["Rewarding Doubt", "2503.02623", "Train honest uncertainty"],
            ]}
          />
          <Callout tone="info" title="Architecture rumor, not a fact">
            typesafe-ai/LLaDA exists (diffusion LMs). Parallel sampling is consistent. Do not
            claim Jev is LLaDA.
          </Callout>
        </Stack>
      )}

      {tab === "almeida" && (
        <Stack gap={16}>
          <H2>Steal the objective, not Jev</H2>
          <Text>
            Almeida is a starred InstructGPT author who now argues RLHF put the human in the
            loop by construction. Read him as a negative print of ChatGPT-era post-training.
            Zurvn still has to build System 2 + meta-cognition — he did not.
          </Text>
          <Table
            headers={["His writing", "Zurvn rule"]}
            rows={[
              ["Bitterest Lesson / Fig. 31", "Right task > scale. Task = durable truth + unknown."],
              ["InstructGPT alignment tax + KL-from-SFT", "Neural updates must not overwrite locked graph."],
              ["Reward-model punishes visible doubt", "Unknown is first-class. Never train abstain away."],
              ["KV cache essay (N×T re-reads)", "Memory lives outside the prompt — graph, not context."],
              ["API shape follows objective", "Typed fact/rule/unknown/evidence, not a chatbot on GHL."],
              ["Lies, Damned Lies", "Private evals: invented coverage, lock violations."],
            ]}
          />
          <Row gap={8} wrap>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-09-21/almeida-zurvn-dossier.md")}
            >
              Open Almeida dossier
            </Button>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-09-21/raw/almeida-bibliography.md")}
            >
              Open bibliography
            </Button>
          </Row>
        </Stack>
      )}

      {tab === "if-ever" && (
        <Stack gap={16}>
          <H2>Behind Zurvn only — not a commit</H2>
          <Table
            headers={["Call site", "Jev question", "Still owned by"]}
            rows={[
              ["Capture", "Urgency / want-a-person / emergency language", "Hours, geo, slots"],
              ["Guardrails", "Jailbreak / forbidden claim score", "Brand graph"],
              ["HITL", "Confidence below threshold → CSR", "Unknown as first-class state"],
            ]}
          />
          <Callout tone="warning" title="Keep in code / graph">
            Arithmetic, dates, counts, price floors stay in code. Brand claims stay in the graph.
            Do not stall Launch Calls to wire this.
          </Callout>
          <Row gap={8} wrap>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-09-21/typesafe-jev-system-one.md")}
            >
              Open full note
            </Button>
            <Button variant="secondary" onClick={() => openDoc("lib/team/handouts.ts")}>
              Open /team/rnd source
            </Button>
          </Row>
        </Stack>
      )}
    </Stack>
  );
}
