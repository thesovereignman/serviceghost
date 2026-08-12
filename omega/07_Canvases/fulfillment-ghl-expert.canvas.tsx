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

export default function FulfillmentGhlExpert() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 900 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>GHL expert</H1>
          <Spacer />
          <Pill tone="success" active>
            Under Shadin
          </Pill>
        </Row>
        <Text tone="secondary">
          Clone + brand “SG Money Trade — Lead Capture v1” into the client&apos;s GHL. AI operator
          owns Vapi — hand off calendar/location ids when site is ready.
        </Text>
      </Stack>

      <Callout tone="info" title="Done means">
        Create sub-account → apply snapshot → brand → domain → pass smoke tests without rebuilding
        from scratch.
      </Callout>

      <Divider />

      <H2>Per-client checklist</H2>
      <Table
        headers={["Phase", "Must do"]}
        rows={[
          [
            "Intake",
            "Won/deposit · logo/phone/hours/services/cities/GBP · domain plan · notify who",
          ],
          [
            "Build",
            "Client sub-account only · replace placeholders · mobile CTA · form→CRM · calendar · MCTB · reminders",
          ],
          [
            "Smoke",
            "Form+notify · click-to-call · missed-call text · test book · domain/staging OK",
          ],
          ["Handoff", "Client approval · Site Live to Shadin · ping AI ops if SKU B/C"],
        ]}
      />

      <H2>SKU load</H2>
      <Table
        headers={["SKU", "Your load"]}
        rows={[
          ["C Job Capture", "Full snapshot + brand + domain"],
          ["A Website", "Full site; lighter AI handoff"],
          ["B Ghost Agent only", "Calendar/contacts healthy; may skip full rebuild"],
        ]}
      />

      <Callout tone="warning" title="Don’t">
        Build in sales location · hostage automations · fake logos/proof · say “audit” on cold copy
        · quietly scope custom apps.
      </Callout>

      <Text size="small" tone="tertiary">
        Deep runbook in repo: docs/GHL-SNAPSHOT-RUNBOOK.md
      </Text>
    </Stack>
  );
}
