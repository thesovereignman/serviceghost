import {
  Stack,
  H1,
  H2,
  H3,
  Text,
  Row,
  Grid,
  Card,
  CardHeader,
  CardBody,
  Stat,
  Pill,
  Table,
  Divider,
  Callout,
  Button,
  Spacer,
  TodoListCard,
  useCanvasState,
  useCanvasAction,
} from "cursor/canvas";

type Tab = "now" | "plan" | "offers" | "sdr" | "stack" | "docs";

const FOUNDER_TODOS = [
  { id: "ghl", content: "GHL sales pipeline stages live (incl. Assessment)", status: "pending" as const },
  { id: "cal", content: "Launch Call calendar + booking link (≥8 real slots/week)", status: "pending" as const },
  { id: "scorecard", content: "Job Leak Scorecard 1-pager ≤24h SLA (never say audit)", status: "pending" as const },
  { id: "assess", content: "Assessment pack: discovery + slides + review ($999)", status: "pending" as const },
  { id: "warm10", content: "Text 10 known owners guinea-pig Assessment", status: "pending" as const },
  { id: "meetup", content: "Book first AI for home-service owners meetup + RSVP", status: "pending" as const },
  { id: "queue", content: "TOP_300 loaded in GHL + CSV backup", status: "pending" as const },
  { id: "dialer", content: "Caller ID / dialer + SDR Day −1 dry run", status: "pending" as const },
  { id: "comp", content: "SDR: $1,200/mo × 3 + SPIFs (booked $25 / showed $75 / deposit $150)", status: "pending" as const },
  { id: "snap", content: "Master GHL snapshot cloneable into CLIENT account", status: "pending" as const },
  { id: "pay", content: "50% deposit + Assessment payment links ready", status: "pending" as const },
  { id: "omega", content: "Run omega-staging/MIGRATE-2A-ON-MAC.sh onto Omega SSD", status: "pending" as const },
];

export default function ServiceGhostOpsCanvas() {
  const [tab, setTab] = useCanvasState<Tab>("tab", "now");
  const dispatch = useCanvasAction();
  const openDoc = (path: string) => dispatch({ type: "openFile", path });

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1100 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Service Ghost — Full Plan</H1>
          <Spacer />
          <Pill tone="success" active>
            CANON
          </Pill>
          <Pill tone="warning" active>
            P0 NOW
          </Pill>
        </Row>
        <Text tone="secondary">
          Updated 2026-08-01 · Assessment dual-track · Concierge · client-owned GHL · warm + meetup
        </Text>
      </Stack>

      <Callout tone="success" title="Wall one-liner (outcome)">
        Money trades get phones covered and a live job-capture site in 72 hours — so missed calls
        become booked jobs while the owner stays on the tools.
      </Callout>

      <Row gap={8} wrap>
        {(
          [
            ["now", "What's next"],
            ["plan", "Build plan"],
            ["offers", "Offers + how sold"],
            ["sdr", "SDR hire"],
            ["stack", "Stack + fence"],
            ["docs", "Docs"],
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

      {tab === "now" && <NowTab openDoc={openDoc} />}
      {tab === "plan" && <PlanTab openDoc={openDoc} />}
      {tab === "offers" && <OffersTab openDoc={openDoc} />}
      {tab === "sdr" && <SdrTab openDoc={openDoc} />}
      {tab === "stack" && <StackTab openDoc={openDoc} />}
      {tab === "docs" && <DocsTab openDoc={openDoc} />}
    </Stack>
  );
}

function NowTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Callout tone="info" title="Single next action">
        Finish GHL + deposit + client-owned snapshot. Send 10 warm Assessment texts. Book first
        meetup. SDR Day −1 → dial TOP_300. First Job Capture deposit → install ≤72h → partner
        foundation → Optimize → Automate.
      </Callout>

      <Grid columns={4} gap={12}>
        <Stat value="P0" label="Current phase" tone="warning" />
        <Stat value="$50k/mo" label="Near-term north star" />
        <Stat value="4/wk" label="Install capacity" />
        <Stat value="$999" label="Assessment gate" tone="info" />
      </Grid>

      <H2>North stars</H2>
      <Table
        headers={["Metric", "Owner", "Target"]}
        rows={[
          ["Launch Calls booked / week", "SDR", "Fill open founder slots (~8 if calendar has 8+)"],
          ["Assessments booked (warm)", "You", "1–3 from warm-10 guinea pigs"],
          ["Cash + Agent/Concierge MRR", "You (closer)", "First deposit → first install ≤72h"],
          ["Week 3 SDR kill/fix", "You", "<4 books/week at ≥300 dials → fix or cut"],
        ]}
        rowTone={["info", "info", "success", "warning"]}
        striped
      />

      <H2>Founder critical path (P0)</H2>
      <TodoListCard todos={FOUNDER_TODOS} defaultExpanded />

      <Row gap={8} wrap>
        <Button variant="primary" onClick={() => openDoc("docs/sdr/FOUNDER-PREP.md")}>
          Founder prep
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/plans/warm-pipeline-and-meetup.md")}>
          Warm + meetup
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/canvases/sg-offers-sdr.canvas.tsx")}>
          Offer cheat sheet
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc("docs/canvases/team-playbooks-index.canvas.tsx")}
        >
          Team playbooks
        </Button>
      </Row>
    </Stack>
  );
}

function PlanTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <H2>Phase map (do in order)</H2>
      <Table
        headers={["Phase", "Name", "When", "Exit"]}
        rows={[
          ["P0", "Revenue ops", "NOW", "≥1 paid install; warm+meetup started"],
          ["P1", "Fulfillment polish", "After first install", "Assess→Optimize→Automate; invoice #2"],
          ["P2", "Site / brand match", "After first cash", "serviceghost.ai matches Job Capture"],
          ["P3", "Hub coding gaps", "After first cash", "Lead → GHL without CSV happy path"],
          ["P4", "MotherDuck ops analytics", "≥5 installs or ≥3 MRR", "SQL answers weekly cash/MRR"],
          ["P5", "ClickHouse (forced only)", "Volume bottleneck", "Only if MotherDuck insufficient"],
        ]}
        rowTone={["warning", "neutral", "neutral", "neutral", "info", "neutral"]}
        striped
      />

      <H3>P0 checklist</H3>
      <Table
        headers={["#", "Work", "Done when"]}
        rows={[
          ["1", "GHL sales pipeline", "Stages incl. Assessment"],
          ["2", "Launch Call calendar", "Book in <30s"],
          ["3", "Deposit + Assessment pay", "Links ready"],
          ["4", "Master client snapshot", "Clone into THEIR GHL"],
          ["5", "Scorecard + Assessment pack", "Templates runnable"],
          ["6", "Warm 10 + meetup date", "Texts sent; RSVP live"],
          ["7", "Dial TOP_300 + SDR", "≥1 Launch Call"],
          ["8", "First deposit → install", "Site live ≤72h + partner foundation"],
        ]}
        striped
      />

      <Card>
        <CardHeader trailing={<Pill tone="info">Fulfillment</Pill>}>
          Assess → Optimize → Automate
        </CardHeader>
        <CardBody>
          <Text>
            Map the leak, fix the process before you automate it, then wire Ghost recipes. Partner
            owns week-1 foundation (context/brand/hours). Retain line: they could tweak it themselves
            — they pay so it actually gets done.
          </Text>
        </CardBody>
      </Card>

      <Button variant="secondary" onClick={() => openDoc("docs/plans/service-ghost-build-plan.md")}>
        Open build plan
      </Button>
    </Stack>
  );
}

function OffersTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Callout tone="info" title="How we sell (overall)">
        Cold: dial → Scorecard bridge → Launch Call → Jason closes A/B/C → deposit → snapshot in
        their GHL. Warm: Assessment $999 → recommend path. SDR sets cold. Founder owns warm +
        Concierge.
      </Callout>

      <Grid columns={2} gap={12}>
        <Card>
          <CardHeader trailing={<Pill tone="warning" active>Free</Pill>}>
            Job Leak Scorecard
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Stat value="Free" label="Cold attraction" tone="warning" />
              <Text>
                One-page site/mobile leak grade + fixes. Soft open. Always pair with a Launch Call.
                Never call it an audit.
              </Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader trailing={<Pill tone="info" active>Paid gate</Pill>}>
            Service Ghost Assessment
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Stat value="$999" label="Warm / custom" tone="info" />
              <Text>
                Discovery + slide report + review. Scopes A/B/C/Concierge. Refund if no clear map.
                Mandatory before custom builds.
              </Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader trailing={<Pill tone="success" active>Default</Pill>}>
            Job Capture Launch
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Stat value="$4,997" label="Grand Slam · C" tone="success" />
              <Text>
                Live GHL site ≤72h + Ghost Agent + month 1. Default when site weak + phones hurt.
                Client owns the account.
              </Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader trailing={<Pill active>Downsell</Pill>}>Website Launch</CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Stat value="$1,997" label="SKU A" />
              <Text>Site-only DFY in ~72h. Closer downsell — not the dialer lead.</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader trailing={<Pill tone="info" active>Continuity</Pill>}>Ghost Agent</CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Stat value="$997+$497/mo" label="SKU B" tone="info" />
              <Text>
                Missed/after-hours/estimate follow-up → calendar. Raise if yes-rate too high.
              </Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader trailing={<Pill tone="success" active>Continuity+</Pill>}>
            Ghost Concierge
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Stat value="~$1,200/mo+" label="B+" tone="success" />
              <Text>
                Agent + ~2×45 min/mo + async. Start here for proof; raise after every immediate yes.
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <Button variant="primary" onClick={() => openDoc("docs/canvases/sg-offers-sdr.canvas.tsx")}>
        Full offer canvas for SDR
      </Button>
    </Stack>
  );
}

function SdrTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Callout tone="success" title="Role">
        3-mo contractor @ $3,600 ($1,200/mo). Books Launch Calls for Job Capture. Jason closes.
        Warm Assessments + meetup = founder-owned.
      </Callout>

      <Grid columns={4} gap={12}>
        <Stat value="$1,200" label="Base / mo" />
        <Stat value="$25" label="SPIF booked" />
        <Stat value="$75" label="SPIF showed" tone="warning" />
        <Stat value="$150" label="SPIF deposit" tone="success" />
      </Grid>

      <H2>Steady KPIs</H2>
      <Table
        headers={["Metric", "Target"]}
        rows={[
          ["Dials / week", "400–500"],
          ["Connects / week", "40–60"],
          ["Launch Calls booked", "Fill open founder slots"],
          ["Hours", "~15–20 hrs/week dialing + logging"],
          ["Week 3 rule", "≥300 dials and <4 books → fix or cut"],
        ]}
        striped
      />

      <Row gap={8} wrap>
        <Button variant="primary" onClick={() => openDoc("docs/sdr/ONBOARDING-PACKET.md")}>
          Onboarding packet
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/sdr/PLAYBOOK.md")}>
          Playbook
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/canvases/sg-offers-sdr.canvas.tsx")}>
          Offers canvas
        </Button>
      </Row>
    </Stack>
  );
}

function StackTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <H2>Operating stack</H2>
      <Table
        headers={["Layer", "System"]}
        rows={[
          ["Brand / promise", "Service Ghost only (Prospecting Hub = repo alias)"],
          ["Client OS / CRM / sites / phone AI", "GoHighLevel — CLIENT-OWNED"],
          ["Acquisition", "HOT git · cold dial + warm Assessment + meetup"],
          ["Strategy / leads / brand", "Omega · 8. Service Ghost/"],
          ["Fulfillment frame", "Assess → Optimize → Automate · partner foundation"],
          ["Ops analytics (later)", "MotherDuck (P4) — not a client SKU"],
        ]}
        striped
      />

      <H2>Funnel spine</H2>
      <Text>
        Cold: TOP_300 → Scorecard → Launch Call → Won A/B/C → Deposit → Site in their GHL ≤72h →
        Partner foundation → Optimize → Ghost Agent → Day-7/30 (accountability line) → referral.
        Warm: Assessment $999 → same install path.
      </Text>

      <Card>
        <CardHeader trailing={<Pill tone="warning">Fence / partner</Pill>}>
          Sagan Passport (research)
        </CardHeader>
        <CardBody>
          <Text>
            Same ICP, different product (global hires + custom AI factory). Fence on dials. Optional
            partner after install. Do not merge into Grand Slam.
          </Text>
        </CardBody>
      </Card>

      <Button variant="secondary" onClick={() => openDoc("docs/omega-venture/VISION.md")}>
        Vision one-pager
      </Button>
    </Stack>
  );
}

function DocsTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <H2>Source of truth</H2>
      <Table
        headers={["Doc", "Role"]}
        rows={[
          ["docs/SERVICE-GHOST-HANDOFF.md", "Full canon / memory"],
          ["docs/plans/sg-model-updates-2026-08-01.md", "2026-08-01 decisions"],
          ["docs/plans/warm-pipeline-and-meetup.md", "Warm 10 + meetup"],
          ["docs/plans/service-ghost-build-plan.md", "P0→P5"],
          ["docs/sdr/", "SDR pack"],
          ["docs/canvases/sg-offers-sdr.canvas.tsx", "Offer cheat sheet"],
          ["docs/canvases/team-playbooks-index.canvas.tsx", "Benjamin / Shadin / specialist handouts"],
          [".agents/product-marketing.md", "v4 offer + voice"],
        ]}
        striped
      />

      <Row gap={8} wrap>
        <Button variant="primary" onClick={() => openDoc("docs/SERVICE-GHOST-HANDOFF.md")}>
          Handoff
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc("docs/canvases/team-playbooks-index.canvas.tsx")}
        >
          Team playbooks
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/plans/sg-model-updates-2026-08-01.md")}>
          Model updates
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/plans/warm-pipeline-and-meetup.md")}>
          Warm + meetup
        </Button>
      </Row>

      <Callout tone="neutral" title="Retain line (say out loud)">
        You could tweak this yourself — you pay so it actually gets done.
      </Callout>
    </Stack>
  );
}
