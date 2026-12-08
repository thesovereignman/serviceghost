import { AiAnsweringContent } from '@/components/daylight/content/ai-answering-service-for-contractors'
import { JsonLd } from '@/components/seo/JsonLd'
import { AI_ANSWERING_HREF, AI_ANSWERING_LABEL } from '@/lib/marketing/solutions-menu'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, faqPageSchema, graphSchema } from '@/lib/seo/jsonld'

const title = 'AI Answering Service for Contractors: Prices Compared'
const description =
  'AI answering, live answering and Ghost System side by side, with prices. Ghost System is $4,997, then Ghost Care $497/mo, no contract. Free Job Leak Score.'

const pageMeta = pageMetadata({
  title,
  description,
  path: '/ai-answering-service-for-contractors',
  absolute: true,
})

export const metadata = {
  ...pageMeta,
  openGraph: { ...pageMeta.openGraph, title, description },
  twitter: { ...pageMeta.twitter, title, description },
}

const FAQS = [
  {
    question: 'Missed-call text back or an AI receptionist: which do I need?',
    answer:
      'Text back sends an instant text when you miss a call, so the caller does not move on. An AI receptionist picks up and takes the job details. Text back is the floor; answering is better when calls are worth hundreds. The Ghost answers your missed and after-hours calls, writes them up, and sends them to you. Calls you pick up stay with you.',
  },
  {
    question: 'Is an AI receptionist worth it?',
    answer:
      'It is worth it when the jobs it saves cost more than it does. The math: jobs saved per month × average job value, compared with the monthly price. If it saves one $400 job a month, a $497/mo plan is close to even; two jobs and it pays.',
  },
  {
    question: 'Can AI really book jobs, or does it just take messages?',
    answer:
      'Some receptionists book into a calendar. The Ghost does not book jobs. It answers missed and after-hours calls, writes them up, and hands off by message to the assigned lead manager.',
  },
]

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: AI_ANSWERING_LABEL, path: AI_ANSWERING_HREF },
  ]),
  faqPageSchema(FAQS)
)

export default function AiAnsweringPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <AiAnsweringContent />
    </>
  )
}
