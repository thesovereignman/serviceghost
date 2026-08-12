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

type Tab = "home" | "benjamin" | "setter" | "shadin" | "ghl" | "ai";

/**
 * Human-readable team playbooks board.
 * Source markdown (for git / print): docs/playbooks/
 * Open this file in Cursor as a Canvas — do not send leads raw .md.
 */
export default function TeamPlaybooksCanvas() {
  const [tab, setTab] = useCanvasState<Tab>("tab", "home");
  const dispatch = useCanvasAction();
  const openDoc = (path: string) => dispatch({ type: "openFile", path });

  return (
    <Stack gap={20} style={{ padding: 20, maxWidth: 1100 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Service Ghost — Team playbooks</H1>
          <Spacer />
          <Pill tone="success" active>
            Handouts
          </Pill>
          <Pill tone="info" active>
            2026-08-12
          </Pill>
        </Row>
        <Text tone="secondary">
          Readable board for Benjamin (SDR), setters, Shadin (fulfillment), GHL expert, and AI
          operator. Jason coaches Jeth + Benjamin on SDR; speaks with Shadin direct on ops.
        </Text>
      </Stack>

      <Callout tone="success" title="Wall one-liner">
        Money trades get phones covered and a live job-capture site in 72 hours — so missed calls
        become booked jobs while the owner stays on the tools.
      </Callout>

      <Row gap={8} wrap>
        {(
          [
            ["home", "Who gets what"],
            ["benjamin", "Benjamin · SDR lead"],
            ["setter", "Setter handout"],
            ["shadin", "Shadin · Ops lead"],
            ["ghl", "GHL expert"],
            ["ai", "AI operator"],
          ] as const
        ).map(([id, label]) => (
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

      {tab === "home" && <HomeTab openDoc={openDoc} />}
      {tab === "benjamin" && <BenjaminTab />}
      {tab === "setter" && <SetterTab />}
      {tab === "shadin" && <ShadinTab openDoc={openDoc} />}
      {tab === "ghl" && <GhlTab openDoc={openDoc} />}
      {tab === "ai" && <AiTab openDoc={openDoc} />}
    </Stack>
  );
}

function HomeTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Grid columns={3} gap={12}>
        <Stat value="Benjamin" label="SDR lead · Jeth + Jason review" tone="info" />
        <Stat value="Shadin" label="Fulfillment · Jason direct" tone="success" />
        <Stat value="4/wk" label="Install capacity" />
      </Grid>

      <H2>Give these people</H2>
      <Table
        headers={["Person", "Primary tab", "Also"]}
        rows={[
          ["Benjamin", "Benjamin · SDR lead", "Setter handout → every dialer"],
          ["SDR setters", "Setter handout", "—"],
          ["Shadin", "Shadin · Ops lead", "GHL + AI tabs for her specialists"],
          ["GHL specialist", "GHL expert", "Snapshot runbook"],
          ["AI operator", "AI operator", "Vapi + client GHL only"],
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

      <Row gap={8} wrap>
        <Button variant="secondary" onClick={() => openDoc("docs/playbooks/README.md")}>
          Playbooks index (md)
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc("docs/plans/ghost-agent-voice-portal.md")}
        >
          Voice plan
        </Button>
        <Button variant="secondary" onClick={() => openDoc("docs/GHL-SNAPSHOT-RUNBOOK.md")}>
          GHL snapshot runbook
        </Button>
      </Row>
    </Stack>
  );
}

function BenjaminTab() {
  return (
    <Stack gap={16}>
      <Row gap={8} align="center">
        <H2>Benjamin — SDR lead</H2>
        <Pill tone="info" active>
          Under Jeth
        </Pill>
      </Row>
      <Text tone="secondary">
        Fill Jason&apos;s Launch Call calendar with qualified owner-ops. Do not close or install.
        Performance review / coaching with Jeth + Jason.
      </Text>

      <Grid columns={3} gap={12}>
        <Stat value="Launch Calls" label="North star / week" tone="success" />
        <Stat value="400–500" label="Team dials / week steady" />
        <Stat value="Warm" label="Founder-owned (not Day-1 SDR)" tone="warning" />
      </Grid>

      <Card>
        <CardHeader>Daily rhythm</CardHeader>
        <CardBody>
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
        </CardBody>
      </Card>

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
        connect ends booked · Scorecard+scheduled follow-up · hard no. Attio for our pipeline. Tone:
        owner-to-owner.
      </Callout>

      <H3>Escalate same day</H3>
      <Text>
        Week-3 setter ≥300 dials and &lt;4 books · broken list/ICP · legal/custom asks · books past
        open slots or install capacity. Fulfillment questions → Shadin (not your SDR meeting).
      </Text>
    </Stack>
  );
}

function SetterTab() {
  return (
    <Stack gap={16}>
      <Row gap={8} align="center">
        <H2>Setter handout</H2>
        <Pill active>Print / share this tab</Pill>
      </Row>
      <Text tone="secondary">
        Cold dial → book 15–20 min Launch Call with Jason. Lead: Benjamin. You do not close,
        discount, install, or run Assessments.
      </Text>

      <Callout tone="success" title="Memorize">
        Phones covered + live job-capture site in ~72 business hours on their GoHighLevel — missed
        calls become booked jobs while the owner stays on the tools. Default path: Job Capture
        Launch $4,997. Capacity 4 installs/week. ICP: roof / HVAC / plumb / elec owner-ops.
      </Callout>

      <Grid columns={4} gap={12}>
        <Stat value="400–500" label="Dials / week" />
        <Stat value="40–60" label="Connects / week" />
        <Stat value="80" label="Daily dial floor" tone="warning" />
        <Stat value="100%" label="Log same day" tone="success" />
      </Grid>

      <H2>Dial SOP</H2>
      <Text>
        List → call → disposition → opener → 2 pain Qs → one-breath pitch → book Cal → SMS confirm
        → T−1 day + T−1 hour reminders → VOC to Benjamin.
      </Text>
      <Text size="small" tone="tertiary">
        Book: https://cal.com/coolestcompanyever/service-ghost · Scorecard bridge:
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

      <H2>Objections (short)</H2>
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

function ShadinTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Row gap={8} align="center">
        <H2>Shadin — Fulfillment / ops lead</H2>
        <Pill tone="success" active>
          Jason direct
        </Pill>
      </Row>
      <Text tone="secondary">
        Turn Won + Deposit into Live. Lead GHL expert + AI operator. SDR setting is Benjamin /
        Jeth — not your lane.
      </Text>

      <Grid columns={3} gap={12}>
        <Stat value="≤72h" label="Site SLA (business hrs)" tone="warning" />
        <Stat value="4/wk" label="Max installs" />
        <Stat value="Vapi+GHL" label="Ghost Agent stack" tone="info" />
      </Grid>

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
      <Row gap={12} wrap>
        <Card style={{ flex: 1, minWidth: 280 }}>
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
        <Card style={{ flex: 1, minWidth: 280 }}>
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
      </Row>

      <Row gap={8} wrap>
        <Button variant="secondary" onClick={() => openDoc("docs/GHL-SNAPSHOT-RUNBOOK.md")}>
          Snapshot runbook
        </Button>
        <Button
          variant="secondary"
          onClick={() => openDoc("docs/plans/ghost-agent-voice-portal.md")}
        >
          Voice plan
        </Button>
      </Row>
    </Stack>
  );
}

function GhlTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Row gap={8} align="center">
        <H2>GHL expert</H2>
        <Pill tone="success" active>
          Under Shadin
        </Pill>
      </Row>
      <Text tone="secondary">
        Clone + brand “SG Money Trade — Lead Capture v1” into the client&apos;s GHL. AI operator
        owns Vapi — hand off calendar/location ids when site is ready.
      </Text>

      <Callout tone="info" title="Done means">
        Create sub-account → apply snapshot → brand → domain → pass smoke tests without rebuilding
        from scratch.
      </Callout>

      <H2>Per-client checklist</H2>
      <Table
        headers={["Phase", "Must do"]}
        rows={[
          ["Intake", "Won/deposit · logo/phone/hours/services/cities/GBP · domain plan · notify who"],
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

      <Button variant="primary" onClick={() => openDoc("docs/GHL-SNAPSHOT-RUNBOOK.md")}>
        Open snapshot runbook
      </Button>
    </Stack>
  );
}

function AiTab({ openDoc }: { openDoc: (p: string) => void }) {
  return (
    <Stack gap={16}>
      <Row gap={8} align="center">
        <H2>AI operator — Ghost Agent</H2>
        <Pill tone="info" active>
          Vapi + client GHL
        </Pill>
      </Row>
      <Text tone="secondary">
        Stack locked: Vapi only for v1 (no alternate voice vendor). Tools must hit the client GHL
        location.
      </Text>

      <Callout tone="success" title="Agent Live means">
        Real cell test call → Get/Create Contact on client GHL → Check Availability → Create Event
        on client calendar → transfer works → after-hours matches foundation → no fake proof.
      </Callout>

      <H2>Phase 0 install</H2>
      <Table
        headers={["Block", "Steps"]}
        rows={[
          [
            "Intake",
            "Location ready · hours/services/cities · main + transfer # · after-hours policy · quote posture",
          ],
          [
            "Vapi",
            "Niche template · shop name + AI disclosure · foundation prompt · Vapi voice · transfer on",
          ],
          [
            "GHL tools",
            "Connect CLIENT account · Get Contact · Create Contact · Check Availability · Create Event",
          ],
          ["Phone", "Vapi DID or forward client line · document carrier steps · real cell test"],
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

      <Button
        variant="primary"
        onClick={() => openDoc("docs/plans/ghost-agent-voice-portal.md")}
      >
        Open voice plan
      </Button>
    </Stack>
  );
}
