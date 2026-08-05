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
  TodoList,
  UsageBar,
  CollapsibleSection,
  Code,
  useCanvasState,
  useCanvasAction,
  useHostTheme,
} from "cursor/canvas";

type Tab = "now" | "phases" | "founder" | "sdr" | "brain" | "paths";

const OMEGA = "/Volumes/Omega SSD/8. Service Ghost";
const SESSION = `${OMEGA}/06_Agent-Sessions/2026-07-28-sdr-build-motherduck`;
const SDR = `${OMEGA}/01_Leads/sdr-pack`;
const PLANS = `${OMEGA}/05_Plans`;
const TOP_300 = `${OMEGA}/Leads/00_Strategy/parallel_tracks/campaigns/01_serviceghost/SG_TODAY_TOP_300.csv`;
const TOP_300_BACKUP = `${OMEGA}/Leads/00_Strategy/parallel_tracks/campaigns/01_serviceghost/SG_DIAL_MONEY_WEBSITE_FIRST.csv`;

const FOUNDER_TODOS = [
  {
    id: "ghl",
    content: "GHL sales pipeline stages live (FOUNDER-GHL-CHECKLIST §1)",
    status: "pending" as const,
  },
  {
    id: "cal",
    content: "Launch Call calendar + booking link (≥8 real slots/week)",
    status: "pending" as const,
  },
  {
    id: "audit",
    content: "Job Leak Audit template ready — practice one send vs TOP_300 F-grade",
    status: "completed" as const,
  },
  {
    id: "queue",
    content: "TOP_300 loaded in GHL / shared dial sheet (300 website_first)",
    status: "pending" as const,
  },
  {
    id: "dialer",
    content: "Caller ID / dialer provisioned; SDR can place test outbound",
    status: "pending" as const,
  },
  {
    id: "comp",
    content: "Contractor: $1,200/mo + SPIFs (booked $25 · showed $75 · deposit $150)",
    status: "pending" as const,
  },
  {
    id: "dry",
    content: "Day −1 dry run (fake Launch Call + opener + stage moves)",
    status: "pending" as const,
  },
  {
    id: "pay",
    content: "Deposit link + master snapshot ready before first close",
    status: "pending" as const,
  },
];

const GHL_SECTIONS = [
  {
    id: "s1",
    title: "1. Sales location + pipeline",
    items: [
      "Open / create location: Service Ghost Sales",
      "Stages: New Lead → Attempted → Connected → Launch Call Booked → Showed → Won A/B/C → Deposit Paid → Installing → Live → Retained → Lost / Nurture",
      "Tags: website_first · job_capture · ai_agent_first · money_trade · audit_sent",
      "SDR user invited (log + book only — no snapshot/payment admin)",
    ],
  },
  {
    id: "s2",
    title: "2. Launch Call calendar",
    items: [
      "Event: Launch Call · 15–20 min",
      "Public booking link works in <30s on phone",
      "≥8 open slots/week you will actually take",
      "Time zone correct; link bookmarked for SDR + audits",
    ],
  },
  {
    id: "s3",
    title: "3. Dial queue load",
    items: [
      "300 rows present (website_first; grades mostly F/D)",
      "Import / list in GHL sales location or shared sheet",
      "CSV backup path shared with SDR",
      "Capital / MSP lists out of this dialer",
    ],
  },
  {
    id: "s4",
    title: "4. Dialer / caller ID",
    items: [
      "Softphone or GHL calling with legit / local-ish caller ID",
      "SDR can place a test outbound call",
      "Disposition habit: every attempt → stage move + note",
    ],
  },
  {
    id: "s5",
    title: "5. SMS / email templates (optional Day 1)",
    items: [
      "Missed-you / audit send / Launch Call confirm",
      "Opt-out line live",
      "Human approve before any bulk nurture",
    ],
  },
  {
    id: "s6",
    title: "6. Attraction deliverable",
    items: [
      "JOB-LEAK-AUDIT-TEMPLATE.md ready (done)",
      "Fill + send one sample in ≤24h",
      "Calendar link embedded in every audit send",
    ],
  },
  {
    id: "s7",
    title: "7. Before first close",
    items: [
      "Deposit method: Stripe / GHL invoice / ACH",
      "50% deposit language ready on Launch Call",
      "Master client snapshot cloneable",
      "Products match locked prices (C = $4,997)",
    ],
  },
  {
    id: "s8",
    title: "8. Day −1 dry run (30 min)",
    items: [
      "SDR moves test contact through stages",
      "Books fake Launch Call on your calendar",
      "Reads opener once; you correct tone",
      "ICP: roof / HVAC / plumb / elec / home services only",
    ],
  },
] as const;

