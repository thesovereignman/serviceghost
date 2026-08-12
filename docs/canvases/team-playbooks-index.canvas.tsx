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
} from "cursor/canvas";

export default function TeamPlaybooksIndex() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 900 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Service Ghost — Team playbooks</H1>
          <Spacer />
          <Pill tone="info" active>
            Index
          </Pill>
        </Row>
        <Text tone="secondary">
          Prefer live pages: serviceghost.ai/team (flat paper, no wool). Jason → Benjamin (BPO) →
          Jeth (SDR). Shadin direct on fulfillment.
        </Text>
      </Stack>

      <Callout tone="success" title="Wall one-liner">
        Money trades get phones covered and a live job-capture site in 72 hours — so missed calls
        become booked jobs while the owner stays on the tools.
      </Callout>

      <Callout tone="info" title="SDR chain">
        Benjamin owns the VA BPO staffing Jeth. Benjamin is Jason’s inside man on SDR delivery.
        Jeth dials and books Launch Calls.
      </Callout>

      <Row gap={16}>
        <Stat value="Benjamin" label="BPO / accountability" tone="info" />
        <Stat value="Jeth" label="SDR on phones" />
        <Stat value="Shadin" label="Fulfillment" tone="success" />
      </Row>

      <Divider />

      <H2>Who opens what</H2>
      <Table
        headers={["Person", "Page / canvas"]}
        rows={[
          ["Benjamin", "/team/benjamin · sdr-lead-benjamin"],
          ["Jeth (SDR)", "/team/setter · sdr-setter-handout"],
          ["Shadin", "/team/shadin"],
          ["GHL specialist", "/team/ghl"],
          ["AI operator", "/team/ai"],
        ]}
      />
    </Stack>
  );
}
