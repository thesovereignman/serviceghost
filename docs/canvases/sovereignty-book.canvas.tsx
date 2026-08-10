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
  useCanvasState,
  useCanvasAction,
} from "cursor/canvas";

type Tab = "cover" | "thesis" | "chapters" | "laws" | "ladder" | "fences" | "skills";

const CHAPTERS: [string, string][] = [
  ["1", "Sovereignty, locked"],
  ["2", "The rented stack"],
  ["3", "Convert ≠ own"],
  ["4", "Cognitive sovereignty"],
  ["5", "Digital sovereignty"],
  ["6", "Economic sovereignty"],
  ["7", "Systemic sovereignty"],
  ["8", "Temporal sovereignty"],
  ["9", "The Sovereignty Stack"],
  ["10", "The Dependency Gradient"],
  ["11", "Reading your score"],
  ["12", "AI that rents you"],
  ["13", "Growth without ownership"],
  ["14", "You are the operating system"],
  ["15", "Assess → Design → Install"],
  ["16", "Soft close — run the Gradient"],
];

const LAWS = [
  "Own the infrastructure.",
  "If you do not own it, you are renting it.",
  "Convert ≠ own.",
  "AI without ownership is accelerated dependency.",
  "Measure dependency before you automate it.",
  "Design ownership before you install agents.",
  "The wrong next step is “more.” The right next step is “owned.”",
  "Sovereignty that isn’t installed is cosplay.",
];

const SKILLS: [string, string, string][] = [
  ["Bencivenga 100", "Translate → Keep", "Proof-before-promise craft"],
  ["Doing Content Right", "Translate → Keep", "Own the word + digital home"],
  ["Martell / ScalableOS", "Translate → Keep", "Temporal Ownership / kill UOS"],
  ["NEPQ / Kozmin", "Ops", "Audit → Advisory call craft"],
  ["Hormozi altitude", "Translate", "Money model; never clone titles"],
  ["Astro / Landsharks / Downline", "Fence", "Off public brand"],
  ["Pink / Simon Black", "Private / Fence mix", "Depth only; no co-brand"],
];

