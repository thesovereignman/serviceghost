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
          <H1>Benjamin — BPO / SDR accountability</H1>
          <Spacer />
          <Pill tone="info" active>
            Jason&apos;s inside man
          </Pill>
        </Row>
        <Text tone="secondary">
          You own the VA BPO that staffs Jeth as Service Ghost&apos;s SDR. You are not the dialer —
          you make sure Jeth delivers Launch Calls and dial quality against Jason&apos;s needs.
        </Text>
      </Stack>

      <Callout tone="info" title="Chain">
        Jason (client needs) → Benjamin (BPO accountability) → Jeth (SDR dials / books). Jason
        coaches Benjamin on outcomes. Benjamin coaches and holds Jeth to the setter playbook.
      </Callout>

      <Row gap={16}>
        <Stat value="Launch Calls" label="Outcome you own via Jeth" tone="success" />
        <Stat value="Jeth" label="SDR on the phones" />
        <Stat value="Warm" label="Founder-owned (not Day-1 SDR)" tone="warning" />
      </Row>

      <Divider />

      <H2>Your rhythm</H2>
      <Table
        headers={["When", "Do"]}
        rows={[
          ["Start of block", "Jeth has list + open Cal slots; targets clear"],
          ["During", "Spot-check calls; coach opener + ask; fix process"],
          ["End", "VOC from Jeth → Jason"],
          ["Daily", "Books in GHL sales; invites correct"],
          ["Weekly", "Scoreboard to Jason (copy Jeth)"],
        ]}
      />

      <Card>
        <CardHeader>Weekly scoreboard (send Jason)</CardHeader>
        <CardBody>
          <Stack gap={8}>
            <Text>1. Dials · connects · books · shows · wins</Text>
            <Text>2. Top 5 objections</Text>
            <Text>3. 5 verbatim VOC lines</Text>
            <Text>4. Wrong-number % / not-ICP %</Text>
            <Text>5. One script or list change · Jeth delivery notes</Text>
          </Stack>
        </CardBody>
      </Card>

      <Callout tone="warning" title="Hold Jeth to">
        Book Launch Calls only. Say Scorecard — never audit. No discounts / fake proof. Every live
        connect ends booked · Scorecard+scheduled follow-up · hard no. GHL sales for SG pipeline. Tone:
        owner-to-owner.
      </Callout>

      <H2>Escalate to Jason same day</H2>
      <Text>
        Jeth week-3 ≥300 dials and under 4 books · broken list/ICP · legal/custom asks · books past
        open slots or install capacity · BPO staffing risk. Fulfillment → Shadin (not SDR thread).
      </Text>
    </Stack>
  );
}
