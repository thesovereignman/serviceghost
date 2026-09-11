import { COPY, MONEY, ROUTES } from '@/lib/commerce/offer'

export type TradeSlug = 'roofing' | 'hvac' | 'plumbing' | 'electrical'

export type TradeContent = {
  slug: TradeSlug
  name: string
  href: string
  title: string
  description: string
  h1: string
  intro: string
  problemHeading: string
  problemBody: string
  situations: string[]
  leaks: { title: string; body: string }[]
  website: { heading: string; body: string }
  phone: { heading: string; body: string }
  followUp: { heading: string; body: string }
  workflow: { heading: string; steps: string[] }
  faqs: { question: string; answer: string }[]
  relatedProblems: { href: string; label: string }[]
}

export const TRADES: Record<TradeSlug, TradeContent> = {
  roofing: {
    slug: 'roofing',
    name: 'Roofing',
    href: ROUTES.roofing,
    title: 'Job Capture for roofing companies',
    description:
      'Job Capture for roofing owners: catch estimate enquiries while crews are on roofs, handle storm spikes, and follow up quotes that would otherwise go cold.',
    h1: 'Roofing jobs leak while the crew is on the roof.',
    intro:
      'When a homeowner calls about a leak, a storm, or a replacement quote, the expensive lead is often the one you already paid to generate. Job Capture puts a lead-capture site in your GoHighLevel and a Ghost on missed and after-hours calls so estimates still get booked while you are on the tools.',
    problemHeading: 'The roofing leak is speed, not more ads',
    problemBody:
      'Roofing tickets are large. Storm weeks compress demand into nights and weekends. If the site cannot capture a mobile estimate request, or the office line dumps to voicemail while the crew is on a roof, that job goes to whoever answered.',
    situations: [
      'Estimate enquiries while crews are on roofs',
      'Storm-demand spikes after hours',
      'Missed high-ticket replacement calls',
      'After-hours leak and tarp requests',
      'Unworked estimate follow-up sitting in the inbox',
    ],
    leaks: [
      {
        title: 'Website',
        body: 'A brochure site that is slow on a phone, hides the form, or never says what happens after “submit” loses storm and replacement traffic you already paid for.',
      },
      {
        title: 'Phone',
        body: 'Missed calls during installs, after-hours leak calls, and storm spikes that hit voicemail instead of a booking path.',
      },
      {
        title: 'Follow-up',
        body: 'Written estimates that never get a second touch. The homeowner is still shopping; the next roofer who calls back wins.',
      },
    ],
    website: {
      heading: 'Website capture for roofing',
      body: 'Mobile-first forms for storm, leak, and replacement requests, installed in your GoHighLevel. Calendar-ready booking, not a “we’ll call you” dead end. The site is yours, in your CRM.',
    },
    phone: {
      heading: 'Phone capture for roofing',
      body: 'Missed-call text-back and after-hours answering so tarp, leak, and estimate callers are not left in voicemail. Qualification and booking into the same CRM as the site. This is intake and booking — not a claim that we dispatch crews.',
    },
    followUp: {
      heading: 'Estimate follow-up for roofing',
      body: 'Sequences that reopen written estimates: status check, questions, and a path to book or request a callback. No guaranteed close rate — the job is to stop already-quoted work from going silent.',
    },
    workflow: {
      heading: 'Example roofing workflow',
      steps: [
        'Homeowner requests a replacement or leak estimate on the capture site, or calls while the crew is on a roof.',
        'Form or Ghost lands the lead in GoHighLevel with the job type and a booking or callback slot.',
        'If an estimate already went out and sat, follow-up asks for a decision or a new appointment.',
        'You review and run the job. The Ghost does not replace a production manager.',
      ],
    },
    faqs: [
      {
        question: 'Is Service Ghost for roofers?',
        answer:
          'Yes. Job Capture is built for owner-operated roofing companies that lose jobs to missed calls, weak mobile capture, and cold estimates — across the US, not a single metro.',
      },
      {
        question: 'What does Job Capture Launch cost for a roofing company?',
        answer: `Job Capture Launch is ${MONEY.jobCapture} total. ${COPY.depositLine} Month 1 of Ghost Agent is included, then ${MONEY.ghostMonthly}/month.`,
      },
      {
        question: 'Do you handle emergency roof dispatch?',
        answer:
          'No. Ghost covers intake, qualification, booking, and handoff into your CRM. Dispatch, crew assignment, and emergency response stay with you.',
      },
    ],
    relatedProblems: [
      { href: ROUTES.missedCalls, label: 'Missed calls' },
      { href: ROUTES.afterHours, label: 'After-hours answering' },
      { href: ROUTES.estimateFollowUp, label: 'Estimate follow-up' },
    ],
  },
  hvac: {
    slug: 'hvac',
    name: 'HVAC',
    href: ROUTES.hvac,
    title: 'Job Capture for HVAC companies',
    description:
      'Job Capture for HVAC owners: catch no-cool and no-heat calls, cover seasonal spikes, and follow up maintenance quotes that would otherwise go cold.',
    h1: 'No-cool and no-heat calls do not wait for office hours.',
    intro:
      'HVAC demand spikes when the weather turns. If the site cannot book a diagnostic on a phone, or after-hours no-cool calls hit voicemail, that job goes to the company that answered. Job Capture installs a lead-capture site in your GoHighLevel and puts a Ghost on missed and after-hours calls.',
    problemHeading: 'HVAC jobs leak on speed-to-lead',
    problemBody:
      'A no-cool call at 7pm is not a newsletter subscriber. Seasonal spikes fill the board. Maintenance quotes sit. The owner on a service call cannot also be the CSR.',
    situations: [
      'No-cool / no-heat emergency calls',
      'Seasonal heat and cold spikes',
      'After-hours diagnostic demand',
      'Dispatch urgency while techs are on jobs',
      'Maintenance and replacement quote follow-up',
    ],
    leaks: [
      {
        title: 'Website',
        body: 'A site that does not make it obvious how to book a diagnostic, or that buries the form below stock photos, loses the mobile searcher who is hot or cold right now.',
      },
      {
        title: 'Phone',
        body: 'Missed calls while techs are in attics and crawlspaces. After-hours no-cool traffic that never gets a text-back.',
      },
      {
        title: 'Follow-up',
        body: 'Replacement and maintenance quotes that die after the first visit. The system already acquired the demand; nobody worked the close.',
      },
    ],
    website: {
      heading: 'Website capture for HVAC',
      body: 'Mobile-first diagnostic and quote forms in your GoHighLevel, with a calendar-ready path. Clear service vs emergency language without promising dispatch we do not run.',
    },
    phone: {
      heading: 'Phone capture for HVAC',
      body: 'Missed-call text-back and after-hours answering that qualifies urgent vs routine, offers a booking or callback, and writes the job into the same CRM. Escalation stays yours if you define it — Ghost does not dispatch techs.',
    },
    followUp: {
      heading: 'Quote follow-up for HVAC',
      body: 'Estimate and maintenance follow-up so replacement tickets and tune-up offers get a second and third touch, with a booking or callback path — not a guaranteed close.',
    },
    workflow: {
      heading: 'Example HVAC workflow',
      steps: [
        'Homeowner hits the capture site or calls after a no-cool evening.',
        'Ghost or the form qualifies, books a diagnostic window or flags a callback.',
        'Lead sits in GoHighLevel with the same record the site uses.',
        'After the quote, follow-up reopens the ticket if it sat.',
      ],
    },
    faqs: [
      {
        question: 'Is Service Ghost for HVAC companies?',
        answer:
          'Yes. Job Capture is for owner-operated HVAC companies that lose no-cool, no-heat, and quote follow-up jobs to missed calls and weak mobile capture.',
      },
      {
        question: 'What does Job Capture Launch cost for HVAC?',
        answer: `Job Capture Launch is ${MONEY.jobCapture}. ${COPY.depositLine} Month 1 Ghost Agent is included, then ${MONEY.ghostMonthly}/month.`,
      },
      {
        question: 'Does Ghost dispatch emergency HVAC calls?',
        answer:
          'No. Ghost handles intake, qualification, booking, and CRM capture. Live dispatch and on-call rotation stay with your shop.',
      },
    ],
    relatedProblems: [
      { href: ROUTES.missedCalls, label: 'Missed calls' },
      { href: ROUTES.afterHours, label: 'After-hours answering' },
      { href: ROUTES.estimateFollowUp, label: 'Estimate follow-up' },
    ],
  },
  plumbing: {
    slug: 'plumbing',
    name: 'Plumbing',
    href: ROUTES.plumbing,
    title: 'Job Capture for plumbing companies',
    description:
      'Job Capture for plumbing owners: catch burst and leak calls after hours, convert high-intent emergency traffic, and stop on-the-job missed calls from going to voicemail.',
    h1: 'Burst and leak calls do not leave a voicemail and wait.',
    intro:
      'Plumbing demand is urgent. A burst line or a backup at 9pm goes to whoever picks up. Job Capture installs a lead-capture site in your GoHighLevel and puts a Ghost on missed and after-hours calls so high-intent jobs still get triaged and booked while you are on a job.',
    problemHeading: 'Plumbing jobs leak on the first unanswered ring',
    problemBody:
      'Emergency traffic is expensive to buy and easy to lose. Owners on a slab or under a sink cannot answer the next leak. A site that only says “call us” with no mobile form loses the person who will not wait on hold.',
    situations: [
      'Burst and leak urgency',
      'After-hours drain and water-heater calls',
      'High-intent emergency search traffic',
      'On-the-job missed calls',
      'Rapid booking and triage, not a contact form black hole',
    ],
    leaks: [
      {
        title: 'Website',
        body: 'If the only CTA is a phone number and the form is buried, mobile leak traffic bounces. Capture needs a short path: what is wrong, where, and when can we come.',
      },
      {
        title: 'Phone',
        body: 'Missed calls while you are on a water heater. After-hours backups that hit voicemail and then the competitor with a live answer.',
      },
      {
        title: 'Follow-up',
        body: 'Repipe, water-heater, and camera quotes that sit. Emergency was captured; the larger ticket was not worked.',
      },
    ],
    website: {
      heading: 'Website capture for plumbing',
      body: 'Short mobile forms for leak, drain, and water-heater requests in your GoHighLevel. Calendar-ready booking for the slots you publish — not a promise of instant emergency dispatch.',
    },
    phone: {
      heading: 'Phone capture for plumbing',
      body: 'Missed-call text-back and after-hours answering that triages urgent vs routine, books or queues a callback, and writes the job into CRM. You keep dispatch and after-hours rotation.',
    },
    followUp: {
      heading: 'Estimate follow-up for plumbing',
      body: 'Follow-up on camera, repipe, and replacement quotes so the larger ticket after the emergency visit does not go silent.',
    },
    workflow: {
      heading: 'Example plumbing workflow',
      steps: [
        'Homeowner reports a leak on the capture site or calls while you are on another job.',
        'Ghost or the form captures address, issue, and a booking or callback.',
        'Record lands in GoHighLevel next to the website leads.',
        'After the visit, estimate follow-up works the remaining quote.',
      ],
    },
    faqs: [
      {
        question: 'Is Service Ghost for plumbers?',
        answer:
          'Yes. Job Capture is for owner-operated plumbing companies that lose burst, leak, and after-hours jobs to missed calls and sites that do not capture on a phone.',
      },
      {
        question: 'What does Job Capture Launch cost for plumbing?',
        answer: `Job Capture Launch is ${MONEY.jobCapture}. ${COPY.depositLine} Month 1 Ghost Agent is included, then ${MONEY.ghostMonthly}/month.`,
      },
      {
        question: 'Will Ghost send a plumber tonight?',
        answer:
          'No. Ghost takes the call or form, qualifies, and books or flags you. Emergency dispatch remains your operation.',
      },
    ],
    relatedProblems: [
      { href: ROUTES.missedCalls, label: 'Missed calls' },
      { href: ROUTES.afterHours, label: 'After-hours answering' },
      { href: ROUTES.estimateFollowUp, label: 'Estimate follow-up' },
    ],
  },
  electrical: {
    slug: 'electrical',
    name: 'Electrical',
    href: ROUTES.electrical,
    title: 'Job Capture for electrical companies',
    description:
      'Job Capture for electrical owners: catch urgent fault calls, panel and service-upgrade quotes, and install enquiries while the owner is on site and unable to answer.',
    h1: 'Fault calls and panel quotes die when the owner is in the panel.',
    intro:
      'Electrical work is often the owner on site, hands in a panel, phone in the van. Urgent fault calls, service upgrades, and install enquiries still come in. Job Capture installs a lead-capture site in your GoHighLevel and puts a Ghost on missed and after-hours calls so those jobs are booked instead of voicemail.',
    problemHeading: 'Electrical jobs leak when the only CSR is the electrician',
    problemBody:
      'Quote requests for panels and EV/install work compete with urgent fault calls. If the site cannot take a scoped enquiry, and the phone is unanswered on a job, both the emergency and the upgrade go elsewhere.',
    situations: [
      'Urgent fault and outage-style calls',
      'Quote requests for panels and service upgrades',
      'Install and remodel enquiries',
      'Owner on site and unable to answer',
      'Follow-up on written electrical estimates',
    ],
    leaks: [
      {
        title: 'Website',
        body: 'A generic “contact us” page does not capture panel, install, or fault detail. Mobile visitors bounce if they cannot describe the job and pick a time.',
      },
      {
        title: 'Phone',
        body: 'Missed fault calls while you are on a panel. After-hours “no power” calls that never get a text-back.',
      },
      {
        title: 'Follow-up',
        body: 'Service-upgrade and install quotes that sit after the site visit. The inspection happened; the close did not.',
      },
    ],
    website: {
      heading: 'Website capture for electrical',
      body: 'Mobile-first forms for fault, panel, and install enquiries in your GoHighLevel, with a calendar-ready path for the hours you actually run.',
    },
    phone: {
      heading: 'Phone capture for electrical',
      body: 'Missed-call text-back and after-hours answering that captures the issue, books or queues a callback, and writes the job into CRM. Ghost does not pull permits or dispatch an electrician.',
    },
    followUp: {
      heading: 'Estimate follow-up for electrical',
      body: 'Follow-up on panel, service, and install quotes so written numbers get a status check and a booking or callback path.',
    },
    workflow: {
      heading: 'Example electrical workflow',
      steps: [
        'Homeowner requests a panel quote on the site, or calls about a fault while you are already on a job.',
        'Form or Ghost captures the issue and a booking or callback in GoHighLevel.',
        'You run the visit. If a quote sits, follow-up reopens it.',
        'Handoff stays in your CRM — not a separate chatbot inbox.',
      ],
    },
    faqs: [
      {
        question: 'Is Service Ghost for electricians?',
        answer:
          'Yes. Job Capture is for owner-operated electrical companies that lose fault calls, panel quotes, and install enquiries to missed phones and weak mobile capture.',
      },
      {
        question: 'What does Job Capture Launch cost for electrical?',
        answer: `Job Capture Launch is ${MONEY.jobCapture}. ${COPY.depositLine} Month 1 Ghost Agent is included, then ${MONEY.ghostMonthly}/month.`,
      },
      {
        question: 'Does Ghost do electrical dispatch?',
        answer:
          'No. Ghost handles intake, qualification, booking, and CRM capture. Licensed work, permits, and dispatch stay with you.',
      },
    ],
    relatedProblems: [
      { href: ROUTES.missedCalls, label: 'Missed calls' },
      { href: ROUTES.afterHours, label: 'After-hours answering' },
      { href: ROUTES.estimateFollowUp, label: 'Estimate follow-up' },
    ],
  },
}