export default function SovereigntyBookCanvas() {
  const [tab, setTab] = useCanvasState<Tab>("tab", "cover");
  const dispatch = useCanvasAction();
  const openDoc = (path: string) => dispatch({ type: "openFile", path });

  const tabs = [
    ["cover", "Cover"],
    ["thesis", "Thesis"],
    ["chapters", "Chapters"],
    ["laws", "Laws"],
    ["ladder", "Ladder"],
    ["fences", "Fences"],
    ["skills", "Skills"],
  ] as const;

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1100 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>The Sovereignty Stack</H1>
          <Spacer />
          <Pill tone="info" active>
            PERSONAL BRAND
          </Pill>
          <Pill tone="warning" active>
            FENCED FROM L1 DIALER
          </Pill>
        </Row>
        <Text tone="secondary">
          Full doctrine book workshop · Book → Dependency Audit → Advisory + Agents · Updated
          2026-08-10
        </Text>
      </Stack>

      <Callout tone="info" title="Governing question">
        Does this make Jason Rashidnia more synonymous with sovereignty? If no → cut it.
      </Callout>

      <Row gap={8} wrap>
        {tabs.map(([id, label]) => (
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

      {tab === "cover" && (
        <Stack gap={16}>
          <Grid columns={2} gap={20}>
            <Card>
              <CardHeader trailing={<Pill tone="success" active>Working title</Pill>}>
                Cover concept
              </CardHeader>
              <CardBody>
                <Stack gap={12}>
                  <Text weight="semibold">THE SOVEREIGNTY STACK</Text>
                  <Text tone="secondary">
                    Engineered independence across mind, data, systems, wealth, and time
                  </Text>
                  <Text size="small" tone="tertiary">
                    Jason Rashidnia · Dark architectural / command-center visual system (Brand Bible
                    §11)
                  </Text>
                  <Callout tone="neutral" title="Cover file">
                    Preview image lives at docs/sovereignty-book/cover.png — open the file in the
                    editor to view full-bleed.
                  </Callout>
                  <Button
                    variant="primary"
                    onClick={() => openDoc("docs/sovereignty-book/cover.png")}
                  >
                    Open cover.png
                  </Button>
                </Stack>
              </CardBody>
            </Card>

            <Stack gap={12}>
              <H2>Alternates</H2>
              <Table
                headers={["Title", "Angle"]}
                rows={[
                  ["The Dependency Gradient", "Measure what controls you"],
                  ["Own the Infrastructure", "Systems you can keep"],
                  ["Sovereignty", "Locked definition as title"],
                  ["Rented Stack", "Episode 0 contrast"],
                  ["Agency Is Built", "Design before automate"],
                ]}
              />
              <Callout tone="danger" title="Reject">
                Optimize Your Lead Gen Funnel · AI Marketing Playbook · 100M clone titles
              </Callout>
            </Stack>
          </Grid>

          <H3>Five domain icons (cover footer)</H3>
          <Grid columns={5} gap={10}>
            {["Cognitive", "Digital", "Economic", "Systemic", "Temporal"].map((d) => (
              <Stat key={d} value={d.slice(0, 1)} label={d} />
            ))}
          </Grid>
        </Stack>
      )}

      {tab === "thesis" && (
        <Stack gap={16}>
          <Callout tone="success" title="Locked definition">
            Sovereignty is the engineered capacity to act according to your own will across mind,
            data, systems, wealth, and time — without requiring ongoing permission or dependence on
            external platforms, institutions, or algorithms.
          </Callout>

          <Grid columns={3} gap={12}>
            <Card>
              <CardHeader>Law</CardHeader>
              <CardBody>
                <Text>
                  Most people don’t lack ambition. They run a rented stack. Convert ≠ own.
                </Text>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>Enemy</CardHeader>
              <CardBody>
                <Text>
                  Dependency sold as convenience · more leads/AI before ownership · platform
                  hostage · UOS hustle
                </Text>
              </CardBody>
            </Card>
            <Card>
              <CardHeader>Method</CardHeader>
              <CardBody>
                <Text>Assess → Design → Install (Audit → Advisory → Agents). Order sacred.</Text>
              </CardBody>
            </Card>
          </Grid>

          <H2>Five Domains — rented vs owned</H2>
          <Table
            headers={["Domain", "Owned", "Rented"]}
            rows={[
              ["Cognitive", "Directed attention", "Feed-programmed mind"],
              ["Digital", "Portable identity/data/agents", "Locked accounts"],
              ["Economic", "Assets survive rule changes", "Single-platform hostage"],
              ["Systemic", "Tools you direct", "Black boxes against you"],
              ["Temporal", "Protected deep work", "Inbox owns the day"],
            ]}
          />

          <Row gap={8}>
            <Button
              variant="primary"
              onClick={() => openDoc("docs/sovereignty-book/00-CANON-THESIS.md")}
            >
              Open canon thesis
            </Button>
          </Row>
        </Stack>
      )}

      {tab === "chapters" && (
        <Stack gap={16}>
          <Text tone="secondary">
            16 chapters · Law → Domains → Stack/Gradient → Failure modes → Install → Audit CTA
          </Text>
          <Table headers={["#", "Chapter"]} rows={CHAPTERS.map(([n, t]) => [n, t])} />
          <H3>Parts → ladder hooks</H3>
          <Table
            headers={["Part", "Hook"]}
            rows={[
              ["I Law", "Need to measure"],
              ["II Domains", "Need a map"],
              ["III Stack + Gradient", "Dependency Audit"],
              ["IV Failure modes", "Kill “more marketing”"],
              ["V Install", "Advisory + Agents named"],
            ]}
          />
          <Button
            variant="primary"
            onClick={() => openDoc("docs/sovereignty-book/01-TITLE-AND-CHAPTERS.md")}
          >
            Open title + chapters
          </Button>
        </Stack>
      )}

      {tab === "laws" && (
        <Stack gap={16}>
          <H2>Stealable lines</H2>
          <Grid columns={2} gap={12}>
            {LAWS.map((law) => (
              <Card key={law}>
                <CardBody>
                  <Text weight="semibold">{law}</Text>
                </CardBody>
              </Card>
            ))}
          </Grid>
          <H3>Named IP one-liners</H3>
          <Table
            headers={["Model", "One-liner"]}
            rows={[
              ["Five Domains", "Mind, data, systems, wealth, time — owned or rented?"],
              ["Sovereignty Stack", "Ownership compounds in layers"],
              ["Dependency Gradient", "Score how controlled you currently are"],
              ["Temporal Ownership", "Protect deep time or the inbox spends it"],
              ["Agent Sovereignty Protocol", "Agents you direct, audit, and can kill"],
            ]}
          />
          <Button
            variant="primary"
            onClick={() => openDoc("docs/sovereignty-book/02-QUOTABLE-LAWS.md")}
          >
            Open quotable laws
          </Button>
        </Stack>
      )}

      {tab === "ladder" && (
        <Stack gap={16}>
          <Callout tone="success" title="Locked commercial spine">
            Book → Dependency Audit → Advisory + Agents
          </Callout>

          <Grid columns={4} gap={12}>
            <Stat value="Free" label="Book / Manifesto" />
            <Stat value="$299–999" label="Audit (paid band)" tone="warning" />
            <Stat value="$2.5–7.5k" label="Advisory (prov.)" />
            <Stat value="$3–15k" label="Agents install (prov.)" />
          </Grid>

          <Table
            headers={["Stage", "Job", "Route"]}
            rows={[
              ["Book", "Own the word", "CTA: Run Dependency Audit"],
              ["Audit", "Score domains + map", "A Advisory · B Agents · C DIY"],
              ["Advisory", "Design ownership plan", "Then Agents if needed"],
              ["Agents", "Install directed systems", "HITL · migratable · killable"],
            ]}
          />

          <Callout tone="warning" title="Soft CTA copy">
            You’ve got the doctrine. Next: measure what controls you. Run the Dependency Audit —
            score the Five Domains, map the rented stack, get a clear path: Advisory, Agents, or
            DIY.
          </Callout>

          <Button
            variant="primary"
            onClick={() => openDoc("docs/sovereignty-book/03-OFFER-LADDER.md")}
          >
            Open offer ladder
          </Button>
        </Stack>
      )}

      {tab === "fences" && (
        <Stack gap={16}>
          <Callout tone="danger" title="Hard fence">
            Do not lead Service Ghost TOP_300 / cold dial with this book. Job Capture $4,997 is not
            the book’s primary CTA.
          </Callout>
          <Table
            headers={["Surface", "Owns", "Book relationship"]}
            rows={[
              ["Jason / Sovereignty", "Stack · Gradient · Domains", "Primary home"],
              ["Service Ghost", "Job Leak / Capture", "Warm case only"],
              ["Ghost Growth", "AI growth pod L2", "Example install; fenced dialer"],
              ["Your Funnel Sucks", "Funnel Autopsy", "Warm bridge if page leak"],
              ["CreatorNomad", "Creator playbook", "Separate thesis"],
              ["REI skills", "Astro / Land", "Company Brain only"],
            ]}
          />
          <Button
            variant="primary"
            onClick={() => openDoc("docs/sovereignty-book/04-BRAND-FENCES.md")}
          >
            Open brand fences
          </Button>
        </Stack>
      )}

      {tab === "skills" && (
        <Stack gap={16}>
          <Text tone="secondary">
            Third-party courses stay in Company Brain. Public doctrine speaks Jason’s named IP
            only.
          </Text>
          <Table
            headers={["Skill", "Verdict", "Use"]}
            rows={SKILLS.map(([a, b, c]) => [a, b, c])}
          />
          <Row gap={8} wrap>
            <Button
              variant="primary"
              onClick={() => openDoc("docs/sovereignty-book/05-SKILL-TRANSLATION.md")}
            >
              Open skill translation
            </Button>
            <Button
              variant="secondary"
              onClick={() => openDoc("docs/sovereignty-book/README.md")}
            >
              Open pack README
            </Button>
          </Row>
        </Stack>
      )}
    </Stack>
  );
}
