import { COPY, CORE_TRADES, MONEY, ROUTES } from '@/lib/commerce/offer'

export type ProblemSlug = 'missed-calls' | 'after-hours-answering' | 'estimate-follow-up'

export type ProblemContent = {
  slug: ProblemSlug
  name: string
  href: string
  title: string
  description: string
  h1: string
  intro: string
  idea: string
  sections: { heading: string; body: string }[]
  faqs: { question: string; answer: string }[]
  relatedTrades: { href: string; label: string }[]
}

export const PROBLEMS: Record<ProblemSlug, ProblemContent> = {
  'missed-calls': {
    slug: 'missed-calls',
    name: 'Missed calls',
    href: ROUTES.missedCalls,
    title: 'Missed-call capture for home-service companies',
    description:
      'The expensive lead is often the one you already paid to generate and did not answer. Job Capture adds missed-call text-back, qualification, booking, and CRM handoff.',
    h1: 'The expensive lead is the one you already paid for and did not answer.',
    intro:
      'Home-service owners buy traffic, then lose the call while they are on a job. Job Capture installs missed-call handling into your GoHighLevel: text-back, qualification, booking, CRM capture, and a handoff to you — not a voicemail pile.',
    idea: 'Missed-call leakage is already-acquired demand walking to the next company on the list.',
    sections: [
      {
        heading: 'Where missed-call leakage happens',
        body: 'Crews on roofs, in attics, under sinks, or in panels. The phone rings. Voicemail fills. The caller hires whoever picked up. Ads did their job; the phone did not.',
      },
      {
        heading: 'Text-back',
        body: 'A missed call can get an immediate text so the job is not left on hold. The Ghost asks what they need and offers a booking or callback — in owner language, not a chatbot toy.',
      },
      {
        heading: 'Qualification and booking',
        body: 'Intake captures trade, issue, and timing. If you publish calendar slots, the path can book. If not, it queues a callback. We do not invent dispatch capabilities the install does not have.',
      },
      {
        heading: 'CRM capture and handoff',
        body: 'The same GoHighLevel record the website uses. You see the job, not a separate inbox. Handoff is to your shop — Ghost does not replace a general manager.',
      },
    ],
    faqs: [
      {
        question: 'What happens to missed calls with Service Ghost?',
        answer:
          'Ghost covers missed-call text-back, qualification, booking or callback, and CRM capture in your GoHighLevel. You keep dispatch and the job.',
      },
      {
        question: 'How much is Job Capture Launch?',
        answer: `Job Capture Launch is ${MONEY.jobCapture} total. ${COPY.depositLine} Month 1 Ghost Agent is included, then ${MONEY.ghostMonthly}/month.`,
      },
    ],
    relatedTrades: CORE_TRADES.map((t) => ({ href: t.href, label: t.name })),
  },
  'after-hours-answering': {
    slug: 'after-hours-answering',
    name: 'After-hours answering',
    href: ROUTES.afterHours,
    title: 'After-hours answering for home-service companies',
    description:
      'Home-service demand does not obey office hours. Job Capture adds after-hours intake, urgent vs non-urgent handling, booking, and CRM continuity — without claiming emergency dispatch.',
    h1: 'Home-service demand does not obey office hours.',
    intro:
      'No-cool nights, burst pipes, storm leaks, and fault calls arrive when the shop is closed. Job Capture puts after-hours answering on those calls: intake, urgent vs non-urgent handling, a booking or callback path, and the same CRM as the daytime site.',
    idea: 'After-hours is not a chatbot widget. It is coverage on the same jobs you already sell in daylight.',
    sections: [
      {
        heading: 'After-hours intake',
        body: 'The Ghost answers or texts back after hours, captures the issue, and writes it into your GoHighLevel. You wake up to jobs, not a voicemail dump.',
      },
      {
        heading: 'Urgent vs non-urgent',
        body: 'Intake can separate “need someone tonight” from “quote this week.” Escalation only happens if you define a path we can actually wire. We do not claim live emergency dispatch unless your operation already has it.',
      },
      {
        heading: 'Booking',
        body: 'Where you publish hours and calendar slots, after-hours callers can still book the next open window. Otherwise they get a callback queue.',
      },
      {
        heading: 'CRM continuity',
        body: 'Night leads live next to website and missed-call leads. One owner view. Month 1 of Ghost Agent is included with Job Capture Launch; then month-to-month.',
      },
    ],
    faqs: [
      {
        question: 'Does Service Ghost dispatch emergencies after hours?',
        answer:
          'No. After-hours coverage is intake, qualification, booking or callback, and CRM capture. Dispatch and on-call rotation stay with you.',
      },
      {
        question: 'What does Ghost Agent do after hours?',
        answer:
          `Ghost Agent covers missed and after-hours calls and estimate follow-up into your calendar and CRM. With Job Capture Launch, month 1 is included, then ${MONEY.ghostMonthly}/month month-to-month.`,
      },
    ],
    relatedTrades: CORE_TRADES.map((t) => ({ href: t.href, label: t.name })),
  },
  'estimate-follow-up': {
    slug: 'estimate-follow-up',
    name: 'Estimate follow-up',
    href: ROUTES.estimateFollowUp,
    title: 'Estimate follow-up for home-service companies',
    description:
      'An estimate sitting untouched is already-acquired demand leaking out of the pipeline. Job Capture adds follow-up sequences, status-based messaging, and a booking or callback path — without guaranteed recovery.',
    h1: 'An estimate sitting untouched is demand you already paid for, leaking.',
    intro:
      'The site visit happened. The number went out. Nobody followed up. Job Capture adds estimate follow-up in your GoHighLevel: sequences, status-based messaging, reactivation, and a path to book or request a callback. We do not promise a recovery rate.',
    idea: 'Follow-up is not a new lead. It is working the job you already quoted.',
    sections: [
      {
        heading: 'Follow-up sequence',
        body: 'A written estimate that goes quiet gets a second and third touch in owner language: did you have questions, do you want to book, should we close the file.',
      },
      {
        heading: 'Status-based messaging',
        body: 'Sent, viewed, sitting, or revived — messaging can match the status you actually keep in CRM. We only automate what the install can see.',
      },
      {
        heading: 'Reactivation',
        body: 'Older quotes can be reopened with a simple check-in. This is not a guaranteed win-back machine. It is a stop on silent leakage.',
      },
      {
        heading: 'Booking or callback',
        body: 'Every follow-up should end in a calendar slot or a flag for you. The Ghost does not close the job for you; it keeps the conversation from dying unread.',
      },
    ],
    faqs: [
      {
        question: 'Does Service Ghost guarantee recovered estimates?',
        answer:
          'No. Follow-up works already-quoted jobs back toward a booking or callback. Close rates depend on your price, market, and work — we do not invent them.',
      },
      {
        question: 'How much does Job Capture Launch cost?',
        answer: `Job Capture Launch is ${MONEY.jobCapture}. ${COPY.depositLine} Month 1 Ghost Agent is included, then ${MONEY.ghostMonthly}/month.`,
      },
    ],
    relatedTrades: CORE_TRADES.map((t) => ({ href: t.href, label: t.name })),
  },
}