const PHASES = [
  {
    id: "P0",
    name: "Revenue ops",
    when: "NOW",
    status: "active" as const,
    exit: "≥1 paid install; snapshot cloneable",
    tone: "warning" as const,
  },
  {
    id: "P1",
    name: "Fulfillment polish",
    when: "After first install",
    status: "queued" as const,
    exit: "3 installs on same recipe; invoice #2",
    tone: undefined,
  },
  {
    id: "P2",
    name: "Site / brand match",
    when: "After first cash",
    status: "queued" as const,
    exit: "Homepage ≠ SEO SaaS / beauty PLG",
    tone: undefined,
  },
  {
    id: "P3",
    name: "Hub coding gaps",
    when: "After first cash",
    status: "queued" as const,
    exit: "Lead → GHL without CSV happy path",
    tone: undefined,
  },
  {
    id: "P4",
    name: "MotherDuck ops analytics",
    when: "≥5 installs or ≥3 GA MRR",
    status: "parked" as const,
    exit: "One SQL answers weekly cash/MRR",
    tone: "info" as const,
  },
  {
    id: "P5",
    name: "ClickHouse (forced only)",
    when: "Volume bottleneck",
    status: "parked" as const,
    exit: "Only if MotherDuck insufficient",
    tone: undefined,
  },
];

const SDR_PACK = [
  { file: "ONBOARDING-PACKET.md", who: "SDR first", role: "Vision, KPIs, daily routine, stay/kill" },
  { file: "PLAYBOOK.md", who: "SDR daily", role: "Scripts, SKUs, objections, dial SOP" },
  { file: "FOUNDER-PREP.md", who: "You", role: "Finish before Day 1 or they idle" },
  { file: "FOUNDER-GHL-CHECKLIST.md", who: "You", role: "Human click-path in GHL" },
  { file: "JOB-LEAK-AUDIT-TEMPLATE.md", who: "You", role: "ATTR 1-pager · ≤24h SLA" },
  { file: "ONBOARDING.md", who: "SDR", role: "Day 0 → Week 1 ramp" },
  { file: "100M-BRAIN-AUDIT.md", who: "You", role: "Offers/Leads/money-model pass" },
  { file: "OMEGA-SYNC.md", who: "You", role: "Deepen packet from Omega brain" },
];

export default function ServiceGhostOpsCanvas() {
  const [tab, setTab] = useCanvasState<Tab>("tab", "now");
  const theme = useHostTheme();
  const dispatch = useCanvasAction();
  const openDoc = (path: string) => dispatch({ type: "openFile", path });

  const founderDone = FOUNDER_TODOS.filter((t) => t.status === "completed").length;
  const founderTotal = FOUNDER_TODOS.length;

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1120 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Service Ghost — Ops Canvas</H1>
          <Spacer />
          <Pill active>CANON</Pill>
          <Pill active>P0 LIVE</Pill>
          <Pill>P4 PARKED</Pill>
        </Row>
        <Text tone="secondary">
          Full session state · founder prep · SDR pack · TOP_300 · blockers · next actions.
          MotherDuck is ops-only and stays parked until P4 trigger.
        </Text>
      </Stack>

      <Grid columns={4} gap={12}>
        <Stat value="P0" label="Current phase" tone="warning" />
        <Stat value={`${founderDone}/${founderTotal}`} label="Founder prep done" />
        <Stat value="300" label="TOP_300 rows ready" tone="success" />
        <Stat value="$3,600" label="SDR 3-mo cost" />
      </Grid>

      <UsageBar
        total={6}
        topLeftLabel="Phase progress"
        topRightLabel="P0 active · P4–P5 parked"
        segments={[
          { id: "p0", value: 1, color: "orange" },
          { id: "rest", value: 0, color: "gray" },
        ]}
      />

      <Row gap={8} wrap>
        <Button variant={tab === "now" ? "primary" : "secondary"} onClick={() => setTab("now")}>
          What's next
        </Button>
        <Button
          variant={tab === "phases" ? "primary" : "secondary"}
          onClick={() => setTab("phases")}
        >
          P0–P5
        </Button>
        <Button
          variant={tab === "founder" ? "primary" : "secondary"}
          onClick={() => setTab("founder")}
        >
          Founder prep
        </Button>
        <Button variant={tab === "sdr" ? "primary" : "secondary"} onClick={() => setTab("sdr")}>
          SDR pack
        </Button>
        <Button
          variant={tab === "brain" ? "primary" : "secondary"}
          onClick={() => setTab("brain")}
        >
          100M Brain
        </Button>
        <Button
          variant={tab === "paths" ? "primary" : "secondary"}
          onClick={() => setTab("paths")}
        >
          Paths & links
        </Button>
      </Row>

      <Divider />

      {tab === "now" && <NowTab openDoc={openDoc} />}
      {tab === "phases" && <PhasesTab openDoc={openDoc} />}
      {tab === "founder" && <FounderTab openDoc={openDoc} />}
      {tab === "sdr" && <SdrTab openDoc={openDoc} />}
      {tab === "brain" && <BrainTab openDoc={openDoc} />}
      {tab === "paths" && <PathsTab openDoc={openDoc} theme={theme} />}
    </Stack>
  );
}

function NowTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Callout tone="warning" title="Exact next action (human-only)">
        Open FOUNDER-GHL-CHECKLIST and complete sections 1–4 in GoHighLevel: pipeline stages,
        Launch Call calendar (≥8 slots), TOP_300 import, dialer + caller ID. Agents cannot click
        GHL for you.
      </Callout>

      <Callout tone="info" title="Then immediately after">
        Practice one Job Leak Audit from the template against a TOP_300 F-grade row (embed calendar
        link). Day −1 dry run → SDR dials with ONBOARDING-PACKET + PLAYBOOK.
      </Callout>

      <H2>Founder critical path</H2>
      <TodoListCard todos={FOUNDER_TODOS} defaultExpanded />

      <H2>Human-only blockers (Day 1)</H2>
      <Table
        headers={["Blocker", "Why it blocks", "Owner"]}
        rows={[
          ["GHL pipeline + stages", "Nowhere to log dials", "Jason"],
          ["Launch Call calendar ≥8 slots", "Cannot convert connects", "Jason"],
          ["TOP_300 in GHL / shared sheet", "Nothing to call", "Jason"],
          ["Dialer + caller ID", "Connect rate dies", "Jason"],
          ["Contractor + Day −1 dry run", "SDR idle / bad brand", "Jason"],
          ["Deposit link + master snapshot", "Cannot close first deal", "Jason (pre-close)"],
        ]}
        rowTone={["warning", "warning", "warning", "warning", "neutral", "info"]}
        striped
      />

      <H2>North stars</H2>
      <Table
        headers={["Metric", "Owner", "Target"]}
        rows={[
          ["Launch Calls booked / week", "SDR", "Fill open slots (≈8 if calendar has 8+)"],
          ["Show rate", "You + reminders", "≥60%"],
          ["Cash + Ghost Agent MRR", "You (closer)", "First deposit → first install ≤72h"],
          ["Install capacity", "Fulfillment", "Max 4 / week"],
        ]}
        rowTone={["info", "neutral", "success", "warning"]}
        striped
      />

      <Card>
        <CardHeader trailing={<Pill size="sm" active>PARKED</Pill>}>
          MotherDuck (P4) — do not start
        </CardHeader>
        <CardBody>
          <Stack gap={8}>
            <Text>
              Internal SG Inc. warehouse only. Trigger: ≥5 paid installs or ≥3 Ghost Agent MRR,
              and weekly dial retro painful in sheets. Never a client SKU. Never delay P0 cash.
            </Text>
            <Text tone="secondary" size="small">
              Marts when unblocked: dials_daily · launch_calls · deposits · installs · agent_mrr
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <Row gap={8} wrap>
        <Button
          variant="primary"
          onClick={() => openDoc(`${SDR}/FOUNDER-GHL-CHECKLIST.md`)}
        >
          Open GHL checklist
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SDR}/JOB-LEAK-AUDIT-TEMPLATE.md`)}
        >
          Audit template
        </Button>
        <Button variant="secondary" onClick={() => openDoc(TOP_300)}>
          Open TOP_300 CSV
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SDR}/FOUNDER-PREP.md`)}
        >
          Founder prep
        </Button>
      </Row>
    </Stack>
  );
}

function PhasesTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <H2>Phase map (do in order)</H2>
      <Table
        headers={["Phase", "Name", "When", "Status", "Exit"]}
        rows={PHASES.map((p) => [
          p.id,
          p.name,
          p.when,
          p.status === "active" ? "ACTIVE" : p.status === "parked" ? "PARKED" : "Queued",
          p.exit,
        ])}
        rowTone={["warning", "neutral", "neutral", "neutral", "info", "neutral"]}
        striped
      />

      <Grid columns={2} gap={12}>
        <Card>
          <CardHeader trailing={<Pill size="sm" active>NOW</Pill>}>
            P0 — Revenue ops checklist
          </CardHeader>
          <CardBody>
            <Table
              headers={["#", "Work", "Done when"]}
              rows={[
                ["1", "GHL sales pipeline", "Stages used on every dial outcome"],
                ["2", "Launch Call calendar", "Book in <30s"],
                ["3", "50% deposit payment", "Link ready on Launch Call"],
                ["4", "Master client snapshot", "Cloneable in one pass"],
                ["5", "Dial TOP_300 + setter kit", "≥1 Launch Call; stretch fill slots"],
                ["6", "First deposit → install", "Site live ≤72 business hours"],
              ]}
              striped
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader trailing={<Pill size="sm">OPS ONLY</Pill>}>
            P4 — MotherDuck (parked)
          </CardHeader>
          <CardBody>
            <Stack gap={10}>
              <Text>
                Hub Postgres + GHL → MotherDuck marts. Optional Graphed-class dashboards later.
                Never sell to trades.
              </Text>
              <Text tone="secondary" size="small">
                Why not ClickHouse first: early SG ops don't need it. P5 only if MotherDuck is the
                bottleneck.
              </Text>
              <Callout tone="neutral" title="Explicit non-goals (90 days)">
                Client-facing analytics · SEO SaaS race · Slack AI-employee positioning · spectral
                brand before first deposit · MotherDuck/ClickHouse/Graphed before P0–P1 works
              </Callout>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <CollapsibleSection title="P1–P3 / P5 detail" count={4}>
        <Stack gap={8}>
          <Text>
            <Text weight="semibold">P1 Fulfillment:</Text> Snapshot QA, intake, Day-7 / Day-30,
            show→close after 20 showed calls.
          </Text>
          <Text>
            <Text weight="semibold">P2 Site:</Text> serviceghost.ai matches Job Capture Grand Slam
            — after first cash only.
          </Text>
          <Text>
            <Text weight="semibold">P3 Hub gaps:</Text> Hub→GHL sync, audit PDF generator, dial
            logger — reduce operator glue.
          </Text>
          <Text>
            <Text weight="semibold">P5 ClickHouse:</Text> Forced only. Airbyte → ClickHouse if
            volume breaks MotherDuck.
          </Text>
        </Stack>
      </CollapsibleSection>

      <Button
        variant="secondary"
        onClick={() => openDoc(`${PLANS}/PRODUCT-BUILD-PLAN.md`)}
      >
        Open build plan
      </Button>
    </Stack>
  );
}

