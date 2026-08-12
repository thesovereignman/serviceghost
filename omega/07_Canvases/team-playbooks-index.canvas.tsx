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
          Open one canvas per role. Jason coaches Jeth + Benjamin on SDR; speaks with Shadin
          direct on ops.
        </Text>
      </Stack>

      <Callout tone="success" title="Wall one-liner">
        Money trades get phones covered and a live job-capture site in 72 hours — so missed calls
        become booked jobs while the owner stays on the tools.
      </Callout>

      <Row gap={16}>
        <Stat value="Benjamin" label="SDR lead" tone="info" />
        <Stat value="Shadin" label="Fulfillment lead" tone="success" />
        <Stat value="4/wk" label="Install capacity" />
      </Row>

      <Divider />

      <H2>Who opens what</H2>
      <Table
        headers={["Person", "Canvas file"]}
        rows={[
          ["Benjamin", "sdr-lead-benjamin.canvas.tsx"],
          ["Every setter", "sdr-setter-handout.canvas.tsx"],
          ["Shadin", "fulfillment-shadin.canvas.tsx"],
          ["GHL specialist", "fulfillment-ghl-expert.canvas.tsx"],
          ["AI operator", "fulfillment-ai-operator.canvas.tsx"],
        ]}
      />

      <H2>Live links</H2>
      <Table
        headers={["Thing", "URL"]}
        rows={[
          ["Site", "https://serviceghost.ai"],
          ["Scorecard", "https://serviceghost.ai/scorecard"],
          ["Launch Call", "https://cal.com/coolestcompanyever/service-ghost"],
          ["Job Capture deposit", "https://buy.stripe.com/28E00k6sebmo19Q8Z633W00"],
          ["Assessment $999", "https://buy.stripe.com/5kQ9AUg2O624aKq1wE33W01"],
        ]}
      />

      <Callout tone="info" title="Systems">
        Attio = SG sales CRM. Client GHL = site / SMS / calendar / install. Ghost Agent = Vapi +
        client GHL tools. Never put agent tools on the sales location.
      </Callout>
    </Stack>
  );
}
