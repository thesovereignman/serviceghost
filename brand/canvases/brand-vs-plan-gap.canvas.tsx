import {
  Callout,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Row,
  Stack,
  Stat,
  Table,
  Text,
} from "cursor/canvas";

const LOCKS = [
  ["Story", "Job Capture — missed calls → booked jobs, live ≤72h"],
  ["Parked", "Marketing-desk / Review it Monday → archive/"],
  ["Core SKU", "Job Capture Launch $4,997"],
  ["Site OS", "Client-owned GoHighLevel"],
  ["Voice agent", "TBD — explore best-of-market; not locked to GHL Voice"],
  ["Geo", "Tampa & San Francisco"],
  ["Wedge", "Job Leak Assessment kept (free)"],
  ["Proof", "Grow Moringa real — no invented customers"],
  ["Capacity", "4 installs / week"],
] as const;

const CODE = [
  {
    order: "P0",
    title: "Revenue ops (before site rebuild)",
    items: "GHL pipeline · Launch Call calendar · 50% deposit · snapshot · dial TOP_300",
  },
  {
    order: "P2",
    title: "Rebuild marketing site natively",
    items: "/ · /pricing · /assessment · dual CTA · Job Capture copy · paper/ink/madder tokens",
  },
  {
    order: "R",
    title: "Voice agent R&D",
    items: "Compare Heyfield-class / Rosie / Dialzara / Frontdesk / Sameday / GHL Voice per ICP niche",
  },
  {
    order: "B",
    title: "Assessment backend",
    items: "Operator Desk queue → Send · Postmark · seats/waitlist (BACKEND §10)",
  },
] as const;

const RESEARCH = [
  ["Owner.com IA", "Grader hero, dual CTA, 3 beliefs, outcome nav — steal structure"],
  ["HeyTurbine", "Not a peer; fence from Job Capture; shape for parked Line 2"],
  ["Phone adjacents", "Heyfield-class AI receptionists are real competitors"],
  ["Live site mismatch", "serviceghost.ai still sold autopilot/Solo-Growth — P2 fix"],
] as const;

export default function BrandVsPlanGap() {
  return (
    <Stack gap={24} style={{ padding: 24 }}>
      <Stack gap={8}>
        <H1>Service Ghost — Job Capture lock</H1>
        <Text tone="secondary">
          Updated 2026-08-04 · Research from bc-98b97916 · Preview
          http://127.0.0.1:8765/
        </Text>
      </Stack>

      <Grid columns={4} gap={12}>
        <Stat value="$4,997" label="Job Capture Launch" />
        <Stat value="72h" label="GHL site SLA" />
        <Stat value="4/wk" label="Install capacity" />
        <Stat value="TPA+SF" label="Geo" />
      </Grid>

      <Callout tone="success">
        Canon locked: Job Capture story in the new visual system. Marketing-desk
        copy saved under archive/ for later experiments. Voice stack open for
        best-of-market exploration.
      </Callout>

      <Stack gap={10}>
        <H2>Founder locks</H2>
        <Table
          headers={["Lock", "Decision"]}
          rows={LOCKS.map(([a, b]) => [a, b])}
        />
      </Stack>

      <Divider />

      <Grid columns={2} gap={16}>
        <Card>
          <CardHeader trailing={<Pill tone="success" active>Imported</Pill>}>
            From bc-98b97916
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              {RESEARCH.map(([k, v]) => (
                <div key={k}>
                  <Stack gap={2}>
                    <Text weight="semibold">{k}</Text>
                    <Text tone="secondary">{v}</Text>
                  </Stack>
                </div>
              ))}
              <Text tone="secondary" size="small">
                Full brief: RESEARCH-FROM-bc-98b97916.md · files in research/
              </Text>
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardHeader trailing={<Pill tone="warning" active>Next code</Pill>}>
            Build order
          </CardHeader>
          <CardBody>
            <Stack gap={12}>
              {CODE.map((c) => (
                <div key={c.order}>
                  <Row gap={12} align="start">
                    <Pill>{c.order}</Pill>
                    <Stack gap={2} style={{ flex: 1 }}>
                      <H3>{c.title}</H3>
                      <Text tone="secondary">{c.items}</Text>
                    </Stack>
                  </Row>
                </div>
              ))}
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <Card>
        <CardHeader>Do not ship</CardHeader>
        <CardBody>
          <Text>
            .dc.html / support.js runtime · Untitled Sans without Klim license ·
            fake “600+” / SOC 2 · GHL Voice as the only agent story before niche
            bake-off · marketing-desk hero as production default
          </Text>
        </CardBody>
      </Card>
    </Stack>
  );
}
