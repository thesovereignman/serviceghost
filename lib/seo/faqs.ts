import { COPY, MONEY, OFFER } from '@/lib/commerce/offer'

/** Shared FAQ copy for on-page AEO + FAQPage JSON-LD. */

export const PRICING_FAQS = [
  {
    question: 'What is Job Capture Launch?',
    answer: `Job Capture Launch is a ${MONEY.jobCapture} install: a live lead-capture site in your GoHighLevel plus Ghost phone coverage and month 1. ${COPY.depositLine} Site target: ${OFFER.jobCapture.launchWindowBusinessHours} business hours after intake and access, or we work free until it is.`,
  },
  {
    question: 'What does the free Job Leak Scorecard include?',
    answer:
      'A scan of your website with named findings and a ranked fix list, back within a day. No call required. It is yours to keep whether or not you buy. On cold outreach we call it a Scorecard — not an SEO audit.',
  },
  {
    question: 'Do I own the GoHighLevel account?',
    answer: COPY.ownership,
  },
  {
    question: 'Is the $997 Ghost Agent setup added to Job Capture Launch?',
    answer: `No. Job Capture Launch is ${MONEY.jobCapture} total and includes month 1 of Ghost Agent, then ${MONEY.ghostMonthly}/month. The ${MONEY.ghostSetup} setup applies only to standalone Ghost Agent when you are not buying Job Capture.`,
  },
  {
    question: 'Can I cancel Ghost Agent?',
    answer: `Yes. After the included first month on Job Capture Launch, Ghost Agent is ${MONEY.ghostMonthly} per month, month-to-month. Standalone Ghost Agent is ${COPY.standaloneGhost}.`,
  },
] as const

export const ASSESSMENT_FAQS = [
  {
    question: 'What is a Job Leak Scorecard?',
    answer:
      'A free teardown of your site that names mobile capture gaps, missed-call paths, form friction, and estimate follow-up holes — with the highest-leverage fixes. Back within a day. Assessment is the explanatory name; Scorecard is the cold name. Never an SEO audit.',
  },
  {
    question: 'Is this an SEO audit?',
    answer:
      'No. It is about jobs dying on the phone and on a site that does not convert, not rankings.',
  },
  {
    question: 'What happens after I submit my site?',
    answer:
      'The scan runs, a person reads the results and cuts anything that is not true, and the report lands in your inbox within a day. Book a Launch Call only if you want the fix installed.',
  },
] as const

export const HOW_IT_WORKS_FAQS = [
  {
    question: 'How does Service Ghost work?',
    answer: COPY.whatIsServiceGhost,
  },
  {
    question: 'How fast is the site live?',
    answer: COPY.launchWindowLong,
  },
  {
    question: 'Who is this for?',
    answer: `${COPY.geography} Primary trades: roofing, HVAC, plumbing, and electrical. Owner-operated shops, roughly 1–25 trucks or crews.`,
  },
  {
    question: 'How is Service Ghost different from an AI receptionist?',
    answer: COPY.vsReceptionist,
  },
] as const

export const JOB_CAPTURE_FAQS = [
  {
    question: 'What is Job Capture for contractors?',
    answer: `Job Capture is Service Ghost’s flagship install: a mobile-first lead-capture site in your GoHighLevel plus a Ghost on missed and after-hours calls so jobs book while you stay on the tools. Price: ${MONEY.jobCapture}.`,
  },
  {
    question: 'What is included in Job Capture Launch?',
    answer: `Live GHL capture site in ≤${OFFER.jobCapture.launchWindowBusinessHours} business hours, forms to CRM and calendar-ready booking, missed-call and after-hours path, estimate follow-up, and month 1 of Ghost Agent. ${COPY.depositLine}`,
  },
  {
    question: 'Is month 1 of Ghost Agent included?',
    answer: `Yes. ${COPY.month1}. ${COPY.thenMonthly}.`,
  },
  {
    question: 'Is this a chatbot widget?',
    answer:
      'No. Missed-call text-back, after-hours coverage, and estimate follow-up are wired to the same CRM as the site. Voice stack is chosen for the niche — not a one-size chatbot toy.',
  },
] as const
