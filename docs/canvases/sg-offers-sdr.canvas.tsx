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

export default function ServiceGhostOffersForSdr() {
  return (
    <Stack gap={24} style={{ padding: 24, maxWidth: 960 }}>
      <Stack gap={6}>
        <Row gap={8} align="center">
          <H1>Service Ghost — Offers</H1>
          <Spacer />
          <Pill tone="info" active>
            SDR cheat sheet
          </Pill>
        </Row>
        <Text tone="secondary">
          Your job: book Launch Calls. Jason closes and takes payment. Do not negotiate price on
          the dial. Never say &quot;audit&quot; to a client — say Scorecard.
        </Text>
      </Stack>

      <Callout tone="success" title="What we do (say this)">
        Money trades get phones covered and a live job-capture site in 72 hours — so missed calls
        become booked jobs while the owner stays on the tools.
      </Callout>

      <Callout tone="info" title="How we sell (overall motion)">
        Cold dial money trades → soft Job Leak Scorecard ask if needed → book a 15–20 min Launch
        Call with Jason → he maps A / B / C → 50% deposit → GHL snapshot into their account. You
        set. He closes. Capacity: max 4 installs / week. (Warm Assessments are founder-owned — not
        your dial script.)
      </Callout>

      <H2>1. Job Leak Scorecard</H2>
      <Card>
        <CardHeader trailing={<Pill tone="warning" active>Free · Attraction</Pill>}>
          Job Leak Scorecard
        </CardHeader>
        <CardBody>
          <Stack gap={10}>
            <Stat value="Free" label="Price" tone="warning" />
            <Text weight="semibold">Description</Text>
            <Text>
              A free one-page scorecard of their website and mobile experience. We grade how bad
              leads are leaking (dead site, weak click-to-call, no after-hours path) and list 3–5
              concrete fixes. Soft open when they are not ready to buy yet.
            </Text>
            <Text weight="semibold">How it&apos;s sold</Text>
            <Text>
              Not sold for money — used as a bridge on the cold dial. You offer it when they
              hesitate, then always put a Launch Call on the calendar to walk the findings (they
              can cancel if it&apos;s a nothing-burger). Jason delivers the 1-pager within 24 hours.
              Scorecard without a next time on the calendar = incomplete set.
            </Text>
            <Text size="small" tone="tertiary">
              SDR owns: offer + book follow-up. Jason owns: write/send scorecard.
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <H2>2. Job Capture Launch (default)</H2>
      <Card>
        <CardHeader trailing={<Pill tone="success" active>Grand Slam · SKU C</Pill>}>
          Job Capture Launch
        </CardHeader>
        <CardBody>
          <Stack gap={10}>
            <Stat value="$4,997" label="Price" tone="success" />
            <Text weight="semibold">Description</Text>
            <Text>
              The full install. Live lead-capture website in about 72 business hours on their
              GoHighLevel + Ghost Agent on the phones (missed calls, after-hours, estimate
              follow-up) with month 1 included. For weak/missing sites and phones that bleed jobs.
              Includes scorecard, GBP/CTA QA, script pack, follow-up sequence, Day-7 call, partner
              foundation call.
            </Text>
            <Text weight="semibold">How it&apos;s sold</Text>
            <Text>
              Default close on the Launch Call when site pain + phone pain show up (most money
              trades). You do not quote hard or take payment — you book Jason. On the call he
              confirms fit, sends the 50% deposit link, runs intake, then clones the master
              snapshot into their account. Balance due on site go-live. Agent after process optimize
              for this package. Lead every dial toward this Launch Call unless they clearly only
              want site-only.
            </Text>
            <Text size="small" tone="tertiary">
              SDR owns: set Launch Call framed as Job Capture map. Jason owns: close, deposit,
              install.
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <H2>3. Website Launch</H2>
      <Card>
        <CardHeader trailing={<Pill active>Downsell · SKU A</Pill>}>Website Launch</CardHeader>
        <CardBody>
          <Stack gap={10}>
            <Stat value="$1,997" label="Price" />
            <Text weight="semibold">Description</Text>
            <Text>
              Site-only DFY path. Same ~72-business-hour live lead-capture site on their
              GoHighLevel (snapshot, branded, forms → CRM), without the full Ghost Agent package up
              front. Low-regret entry when they want the site fixed first.
            </Text>
            <Text weight="semibold">How it&apos;s sold</Text>
            <Text>
              Feature downsell on the Launch Call — not what you lead with on the dial. If they ask
              price early, bridge (“usually about two to five thousand…”) and still book Jason. He
              offers A when they flinch on C or truly only have site pain. Same deposit motion (50%
              to start). Later upsell: add Ghost Agent once live.
            </Text>
            <Text size="small" tone="tertiary">
              SDR owns: never discount or “sell A” as the pitch. Jason owns: choose A vs C.
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <H2>4. Ghost Agent</H2>
      <Card>
        <CardHeader trailing={<Pill tone="info" active>Continuity · SKU B</Pill>}>
          Ghost Agent
        </CardHeader>
        <CardBody>
          <Stack gap={10}>
            <Stat value="$997 + $497/mo" label="Setup + monthly" tone="info" />
            <Text weight="semibold">Description</Text>
            <Text>
              AI on their business line: missed calls, after-hours, estimate follow-up → books into
              their GoHighLevel calendar. Setup wires the recipes; monthly keeps the agent live.
              Best when the website is already fine but jobs die on the phone. They own the account.
            </Text>
            <Text weight="semibold">How it&apos;s sold</Text>
            <Text>
              Not the cold-dial lead. Two paths: (1) On Launch Call, Jason sells B when site is OK
              and phone pain is the issue; setup due before agent goes live, then $497/mo. (2) After
              Website Launch or Job Capture, continuity / upsell to keep MRR. You note “phones hurt
              / site OK” in the booking so Jason is ready — you don’t pitch B as the opener. Jason
              may raise price if yes-rate is too high, or upsell Ghost Concierge.
            </Text>
            <Text size="small" tone="tertiary">
              SDR owns: flag phone-only pain in notes. Jason owns: close setup + start monthly.
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <H2>5. Ghost Concierge (founder upsell)</H2>
      <Card>
        <CardHeader trailing={<Pill tone="success" active>Continuity+ · B+</Pill>}>
          Ghost Concierge
        </CardHeader>
        <CardBody>
          <Stack gap={10}>
            <Stat value="~$1,200/mo+" label="Start · raise after easy yes" tone="success" />
            <Text weight="semibold">Description</Text>
            <Text>
              Higher accountability tier: Ghost Agent live + ~two 45-min optimization calls / month
              + async channel. For owners who want forced progress, not just the agent running.
            </Text>
            <Text weight="semibold">How it&apos;s sold</Text>
            <Text>
              Founder-only. You do not pitch Concierge on the dial. Flag “wants handholding /
              monthly coaching” in notes if you hear it.
            </Text>
          </Stack>
        </CardBody>
      </Card>

      <Divider />

      <H2>Who sells what</H2>
      <Table
        headers={["Offer", "Price", "Sold how", "Who closes"]}
        rows={[
          [
            "Job Leak Scorecard",
            "Free",
            "Cold-dial bridge → always book Launch Call to walk it",
            "SDR sets · Jason delivers",
          ],
          [
            "Service Ghost Assessment",
            "$999",
            "Warm / referral / custom gate — not SDR dial script",
            "Jason",
          ],
          [
            "Job Capture Launch",
            "$4,997",
            "Default Launch Call close · 50% deposit · snapshot install",
            "Jason",
          ],
          [
            "Website Launch",
            "$1,997",
            "Downsell on Launch Call if they won’t take C",
            "Jason",
          ],
          [
            "Ghost Agent",
            "$997 + $497/mo",
            "Launch Call when site OK / phones hurt · or post-install upsell",
            "Jason",
          ],
          [
            "Ghost Concierge",
            "~$1,200/mo+",
            "Founder upsell for accountability tier",
            "Jason",
          ],
        ]}
        rowTone={["warning", "info", "success", "neutral", "info", "success"]}
        striped
      />

      <H2>Setter routing (for your notes)</H2>
      <Table
        headers={["What you hear", "Steer Launch Call toward"]}
        rows={[
          ["Bad / no site (scorecard F–D)", "Job Capture Launch (C)"],
          ["Site OK + missed calls / after-hours", "Ghost Agent (B) — Jason may still show C"],
          ["Both site + phone pain", "Job Capture Launch (C)"],
          ["“Too expensive” / site-only insistence", "Jason may downsell Website Launch (A)"],
          ["Wants monthly handholding", "Note for Jason → Concierge"],
        ]}
        striped
      />

      <H2>If they ask “how much?”</H2>
      <Callout tone="info" title="Say this — then book">
        “Depends on site-only vs site + phone agent — usually between about two and five thousand
        to launch, then an optional monthly for the agent. The Launch Call maps which fits in 15
        minutes — I’ve got [slot A] or [slot B].”
      </Callout>

      <Callout tone="warning" title="Never say">
        Audit · Launch Stack · “600+ customers” · SOC 2 · fake bonuses · SEO agency pitch · that
        you’re the closer · that you’ll take their card on this call.
      </Callout>

      <Text tone="tertiary" size="small">
        Service Ghost · SDR offer card · updated 2026-08-01 · Max 4 installs/week · Client owns GHL
      </Text>
    </Stack>
  );
}
