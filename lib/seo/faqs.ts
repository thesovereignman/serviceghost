import { COPY, MONEY, OFFER } from '@/lib/commerce/offer'

/** Shared FAQ copy for on-page AEO + FAQPage JSON-LD. */

export const PRICING_FAQS = [
  {
    question: 'What is Job Capture Launch?',
    answer: `Job Capture Launch is a ${MONEY.jobCapture} install: a live lead-capture site in your GoHighLevel plus Ghost phone coverage and month 1. ${COPY.depositLine} Site target: ${OFFER.jobCapture.launchWindowBusinessHours} business hours after intake and access, or we work free until it is.`,
  },
  {
    question: 'What does the free Business Leak Scorecard include?',
    answer:
      'A private website snapshot with up to three supported observations and a website score out of 100 when all ten checks are available. Unknowns stay explicit. You can book a free Growth Assessment for a reviewed 30-day action plan, with no purchase required.',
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
  { question: 'What does the free scorecard include?', answer: 'A private website snapshot with up to three supported observations, strengths, and the evidence behind them. When all ten checks are available, it includes a public website score out of 100. Higher is stronger.' },
  { question: 'Does the score tell me how my whole business is performing?', answer: 'No. Public pages cannot tell us your revenue, lead quality, response times, or how your team works. The free Growth Assessment adds your answers before we recommend priorities.' },
  { question: 'What if you cannot check part of my website?', answer: 'We show what we could establish and mark the rest as unknown. We withhold the total score when a check is missing. A blocked or inaccessible page is not proof that your business has a problem.' },
  { question: 'What happens on the Growth Assessment?', answer: 'In a free 30-minute conversation, we review your goals, acquisition, sales follow-up, capacity, and repeat business. You receive a reviewed 30-day action plan with up to three priorities. There is no purchase required.' },
  { question: 'Will you sell me a service?', answer: 'If we find an implementation project that fits, we can propose a separate paid Growth Installation with a defined scope, price, and acceptance criteria. You can also take the plan and act on it yourself.' },
  { question: 'Will I receive follow-up emails?', answer: 'We email your requested scorecard and assessment logistics. Two optional booking reminders require a separate email confirmation. You can stop them at any time.' },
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