function FounderTab({ openDoc }: { openDoc: (p: string) => void }) {
  const [checks, setChecks] = useCanvasState<Record<string, boolean>>("ghlChecks", {
    s6_0: true,
  });

  const toggle = (key: string) =>
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));

  const totalItems = GHL_SECTIONS.reduce((n, s) => n + s.items.length, 0);
  const doneItems = GHL_SECTIONS.reduce(
    (n, section) =>
      n +
      section.items.filter(
        (_, i) => checks[`${section.id}_${i}`] || (section.id === "s6" && i === 0),
      ).length,
    0,
  );

  return (
    <Stack gap={16}>
      <Callout tone="danger" title="Agents cannot do this">
        Every box below requires you in GoHighLevel / dialer / calendar. Mark progress here as you
        click — state persists on this canvas.
      </Callout>

      <Grid columns={3} gap={12}>
        <Stat value={`${doneItems}/${totalItems}`} label="GHL checklist ticks" tone="warning" />
        <Stat value="1/8" label="Founder todos done" />
        <Stat value="≤2× C" label="Hire payback target" tone="success" />
      </Grid>

      <H2>FOUNDER-GHL-CHECKLIST</H2>
      <Stack gap={4}>
        {GHL_SECTIONS.map((section) => {
          const doneCount = section.items.filter(
            (_, i) => checks[`${section.id}_${i}`] || (section.id === "s6" && i === 0),
          ).length;
          return (
            <CollapsibleSection
              title={section.title}
              count={section.items.length}
              defaultOpen={section.id === "s1" || section.id === "s3"}
              trailing={
                <Text size="small" tone="tertiary">
                  {doneCount}/{section.items.length}
                </Text>
              }
            >
              <TodoList
                todos={section.items.map((content, i) => ({
                  id: `${section.id}_${i}`,
                  content,
                  status:
                    checks[`${section.id}_${i}`] || (section.id === "s6" && i === 0)
                      ? ("completed" as const)
                      : ("pending" as const),
                }))}
                onTodoClick={(todo) => toggle(todo.id)}
              />
            </CollapsibleSection>
          );
        })}
      </Stack>

      <H2>Comp + kill criteria</H2>
      <Grid columns={4} gap={12}>
        <Stat value="$1,200" label="Base / month" />
        <Stat value="$25" label="SPIF booked" />
        <Stat value="$75" label="SPIF showed" tone="warning" />
        <Stat value="$150" label="SPIF deposit" tone="success" />
      </Grid>
      <Text tone="secondary" size="small">
        Payback: one Job Capture deposit (~$2,500 at 50% of $4,997) ≈ full 3-mo base. Week 3
        kill/fix: ≥300 dials/week and &lt;4 books → fix list/script/hours or cut.
      </Text>

      <H2>Pipeline stages (create exactly)</H2>
      <Row gap={6} wrap>
        <Pill size="sm">New Lead</Pill>
        <Pill size="sm">Attempted</Pill>
        <Pill size="sm">Connected</Pill>
        <Pill size="sm" active>
          Launch Call Booked
        </Pill>
        <Pill size="sm">Showed</Pill>
        <Pill size="sm">Won A/B/C</Pill>
        <Pill size="sm">Deposit Paid</Pill>
        <Pill size="sm">Installing</Pill>
        <Pill size="sm">Live</Pill>
        <Pill size="sm">Retained</Pill>
        <Pill size="sm">Lost / Nurture</Pill>
      </Row>
      <Text tone="secondary" size="small">
        SDR owns through Launch Call Booked (+ reminders). You own Showed → cash → install.
      </Text>

      <Row gap={8} wrap>
        <Button
          variant="primary"
          onClick={() => openDoc(`${SDR}/FOUNDER-GHL-CHECKLIST.md`)}
        >
          Open checklist doc
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SDR}/FOUNDER-PREP.md`)}
        >
          Founder prep
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${PLANS}/GHL-INSTALL-CHECKLIST.md`)}
        >
          Install checklist
        </Button>
      </Row>
    </Stack>
  );
}

function SdrTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Callout tone="success" title="Give the SDR this first">
        ONBOARDING-PACKET.md — vision, founder, personal goals, KPIs, daily routine, stay/kill.
        Then PLAYBOOK.md for scripts. Founder closes; SDR only sets Launch Calls.
      </Callout>

      <Grid columns={4} gap={12}>
        <Stat value="$1,200" label="Base / month" />
        <Stat value="15–20h" label="Hours / week" />
        <Stat value="400–500" label="Dials / week (Wk3+)" />
        <Stat value="40–60" label="Connects / week" />
      </Grid>

      <H2>SKU ladder (closer-owned)</H2>
      <Table
        headers={["SKU", "Name", "Price", "Dialer role"]}
        rows={[
          ["C", "Job Capture Launch", "$4,997", "Default set — Grand Slam"],
          ["A", "Website Launch", "$1,997", "Closer downsell only"],
          ["B", "Ghost Agent", "$997 + $497/mo", "Not dialer lead"],
          ["—", "Job Leak Audit", "Free", "Attraction bridge + calendar next step"],
        ]}
        rowTone={["success", "neutral", "info", "warning"]}
        striped
      />

      <H2>Connect end-states (100M)</H2>
      <Row gap={8} wrap>
        <Pill active>Launch Call booked</Pill>
        <Pill active>Audit + scheduled follow-up</Pill>
        <Pill active>Hard no / DNC</Pill>
      </Row>
      <Text tone="secondary" size="small">
        No “I'll email something” without a next time on the calendar.
      </Text>

      <H2>Pack files</H2>
      <Table
        headers={["Doc", "Who", "Purpose"]}
        rows={SDR_PACK.map((d) => [d.file, d.who, d.role])}
        striped
      />

      <Row gap={8} wrap>
        <Button
          variant="primary"
          onClick={() => openDoc(`${SDR}/ONBOARDING-PACKET.md`)}
        >
          Onboarding packet
        </Button>
        <Button variant="secondary" onClick={() => openDoc(`${SDR}/PLAYBOOK.md`)}>
          Playbook
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SDR}/FOUNDER-GHL-CHECKLIST.md`)}
        >
          GHL checklist
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SDR}/JOB-LEAK-AUDIT-TEMPLATE.md`)}
        >
          Audit template
        </Button>
        <Button variant="secondary" onClick={() => openDoc(`${SDR}/README.md`)}>
          SDR index
        </Button>
      </Row>
    </Stack>
  );
}

function BrainTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Callout tone="success" title="Verdict: Pass with patches">
        Cold-outreach SDR is correct Core Four #1. Pack patches are CANON: Grand Slam set, audit
        bridge, slot ceiling, kill criteria, SPIF weighting.
      </Callout>

      <H2>100M fit check</H2>
      <Table
        headers={["Element", "SG lock", "Status"]}
        rows={[
          ["Starving crowd", "Money trades / missed calls / dead site", "Pass"],
          ["Grand Slam", "Job Capture $4,997", "Patched — set for C"],
          ["Attraction", "Job Leak Audit", "Patched — bridge not hideout"],
          ["Downsell / continuity", "A $1,997 · B $997+$497", "Pass — closer-owned"],
          ["Guarantee / scarcity", "72h · 4 installs/week", "Pass"],
          ["Core Four", "Cold dial first", "Pass — SDR hire"],
          ["Money model", "Audit → Core → Upsell → Continuity", "Patched — Grand Slam call"],
          ["Capacity", "Founder slots + 4 installs/week", "Patched — book ceiling"],
        ]}
        rowTone={[
          "success",
          "warning",
          "warning",
          "success",
          "success",
          "success",
          "warning",
          "warning",
        ]}
        striped
      />

      <H2>Unit economics (modeled — unproven close rate)</H2>
      <Grid columns={3} gap={12}>
        <Stat value="~$2,500" label="1× C deposit ≈ 3-mo base" tone="success" />
        <Stat value="~5" label="Wins / mo @ 25% close" />
        <Stat value="~$18–22k" label="Modeled cash / mo" />
      </Grid>
      <Text tone="secondary" size="small">
        Remeasure show→close after 20 showed Launch Calls. Kill criteria Week 3 if volume without
        books.
      </Text>

      <H2>Patches applied</H2>
      <Table
        headers={["Gap", "Fix"]}
        rows={[
          ["Vague meetup sets", "Pitch sets Job Capture Launch Call"],
          ["Audit forever", "Audit + scheduled book follow-up"],
          ["Vanity book volume", "Book = fill open founder slots"],
          ["No payback/kill", "≤2× C deposits; Week 3 <4 books → fix/cut"],
          ["Booked-heavy SPIFs", "Showed $75 + deposit $150 ≥ booked $25"],
          ["Broken Audit promise", "Founder SLA ≤24h or don't offer"],
        ]}
        striped
      />

      <H2>Canon lock (do not reinvent)</H2>
      <Table
        headers={["Lock", "Value"]}
        rows={[
          ["Brand", "Service Ghost only"],
          ["Grand Slam", "Job Capture Launch $4,997"],
          ["Downsell A", "$1,997"],
          ["Continuity B", "$997 + $497/mo"],
          ["Attraction", "Job Leak Audit (free)"],
          ["Guarantee", "72 business hours or work free until live"],
          ["Capacity", "4 installs / week"],
          ["Motion", "Cold dial TOP_300 → Launch Call → deposit → GHL snapshot"],
        ]}
        striped
      />

      <Button
        variant="secondary"
        onClick={() => openDoc(`${SDR}/100M-BRAIN-AUDIT.md`)}
      >
        Open full audit
      </Button>
    </Stack>
  );
}

