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
} from "cursor/canvas";

export default function FulfillmentShadin() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 900 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Shadin — Fulfillment / ops lead</H1>
          <Spacer />
          <Pill tone="success" active>
            Jason direct
          </Pill>
        </Row>
        <Text tone="secondary">
          Turn Won + Deposit into Live. Lead GHL expert + AI operator. SDR setting is Benjamin /
          Jeth — not your lane.
        </Text>
      </Stack>

      <Row gap={16}>
        <Stat value="≤72h" label="Site SLA (business hrs)" tone="warning" />
        <Stat value="4/wk" label="Max installs" />
        <Stat value="Vapi+GHL" label="Ghost Agent stack" tone="info" />
      </Row>

      <Divider />

      <H2>Path: Assess → Optimize → Automate</H2>
      <Table
        headers={["Stage", "Who", "Done when"]}
        rows={[
          ["Intake / foundation", "Partner or you", "Hours, services, cities, phone, brand, rules"],
          ["GHL install", "GHL expert", "Snapshot branded, domain, smoke pass"],
          ["Ghost Agent", "AI operator", "Vapi live, tools on client GHL, transfer works"],
          ["QA + handoff", "You", "Client approval · Live stage · Day-7 booked"],
        ]}
      />

      <H2>SKU → work order</H2>
      <Table
        headers={["Won as", "GHL site", "Ghost Agent"]}
        rows={[
          ["C · Job Capture $4,997", "Yes", "Yes + month 1"],
          ["A · Website $1,997", "Yes", "No (upsell later)"],
          ["B · Ghost Agent", "Light / existing OK", "Yes"],
          ["Assessment $999", "Deliverable only", "No install yet"],
        ]}
      />

      <Callout tone="warning" title="Fence">
        Agent tools always on the client sub-account — never Service Ghost sales GHL.
      </Callout>

      <H2>Weekly with Jason</H2>
      <Text>
        Pipeline Deposit→Installing→Live · SLA breaches · Agent live/QA/blocked · one process fix ·
        blockers needing access/payment/scope.
      </Text>

      <H2>You sign off</H2>
      <Card>
        <CardHeader trailing={<Pill active>Site</Pill>}>Site Live</CardHeader>
        <CardBody>
          <Stack gap={6}>
            <Text>Mobile click-to-call</Text>
            <Text>Form → contact + notify</Text>
            <Text>Missed-call text-back ON</Text>
            <Text>Domain or approved temp</Text>
            <Text>Client “looks like us”</Text>
          </Stack>
        </CardBody>
      </Card>
      <Card>
        <CardHeader trailing={<Pill tone="info" active>Agent</Pill>}>Agent Live</CardHeader>
        <CardBody>
          <Stack gap={6}>
            <Text>Test call books client calendar</Text>
            <Text>Contact in client GHL</Text>
            <Text>Transfer works</Text>
            <Text>After-hours matches notes</Text>
            <Text>No fake proof / no “audit”</Text>
          </Stack>
        </CardBody>
      </Card>
    </Stack>
  );
}
