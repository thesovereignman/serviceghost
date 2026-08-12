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
  Spacer,
} from "cursor/canvas";

export default function FulfillmentAiOperator() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 900 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>AI operator — Ghost Agent</H1>
          <Spacer />
          <Pill tone="info" active>
            Vapi + client GHL
          </Pill>
        </Row>
        <Text tone="secondary">
          Stack locked: Vapi only for v1. Tools must hit the client GHL location.
        </Text>
      </Stack>

      <Callout tone="success" title="Agent Live means">
        Real cell test call → Get/Create Contact on client GHL → Check Availability → Create Event
        on client calendar → transfer works → after-hours matches foundation → no fake proof.
      </Callout>

      <Divider />

      <H2>Phase 0 install</H2>
      <Table
        headers={["Block", "Steps"]}
        rows={[
          [
            "Intake",
            "Location ready · hours/services/cities · main + transfer # · after-hours · quote posture",
          ],
          [
            "Vapi",
            "Niche template · shop name + AI disclosure · foundation prompt · Vapi voice · transfer on",
          ],
          [
            "GHL tools",
            "Connect CLIENT account · Get Contact · Create Contact · Check Availability · Create Event",
          ],
          ["Phone", "Vapi DID or forward client line · document carrier · real cell test"],
          ["QA", "Book · existing contact · transfer · after-hours · Agent Live + recording to Shadin"],
        ]}
      />

      <H2>Call flow in the prompt</H2>
      <Text>
        Greet + disclose → name / callback read-back / address / job type / urgency / window →
        tools → confirm only if Create Event succeeded → transfer if asked, emergency, angry, or
        out of scope.
      </Text>

      <Callout tone="danger" title="P0 bug">
        Tools pointed at Service Ghost sales GHL instead of the client = stop and fix before
        go-live.
      </Callout>

      <H2>Forbidden in prompts</H2>
      <Text>
        Fake case studies · guaranteed phone prices · creator/Ghost Growth CTAs · “audit” · SOC 2 ·
        “600+ SMBs.”
      </Text>

      <Text size="small" tone="tertiary">
        Deep plan in repo: docs/plans/ghost-agent-voice-portal.md
      </Text>
    </Stack>
  );
}