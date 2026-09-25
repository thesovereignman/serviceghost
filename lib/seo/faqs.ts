/** Shared FAQ copy for on-page AEO + FAQPage JSON-LD. */

import { OFFER } from '@/lib/commerce/offer'

const SCORECARD = OFFER.scorecard.publicName
const ASSESSMENT = OFFER.scorecard.explanatoryName

export const PRICING_FAQS = [
  {
    question: 'What is Job Capture Launch?',
    answer:
      'Job Capture Launch is a $4,997 one-time install: a live lead-capture website you own plus Ghost phone coverage and month 1. Site goes live in 72 business hours of intake and access, or we work free until it is.',
  },
  {
    question: `What does the free ${SCORECARD} include?`,
    answer:
      'A human-reviewed scan of your website with named findings and a ranked fix list, back within a day. No call required and no pitch attached. It is yours to keep whether or not you buy.',
  },
  {
    question: 'Do I own my account and data?',
    answer:
      'Yes. Your account and data belong to you. We install capture and phone paths into your accounts — we do not resell your data.',
  },
  {
    question: 'Can I cancel Ghost Agent?',
    answer:
      'Yes. Ghost Agent is $997 setup then $497 per month, cancel any month. Job Capture Launch and Website Launch are one-off installs.',
  },
] as const

export const ASSESSMENT_FAQS = [
  {
    question: `What is a ${SCORECARD}?`,
    answer:
      'A free, human-reviewed teardown of your site that names mobile capture gaps, missed-call paths, form friction, and estimate follow-up holes — with the three highest-leverage fixes. Back within a day.',
  },
  {
    question: 'Is this an SEO audit?',
    answer:
      `No. Your ${SCORECARD} reviews how your website helps customers contact you and request work. You get named gaps and prioritized fixes, rather than a report focused on search rankings.`,
  },
  {
    question: 'What happens after I submit my site?',
    answer:
      'The scan runs, Jason reads the results and cuts anything that is not true, and the signed report lands in your inbox within a day. You can book a Launch Call only if you want the fix.',
  },
] as const

/**
 * FAQs for the durable scorecard funnel (1ae2369): the automatic scorecard,
 * then the free 30-minute Growth Assessment. Shown only once intake is ready;
 * ASSESSMENT_FAQS above describe the live reviewed-by-hand flow.
 */
export const GROWTH_ASSESSMENT_FAQS = [
  { question: `What does the free ${SCORECARD} include?`, answer: 'A private website snapshot with up to three supported observations, strengths, and the evidence behind them. It shows the points your website earned on the checks we could assess, and how many of the ten that was. When all ten checks are assessed, it includes a website score out of 100. Higher is stronger.' },
  { question: 'Does the score tell me how my whole business is performing?', answer: `No. Public pages cannot tell us your revenue, lead quality, response times, or how your team works. The free ${ASSESSMENT} adds your answers before we recommend priorities.` },
  { question: 'What if you cannot check part of my website?', answer: 'We show what we could establish and mark the rest as unknown. Points count only the checks we could assess, and there is no total out of 100 until all ten are assessed. A blocked or inaccessible page is not proof that your business has a problem.' },
  { question: `What happens on the ${ASSESSMENT}?`, answer: 'In a free 30-minute conversation, we review your goals, acquisition, sales follow-up, capacity, and repeat business. You receive a reviewed 30-day action plan with up to three priorities. There is no purchase required.' },
  { question: 'Will you sell me a service?', answer: 'If we find implementation work that fits, we can propose it separately, with a defined scope and price. You can also take the plan and act on it yourself.' },
  { question: 'Will I receive follow-up emails?', answer: 'We email your requested scorecard and the logistics for your assessment.' },
] as const

export const HOW_IT_WORKS_FAQS = [
  {
    question: 'How does Service Ghost work?',
    answer:
      'Four steps: score the leak with a free Scorecard, pick the path on a Launch Call, go live in 72 business hours with a capture website you own, then cover phones and optimize with Ghost Agent.',
  },
  {
    question: 'How fast is the site live?',
    answer:
      'Within 72 business hours of intake and access. If it is not live under those terms, we work free until it is.',
  },
  {
    question: 'Who is this for?',
    answer:
      'Roofing, HVAC, plumbing, and electrical owners across the US who lose jobs to missed calls and weak mobile capture — not SEO SaaS and not a growth agency retainer.',
  },
] as const

export const JOB_CAPTURE_FAQS = [
  {
    question: 'What is Job Capture for contractors?',
    answer:
      'Job Capture is Service Ghost’s flagship install for money trades: a mobile-first lead-capture website you own plus a Ghost on missed and after-hours calls so jobs book while you stay on the tools. Price: $4,997.',
  },
  {
    question: 'What is included in Job Capture Launch?',
    answer:
      'Live lead-capture site in ≤72 business hours, forms to CRM and calendar-ready booking, missed-call and after-hours path, estimate follow-up that books, and month 1 of Ghost Agent.',
  },
  {
    question: 'Is this a chatbot widget?',
    answer:
      'No. Missed-call text-back, after-hours coverage, and estimate follow-up are wired to the same CRM as the site. Voice stack is chosen for the niche — not a one-size chatbot toy.',
  },
] as const
