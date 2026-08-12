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

export default function SdrLeadBenjamin() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 900 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Benjamin — SDR lead</H1>
          <Spacer />
          <Pill tone="info" active>
            Under Jeth
          </Pill>
        </Row>
        <Text tone="secondary">
          Fill Jason&apos;s Launch Call calendar with qualified owner-ops. Do not close or install.
          Performance review with Jeth + Jason.
        </Text>
      </Stack>

      <Row gap={16}>
        <Stat value="Launch Calls" label="North star / week" tone="success" />
        <Stat value="400–500" label="Team dials / week" />
        <Stat value="Warm" label="Founder-owned (not Day-1 SDR)" tone="warning" />
      </Row>

      <Divider />

      <H2>Daily rhythm</H2>
      <Table
        headers={["When", "Do"]}
        rows={[
          ["Start of block", "List slice loaded; Cal slots open"],
          ["During", "Spot-check 3–5 calls / week; coach opener + ask"],
          ["End", "VOC phrases → Jason"],
          ["Daily", "Books in Attio; invites correct"],
          ["Weekly", "Scoreboard to Jeth + Jason"],
        ]}
      />

      <Card>
        <CardHeader>Weekly scoreboard (send)</CardHeader>
        <CardBody>
          <Stack gap={8}>
            <Text>1. Dials · connects · books · shows · wins</Text>
            <Text>2. Top 5 objections</Text>
            <Text>3. 5 verbatim VOC lines</Text>
            <Text>4. Wrong-number % / not-ICP %</Text>
            <Text>5. One script or list change</Text>
          </Stack>
        </CardBody>
      </Card>

      <Callout tone="warning" title="Coach non-negotiables">
        Book Launch Calls only. Say Scorecard — never audit. No discounts / fake proof. Every live
        connect ends booked · Scorecard+scheduled follow-up · hard no. Attio for our pipeline.
        Tone: owner-to-owner.
      </Callout>

      <H2>Escalate same day</H2>
      <Text>
        Week-3 setter ≥300 dials and under 4 books · broken list/ICP · legal/custom asks · books
        past open slots or install capacity. Fulfillment questions → Shadin (not your SDR meeting).
      </Text>
    </Stack>
  );
}
