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

export default function SdrSetterHandout() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 900 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Setter handout</H1>
          <Spacer />
          <Pill active>Print / share</Pill>
        </Row>
        <Text tone="secondary">
          Cold dial → book 15–20 min Launch Call with Jason. Lead: Benjamin. You do not close,
          discount, install, or run Assessments.
        </Text>
      </Stack>

      <Callout tone="success" title="Memorize">
        Phones covered + live job-capture site in ~72 business hours on their GoHighLevel — missed
        calls become booked jobs while the owner stays on the tools. Default path: Job Capture
        Launch $4,997. Capacity 4 installs/week. ICP: roof / HVAC / plumb / elec owner-ops.
      </Callout>

      <Row gap={12}>
        <Stat value="400–500" label="Dials / week" />
        <Stat value="40–60" label="Connects / week" />
        <Stat value="80" label="Daily dial floor" tone="warning" />
        <Stat value="100%" label="Log same day" tone="success" />
      </Row>

      <Divider />

      <H2>Dial SOP</H2>
      <Text>
        List → call → disposition → opener → 2 pain Qs → one-breath pitch → book Cal → SMS confirm
        → T−1 day + T−1 hour reminders → VOC to Benjamin.
      </Text>
      <Text size="small" tone="tertiary">
        Book: https://cal.com/coolestcompanyever/service-ghost · Scorecard:
        https://serviceghost.ai/scorecard
      </Text>

      <H2>Scripts</H2>
      <Card>
        <CardHeader>Opener</CardHeader>
        <CardBody>
          <Text>
            “Hey — is this [Name]? … Quick one: I help roofing and HVAC owners stop losing jobs from
            missed calls and dead websites. We’re Service Ghost. Got 30 seconds?”
          </Text>
        </CardBody>
      </Card>
      <Card>
        <CardHeader>Pitch → book</CardHeader>
        <CardBody>
          <Text>
            “We get you phones covered and a live job-capture site in about 72 business hours —
            installs on your GoHighLevel, AI on missed calls that books into your calendar. That’s
            our Job Capture setup. Next step is a short Launch Call — 15 minutes. I’ve got [slot A]
            or [slot B] — which is better?”
          </Text>
        </CardBody>
      </Card>
      <Card>
        <CardHeader>Soft bridge</CardHeader>
        <CardBody>
          <Text>
            Offer free Job Leak Scorecard + still put Launch Call on calendar. Scorecard without a
            next time = incomplete set. Never say “audit.”
          </Text>
        </CardBody>
      </Card>

      <H2>Objections</H2>
      <Table
        headers={["They say", "You say"]}
        rows={[
          ["Have an agency", "72-hour lead-capture map — keep them for brand. Launch Call."],
          ["AI chatbots suck", "Agree on toys. This answers the phone and books the calendar."],
          ["Too expensive", "One recovered job often covers it. Site-only ~$2k. Launch Call math."],
          ["Tried GHL", "Login ≠ install. We clone a done snapshot into your account."],
          ["Own our setup?", "No — lives in your GoHighLevel. You own it."],
          ["Email me", "Sure + scorecard — and Launch Call [A] or [B] while I’ve got you."],
        ]}
      />

      <Callout tone="info" title="Before you hang up">
        Owner name · trade · city · Cal invite · they said they can make it · SMS confirm · note
        site pain / phone pain / both.
      </Callout>
    </Stack>
  );
}