function PathsTab({
  openDoc,
  theme,
}: {
  openDoc: (p: string) => void;
  theme: ReturnType<typeof useHostTheme>;
}) {
  return (
    <Stack gap={16}>
      <Callout tone="info" title="TOP_300 path (verified)">
        Root `/Volumes/Omega SSD/Leads/…` does not exist. Live CSV is under the venture tree.
        300 rows · all website_first · grades F 203 / D 54 / B 43.
      </Callout>

      <H2>Dial queue</H2>
      <Card>
        <CardHeader>SG_TODAY_TOP_300.csv</CardHeader>
        <CardBody>
          <Stack gap={8}>
            <Code>{TOP_300}</Code>
            <Row gap={8}>
              <Button variant="primary" onClick={() => openDoc(TOP_300)}>
                Open TOP_300
              </Button>
              <Button variant="secondary" onClick={() => openDoc(TOP_300_BACKUP)}>
                Money-site backup
              </Button>
            </Row>
          </Stack>
        </CardBody>
      </Card>

      <H2>Session archive</H2>
      <Table
        headers={["Path", "Role"]}
        rows={[
          [`${SESSION}/SESSION-INDEX.md`, "What this session locked"],
          [`${SESSION}/CONTINUATION-2026-07-28.md`, "Local Omega pass log"],
          [`${SESSION}/PRODUCT-BUILD-PLAN.md`, "Phased plan (session copy)"],
          [`${SESSION}/sdr-pack/`, "SDR docs archive"],
          [`${OMEGA}/07_Canvases/service-ghost-ops.canvas.tsx`, "Company-brain canvas copy"],
        ]}
        striped
      />

      <H2>Live company brain (prefer these)</H2>
      <Table
        headers={["Doc", "Role"]}
        rows={[
          [`${OMEGA}/00_Vision/SERVICE-GHOST-HANDOFF.md`, "Full canon / memory lock"],
          [`${PLANS}/PRODUCT-BUILD-PLAN.md`, "Phased build P0→P5 + MotherDuck"],
          [`${PLANS}/REVENUE-NOW.md`, "Revenue-now ops"],
          [`${PLANS}/GHL-INSTALL-CHECKLIST.md`, "Install / snapshot (C=$4,997)"],
          [`${SDR}/FOUNDER-GHL-CHECKLIST.md`, "Human GHL click-path"],
          [`${SDR}/FOUNDER-PREP.md`, "Before SDR Day 1"],
          [`${SDR}/JOB-LEAK-AUDIT-TEMPLATE.md`, "ATTR 1-pager"],
          [`${SDR}/ONBOARDING-PACKET.md`, "SDR Day 0 packet"],
          [`${SDR}/PLAYBOOK.md`, "KPIs, scripts, SKUs"],
          [`${SDR}/100M-BRAIN-AUDIT.md`, "Offers/Leads pass"],
        ]}
        striped
      />

      <Row gap={8} wrap>
        <Button
          variant="primary"
          onClick={() => openDoc(`${OMEGA}/00_Vision/SERVICE-GHOST-HANDOFF.md`)}
        >
          Handoff
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SESSION}/SESSION-INDEX.md`)}
        >
          Session index
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${SESSION}/CONTINUATION-2026-07-28.md`)}
        >
          Continuation log
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc(`${PLANS}/PRODUCT-BUILD-PLAN.md`)}
        >
          Build plan
        </Button>
        <Button variant="secondary" onClick={() => openDoc(`${SDR}/README.md`)}>
          SDR pack
        </Button>
      </Row>

      <Divider />
      <Stack
        gap={4}
        style={{
          padding: 12,
          background: theme.fill.tertiary,
        }}
      >
        <H3>Wall one-liner</H3>
        <Text>
          We get money trades a live site in 72 hours and a Ghost on the phones — so jobs get
          booked while the owner stays on the tools.
        </Text>
      </Stack>
    </Stack>
  );
}
