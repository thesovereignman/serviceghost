export type HandoutSection =
  | { type: 'callout'; tone: 'success' | 'warning' | 'info' | 'danger'; title: string; body: string }
  | { type: 'stats'; items: { value: string; label: string }[] }
  | { type: 'table'; title?: string; headers: string[]; rows: string[][] }
  | { type: 'script'; title: string; body: string }
  | { type: 'list'; title: string; items: string[] }
  | { type: 'paragraph'; title?: string; body: string }

export type Handout = {
  slug: string
  title: string
  role: string
  audience: string
  summary: string
  sections: HandoutSection[]
}

export const HANDOUTS: Handout[] = [
  {
    slug: 'benjamin',
    title: 'Benjamin — BPO / SDR accountability',
    role: "VA BPO owner · Jason's inside man",
    audience: 'Benjamin',
    summary:
      "You own the VA BPO that staffs Jeth as Service Ghost's SDR. You don't dial — you make sure Jeth delivers Launch Calls, dial quality, and process against Jason's business needs.",
    sections: [
      {
        type: 'callout',
        tone: 'info',
        title: 'How the chain works',
        body: "Jason (client / outcomes) → Benjamin (BPO accountability) → Jeth (SDR on the phones). Jason reviews delivery with you. You coach and hold Jeth to the setter playbook. Issue Jeth: /team/setter.",
      },
      {
        type: 'stats',
        items: [
          { value: 'Launch Calls', label: 'Outcome you own via Jeth' },
          { value: 'Jeth', label: 'SDR dialer (your BPO)' },
          { value: 'Warm', label: 'Founder-owned (not Day-1 SDR)' },
        ],
      },
      {
        type: 'table',
        title: 'Your rhythm',
        headers: ['When', 'Do'],
        rows: [
          ['Start of block', 'Jeth has list + open Cal slots; targets clear'],
          ['During', 'Spot-check calls; coach opener + ask; fix process'],
          ['End', 'VOC from Jeth → Jason'],
          ['Daily', 'Books logged in GHL sales; invites correct'],
          ['Weekly', 'Scoreboard to Jason (copy Jeth)'],
        ],
      },
      {
        type: 'list',
        title: 'Weekly scoreboard (send Jason)',
        items: [
          'Dials · connects · books · shows · wins',
          'Top 5 objections',
          '5 verbatim VOC lines',
          'Wrong-number % / not-ICP %',
          'One script or list change · Jeth delivery notes',
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Hold Jeth to (non-negotiables)',
        body: 'Book Launch Calls only. Say Scorecard — never audit. No discounts / fake proof. Every live connect ends booked · Scorecard+scheduled follow-up · hard no. GHL sales for SG pipeline. Tone: owner-to-owner.',
      },
      {
        type: 'paragraph',
        title: 'Escalate to Jason same day',
        body: 'Jeth week-3 ≥300 dials and under 4 books · broken list/ICP · legal/custom asks · books past open slots or install capacity · BPO staffing risk on the SDR seat. Fulfillment questions → Shadin (not the SDR thread).',
      },
    ],
  },
  {
    slug: 'setter',
    title: 'SDR handout — Jeth',
    role: 'SDR · staffed via Benjamin’s BPO',
    audience: 'Jeth (and any future setters Benjamin places)',
    summary:
      'Cold dial → book 15–20 min Launch Call with Jason. Benjamin is your BPO lead and Jason’s accountability partner — escalate process issues to Benjamin, not Jason.',
    sections: [
      {
        type: 'callout',
        tone: 'success',
        title: 'Memorize',
        body: 'Phones covered + live job-capture site in ~72 business hours on their GoHighLevel — missed calls become booked jobs while the owner stays on the tools. Default path: Job Capture Launch $4,997. Capacity 4 installs/week. ICP: roof / HVAC / plumb / elec owner-ops.',
      },
      {
        type: 'stats',
        items: [
          { value: '400–500', label: 'Dials / week' },
          { value: '40–60', label: 'Connects / week' },
          { value: '80', label: 'Daily dial floor' },
          { value: '100%', label: 'Log same day' },
        ],
      },
      {
        type: 'paragraph',
        title: 'Dial SOP',
        body: 'List → call → disposition → opener → 2 pain Qs → one-breath pitch → book Cal → SMS confirm → T−1 day + T−1 hour reminders → VOC to Benjamin.',
      },
      {
        type: 'list',
        title: 'Live links',
        items: [
          'Launch Call: https://cal.com/coolestcompanyever/service-ghost',
          'Scorecard: https://serviceghost.ai/scorecard',
        ],
      },
      {
        type: 'script',
        title: 'Opener',
        body: '“Hey — is this [Name]? … Quick one: I help roofing and HVAC owners stop losing jobs from missed calls and dead websites. We’re Service Ghost. Got 30 seconds?”',
      },
      {
        type: 'script',
        title: 'Pitch → book',
        body: '“We get you phones covered and a live job-capture site in about 72 business hours — installs on your GoHighLevel, AI on missed calls that books into your calendar. That’s our Job Capture setup. Next step is a short Launch Call — 15 minutes. I’ve got [slot A] or [slot B] — which is better?”',
      },
      {
        type: 'script',
        title: 'Soft bridge',
        body: 'Offer free Job Leak Scorecard + still put Launch Call on calendar. Scorecard without a next time = incomplete set. Never say “audit.”',
      },
      {
        type: 'table',
        title: 'Objections',
        headers: ['They say', 'You say'],
        rows: [
          ['Have an agency', '72-hour lead-capture map — keep them for brand. Launch Call.'],
          ['AI chatbots suck', 'Agree on toys. This answers the phone and books the calendar.'],
          ['Too expensive', 'One recovered job often covers it. Site-only ~$2k. Launch Call math.'],
          ['Tried GHL', 'Login ≠ install. We clone a done snapshot into your account.'],
          ['Looking at Avoca', 'AI call center for CSR teams + ServiceTitan. We also fix the dead site. Launch Call maps the leak.'],
          ['Already on Avoca', 'Phones covered — keep them. If the site leaks, Website Launch. Launch Call.'],
          ['Own our setup?', 'No — lives in your GoHighLevel. You own it.'],
          ['Email me', 'Sure + scorecard — and Launch Call [A] or [B] while I’ve got you.'],
        ],
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'Before you hang up',
        body: 'Owner name · trade · city · Cal invite · they said they can make it · SMS confirm · note site pain / phone pain / both.',
      },
      {
        type: 'paragraph',
        title: 'When stuck',
        body: 'Ask Benjamin (BPO / accountability). Do not invent offers. Do not message Jason about install details — that’s fulfillment (Shadin).',
      },
    ],
  },
  {
    slug: 'shadin',
    title: 'Shadin — Fulfillment / ops lead',
    role: 'Fulfillment lead · Jason direct',
    audience: 'Shadin',
    summary:
      'Turn Won + Deposit into Live. Lead GHL expert + AI operator. SDR setting is Jeth (via Benjamin’s BPO) — not your lane.',
    sections: [
      {
        type: 'stats',
        items: [
          { value: '≤72h', label: 'Site SLA (business hrs)' },
          { value: '4/wk', label: 'Max installs' },
          { value: 'Vapi+GHL', label: 'Ghost Agent stack' },
        ],
      },
      {
        type: 'table',
        title: 'Path: Assess → Optimize → Automate',
        headers: ['Stage', 'Who', 'Done when'],
        rows: [
          ['Intake / foundation', 'Partner or you', 'Hours, services, cities, phone, brand, rules'],
          ['GHL install', 'GHL expert', 'Snapshot branded, domain, smoke pass'],
          ['Ghost Agent', 'AI operator', 'Vapi live, tools on client GHL, transfer works'],
          ['QA + handoff', 'You', 'Client approval · Live stage · Day-7 booked'],
        ],
      },
      {
        type: 'table',
        title: 'SKU → work order',
        headers: ['Won as', 'GHL site', 'Ghost Agent'],
        rows: [
          ['C · Job Capture $4,997', 'Yes', 'Yes + month 1'],
          ['A · Website $1,997', 'Yes', 'No (upsell later)'],
          ['B · Ghost Agent', 'Light / existing OK', 'Yes'],
          ['Assessment $999', 'Deliverable only', 'No install yet'],
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Fence',
        body: 'Agent tools always on the client sub-account — never Service Ghost sales GHL.',
      },
      {
        type: 'list',
        title: 'Site Live checklist',
        items: [
          'Mobile click-to-call',
          'Form → contact + notify',
          'Missed-call text-back ON',
          'Domain or approved temp',
          'Client “looks like us”',
        ],
      },
      {
        type: 'list',
        title: 'Agent Live checklist',
        items: [
          'Test call books client calendar',
          'Contact in client GHL',
          'Transfer works',
          'After-hours matches notes',
          'No fake proof / no “audit”',
        ],
      },
      {
        type: 'paragraph',
        title: 'Weekly with Jason',
        body: 'Pipeline Deposit→Installing→Live · SLA breaches · Agent live/QA/blocked · one process fix · blockers needing access/payment/scope.',
      },
    ],
  },
  {
    slug: 'ghl',
    title: 'GHL expert',
    role: 'GHL specialist · under Shadin',
    audience: 'GHL specialist',
    summary:
      'Clone + brand “SG Money Trade — Lead Capture v1” into the client’s GHL. AI operator owns Vapi — hand off calendar/location ids when site is ready.',
    sections: [
      {
        type: 'callout',
        tone: 'info',
        title: 'Done means',
        body: 'Create sub-account → apply snapshot → brand → domain → pass smoke tests without rebuilding from scratch.',
      },
      {
        type: 'table',
        title: 'Per-client checklist',
        headers: ['Phase', 'Must do'],
        rows: [
          [
            'Intake',
            'Won/deposit · logo/phone/hours/services/cities/GBP · domain plan · notify who',
          ],
          [
            'Build',
            'Client sub-account only · replace placeholders · mobile CTA · form→CRM · calendar · MCTB · reminders',
          ],
          ['Smoke', 'Form+notify · click-to-call · missed-call text · test book · domain/staging OK'],
          ['Handoff', 'Client approval · Site Live to Shadin · ping AI ops if SKU B/C'],
        ],
      },
      {
        type: 'table',
        title: 'SKU load',
        headers: ['SKU', 'Your load'],
        rows: [
          ['C Job Capture', 'Full snapshot + brand + domain'],
          ['A Website', 'Full site; lighter AI handoff'],
          ['B Ghost Agent only', 'Calendar/contacts healthy; may skip full rebuild'],
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Don’t',
        body: 'Build in sales location · hostage automations · fake logos/proof · say “audit” on cold copy · quietly scope custom apps.',
      },
    ],
  },
  {
    slug: 'ai',
    title: 'AI operator — Ghost Agent',
    role: 'AI operator · under Shadin',
    audience: 'AI operator',
    summary: 'Stack locked: Vapi only for v1. Tools must hit the client GHL location.',
    sections: [
      {
        type: 'callout',
        tone: 'success',
        title: 'Agent Live means',
        body: 'Real cell test call → Get/Create Contact on client GHL → Check Availability → Create Event on client calendar → transfer works → after-hours matches foundation → no fake proof.',
      },
      {
        type: 'table',
        title: 'Phase 0 install',
        headers: ['Block', 'Steps'],
        rows: [
          [
            'Intake',
            'Location ready · hours/services/cities · main + transfer # · after-hours · quote posture',
          ],
          [
            'Vapi',
            'Niche template · shop name + AI disclosure · foundation prompt · Vapi voice · transfer on',
          ],
          [
            'GHL tools',
            'Connect CLIENT account · Get Contact · Create Contact · Check Availability · Create Event',
          ],
          ['Phone', 'Vapi DID or forward client line · document carrier · real cell test'],
          ['QA', 'Book · existing contact · transfer · after-hours · Agent Live + recording to Shadin'],
        ],
      },
      {
        type: 'paragraph',
        title: 'Call flow in the prompt',
        body: 'Greet + disclose → name / callback read-back / address / job type / urgency / window → tools → confirm only if Create Event succeeded → transfer if asked, emergency, angry, or out of scope.',
      },
      {
        type: 'callout',
        tone: 'danger',
        title: 'P0 bug',
        body: 'Tools pointed at Service Ghost sales GHL instead of the client = stop and fix before go-live.',
      },
      {
        type: 'paragraph',
        title: 'Forbidden in prompts',
        body: 'Fake case studies · guaranteed phone prices · creator/Ghost Growth CTAs · “audit” · SOC 2 · “600+ SMBs.”',
      },
    ],
  },
  {
    slug: 'rnd',
    title: 'R&D — Zurvn / neurosymbolic engine',
    role: 'Internal architecture · Jason + technical co-builder',
    audience: 'Jason + engineer',
    summary:
      'Neurosymbolic layer is the core engine behind Zurvn. Zurvn powers Company Arc and Service Ghost. Shared engine, separate brands, GTM, and tenants. Never lead Job Capture copy with “neurosymbolic,” Zurvn, or Company Arc.',
    sections: [
      {
        type: 'callout',
        tone: 'success',
        title: 'Engine lock (2026-08-16)',
        body: 'Neurosymbolic layer → Zurvn (core engine) → Company Arc + Service Ghost. Build the brain once in Zurvn. Apps consume it. Job Capture cash is still P0 — do not stall Launch Calls for the engine.',
      },
      {
        type: 'table',
        title: 'Portfolio stack',
        headers: ['Layer', 'Role', 'Public?'],
        rows: [
          ['Neurosymbolic', 'Technology: neural + symbolic + write policy + meta-cognition', 'Never on cold'],
          ['Zurvn', 'Shared engine that implements the layer', 'Not a Job Capture SKU'],
          ['Company Arc', 'App — AI cofounder / company-building', 'Arc GTM only'],
          ['Service Ghost', 'App — Job Capture for money trades', 'Scorecard / Launch $4,997'],
        ],
      },
      {
        type: 'callout',
        tone: 'warning',
        title: 'Fence',
        body: 'SG owners buy continuity, judgment, and booked jobs — not ontology. Public SG language: “it remembers,” “knows your rules,” “won’t invent,” “asks before changing the plan.” No Zurvn or Arc on the dialer.',
      },
      {
        type: 'stats',
        items: [
          { value: '13', label: 'Primary papers ingested' },
          { value: '5%', label: 'NeSy papers on meta-cognition' },
          { value: 'LLM→Symbolic', label: 'Preferred integration' },
          { value: 'Unknown', label: 'First-class state' },
        ],
      },
      {
        type: 'list',
        title: 'Stack (internal)',
        items: [
          'Neural (System 1): calls, site, reviews, photos, SMS, CRM crumbs',
          'Grounding: foundation models extract candidate facts / intents',
          'Symbolic (System 2): business graph + rules + permissions + brand locks',
          'Agent loop: retrieve → propose → verify → HITL if required → execute → write',
          'Meta-cognition: confidence, contradiction, lock / correct / forget, decision memory',
        ],
      },
      {
        type: 'table',
        title: 'Non-negotiable symbolic objects',
        headers: ['Class', 'Write authority'],
        rows: [
          ['Hard facts (name, geo, hours, licenses)', 'Owner confirm if high impact'],
          ['Commercial rules (offers, floors, exclusions)', 'Owner / ops approve'],
          ['Permissions (consent, frequency, DNC)', 'System enforced'],
          ['Brand likeness (voice, forbidden claims)', 'Owner lockable'],
          ['Evidence + decision memory', 'System measured + review'],
        ],
      },
      {
        type: 'table',
        title: 'By surface',
        headers: ['Surface', 'Neural', 'Symbolic / meta'],
        rows: [
          ['Job Capture', 'Intent, urgency, address', 'Hours, serviceability, never invent coverage'],
          ['Plan / Create', 'Draft in likeness', 'Approved offers + claim whitelist'],
          ['Customers / Results', 'Summarize objections', 'Consent, attribution, close the loop'],
        ],
      },
      {
        type: 'callout',
        tone: 'danger',
        title: 'Do not',
        body: 'Store only embeddings and call that memory. Promote a caller opinion or one LLM pass to positioning. Train an end-to-end NeSy model per trade before a typed business graph exists. Equate Chain-of-Thought with System 2 guarantees.',
      },
      {
        type: 'callout',
        tone: 'info',
        title: 'TypeSafe / Jev (2026-09-21)',
        body: 'Fast System 1 decision API (typed probabilities, ~100 ms, no memory). Related to Zurvn’s neural/grounding step only — not the engine. No white paper. Do not put it on Job Capture cold. Note: research/2026-09-21/typesafe-jev-system-one.md. Almeida corpus (InstructGPT, Bitterest Lesson, KV-cache, RLHF talk) → builder rules: research/2026-09-21/almeida-zurvn-dossier.md.',
      },
      {
        type: 'list',
        title: 'Open questions',
        items: [
          'Minimum viable business graph for a 72-hour roof/HVAC/plumb/elec install?',
          'Which writes are hard-gated vs soft-gated inside policy?',
          'Decision memory per-business only, or anonymized trade/geo priors?',
          'GHL as system-of-record vs SG symbolic ledger authority?',
        ],
      },
      {
        type: 'paragraph',
        title: 'Source (git / print)',
        body: 'Lock: docs/ZURVN.md. Synthesis: research/2026-08-01/neurosymbolic-ai-synthesis.md. Catalog: research/2026-08-01/raw/neurosymbolic-paper-catalog.md. Landscape: research/2026-07-31/landscape-and-product-strategy.md. TypeSafe/Jev (System 1 vendor, not the engine): research/2026-09-21/typesafe-jev-system-one.md. Ghost Growth §5 consumes Zurvn — do not fork a second brain.',
      },
    ],
  },
]

export function getHandout(slug: string): Handout | undefined {
  return HANDOUTS.find((h) => h.slug === slug)
}

export const HANDOUT_SLUGS = HANDOUTS.map((h) => h.slug)
