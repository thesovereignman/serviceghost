import {
  Stack,
  H1,
  H2,
  Text,
  Row,
  Card,
  CardHeader,
  CardBody,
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

type Tab = "portfolio" | "verdict" | "stack" | "surfaces" | "papers" | "opens";

/**
 * Neurosymbolic AI R&D board for Jason / technical co-builder.
 * Source markdown: research/2026-08-01/
 * Shareable: https://serviceghost.ai/team/rnd
 */
export default function NeurosymbolicRdCanvas() {
  const [tab, setTab] = useCanvasState<Tab>("tab", "portfolio");
  const dispatch = useCanvasAction();
  const openDoc = (path: string) => dispatch({ type: "openFile", path });

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1100 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Zurvn engine — neurosymbolic R&amp;D</H1>
          <Spacer />
          <Pill tone="success" active>
            Engine lock
          </Pill>
          <Pill tone="info" active>
            2026-08-16
          </Pill>
        </Row>
        <Text tone="secondary">
          Neurosymbolic layer → Zurvn (core engine) → Company Arc + Service Ghost. Shared engine.
          Separate brands, GTM, and tenants. Job Capture owners never hear “neurosymbolic.”
        </Text>
      </Stack>

      <Callout tone="warning" title="Fence">
        SG public language: “it remembers,” “knows your rules,” “won’t invent,” “asks before
        changing the plan.” No Zurvn or Company Arc on the dialer. Launch Calls stay P0.
      </Callout>

      <Row gap={12}>
        <Stat value="13" label="Primary papers" />
        <Stat value="5%" label="NeSy papers on meta-cognition" tone="warning" />
        <Stat value="LLM→Symbolic" label="Preferred integration" tone="success" />
        <Stat value="Unknown" label="First-class state" />
      </Row>

      <Row gap={8} wrap>
        {(
          [
            ["portfolio", "Portfolio"],
            ["verdict", "Verdict"],
            ["stack", "Stack"],
            ["surfaces", "Surfaces"],
            ["papers", "Papers"],
            ["opens", "Open questions"],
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

      {tab === "portfolio" && (
        <Stack gap={16}>
          <H2>How the stack sits</H2>
          <Table
            headers={["Layer", "Role", "Public?"]}
            rows={[
              [
                "Neurosymbolic",
                "Technology: neural + symbolic + write policy + meta-cognition",
                "Never on cold",
              ],
              ["Zurvn", "Shared engine that implements the layer", "Not a Job Capture SKU"],
              ["Company Arc", "App — AI cofounder / company-building", "Arc GTM only"],
              ["Service Ghost", "App — Job Capture for money trades", "Scorecard / Launch $4,997"],
            ]}
          />
          <Callout tone="success" title="Build once">
            Memory core lives in Zurvn. Service Ghost and Company Arc consume it. Do not fork a
            second brain inside Job Capture Hub. Tenant isolation is hard.
          </Callout>
          <Row gap={8} wrap>
            <Button variant="secondary" onClick={() => openDoc("docs/ZURVN.md")}>
              Open Zurvn lock
            </Button>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-08-01/neurosymbolic-ai-synthesis.md")}
            >
              Open synthesis
            </Button>
          </Row>
        </Stack>
      )}

      {tab === "verdict" && (
        <Stack gap={16}>
          <H2>Why this is the internal name</H2>
          <Text>
            Literature 2020–2026 supports the split Service Ghost already sketched: System 1
            (perception) vs System 2 (rules). Most papers under-invest in explainability and
            meta-cognition — the layers owners will judge (“does it remember correctly?” / “why
            this action?” / “can I lock this?”).
          </Text>
          <Table
            headers={["Do", "Don't"]}
            rows={[
              [
                "Graph + rules + approval gates first",
                "Embeddings-only “memory”",
              ],
              [
                "LLM proposes; symbolic verifies",
                "End-to-end NeSy model per trade",
              ],
              [
                "Unknown / abstain / escalate",
                "Promote one LLM pass to positioning",
              ],
              [
                "Show “What Ghost believes”",
                "Lead marketing with ontology jargon",
              ],
            ]}
          />
          <Row gap={8} wrap>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-08-01/neurosymbolic-ai-synthesis.md")}
            >
              Open synthesis
            </Button>
            <Button
              variant="secondary"
              onClick={() => openDoc("research/2026-07-31/landscape-and-product-strategy.md")}
            >
              Open landscape
            </Button>
            <Button
              variant="secondary"
              onClick={() => openDoc("docs/plans/ghost-growth-technical-build-plan.md")}
            >
              Open Ghost Growth §5
            </Button>
            <Button variant="secondary" onClick={() => openDoc("docs/ZURVN.md")}>
              Open Zurvn lock
            </Button>
          </Row>
        </Stack>
      )}

      {tab === "stack" && (
        <Stack gap={16}>
          <H2>Recommended internal stack</H2>
          <Card>
            <CardHeader>Neural → Ground → Symbolic → Agent → Meta</CardHeader>
            <CardBody>
              <Stack gap={6}>
                <Text>1. Neural: calls · site · reviews · photos · SMS · CRM crumbs</Text>
                <Text>2. Grounding: foundation models extract candidate facts / intents</Text>
                <Text>3. Symbolic: business graph + rules + permissions + brand locks</Text>
                <Text>4. Agent: retrieve → propose → verify → HITL if required → execute → write</Text>
                <Text>5. Meta: confidence · contradiction · lock / correct / forget · decision memory</Text>
              </Stack>
            </CardBody>
          </Card>
          <Table
            headers={["Class", "Examples", "Write authority"]}
            rows={[
              ["Hard facts", "Name, geo, hours, licenses", "Owner confirm if high impact"],
              ["Commercial rules", "Offers, floors, exclusions", "Owner / ops approve"],
              ["Permissions", "Consent, frequency, DNC", "System enforced"],
              ["Brand likeness", "Voice, forbidden claims", "Owner lockable"],
              ["Evidence", "Spend, leads, bookings", "System measured"],
              ["Decision memory", "Hypothesis → result", "System + review"],
            ]}
          />
        </Stack>
      )}

      {tab === "surfaces" && (
        <Stack gap={16}>
          <H2>Implications by product surface</H2>
          <Table
            headers={["Surface", "Neural", "Symbolic / meta"]}
            rows={[
              [
                "Job Capture",
                "Intent, urgency, address",
                "Hours, serviceability — never invent coverage",
              ],
              [
                "Plan / Create",
                "Draft in likeness",
                "Approved offers + claim whitelist",
              ],
              [
                "Customers / Results",
                "Summarize objections",
                "Consent, attribution, close the loop",
              ],
              [
                "SG sales (internal)",
                "Same architecture",
                "Different tenant — do not mix with client ontology",
              ],
            ]}
          />
          <Callout tone="info" title="Build order">
            Typed business graph + write policy before clever learning. Ghost Growth engineer brief
            already lists this as P0 memory core.
          </Callout>
        </Stack>
      )}

      {tab === "papers" && (
        <Stack gap={16}>
          <H2>Builder reading order</H2>
          <Table
            headers={["#", "Paper", "Why"]}
            rows={[
              ["1", "Garcez & Lamb — 3rd Wave", "Why hybrid"],
              ["2", "Colelough & Regli — NeSy 2024", "Map + meta-cognition gap"],
              ["3", "Yang et al. — LLM × NeSy", "Integration patterns"],
              ["4", "Cunnington — NeSyGPT", "Foundation-model grounding"],
              ["5", "DeLong et al. — KG reasoning", "Business graph"],
              ["6", "Yang et al. — Graph agent memory", "Implementation substrate"],
              ["7", "arXiv:2603.07670 — Agent memory", "Write–manage–read"],
              ["8", "Riegel et al. — IBM LNN", "Unknown vs false"],
              ["9", "Jaldi et al. — Education / NaPA", "Agent + KG + RAG transfer only"],
            ]}
          />
          <Button
            variant="secondary"
            onClick={() => openDoc("research/2026-08-01/raw/neurosymbolic-paper-catalog.md")}
          >
            Open full catalog
          </Button>
        </Stack>
      )}

      {tab === "opens" && (
        <Stack gap={16}>
          <H2>Open questions</H2>
          <Table
            headers={["#", "Question"]}
            rows={[
              ["1", "Minimum viable business graph for a 72-hour roof / HVAC / plumb / elec install?"],
              ["2", "Which writes are hard-gated vs soft-gated inside policy?"],
              ["3", "Decision memory per-business only, or anonymized trade/geo priors?"],
              ["4", "GHL as system-of-record vs SG symbolic ledger authority?"],
              ["5", "Owner-visible language that fully replaces “neurosymbolic”?"],
            ]}
          />
          <Text tone="secondary">
            Imported 2026-08-16 from archived service-ghost PR #1 (bc-bedaafeb). Shareable brief:
            serviceghost.ai/team/rnd
          </Text>
        </Stack>
      )}
    </Stack>
  );
}
