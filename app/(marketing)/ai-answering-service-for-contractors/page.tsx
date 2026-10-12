import { AiAnsweringContent } from '@/components/daylight/content/ai-answering-service-for-contractors'
import { JsonLd } from '@/components/seo/JsonLd'
import { AI_ANSWERING_HREF, AI_ANSWERING_LABEL } from '@/lib/marketing/solutions-menu'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, faqPageSchema, graphSchema, itemListSchema, personSchema } from '@/lib/seo/jsonld'
import { SITE_URL } from '@/lib/seo/site'

export const metadata = pageMetadata({
  title: 'AI Answering Service for Contractors: Honest Comparison',
  description:
    'Missed-call text back vs an AI receptionist vs Ghost System. What each one does, what it costs, and which leaks it actually closes for contractors.',
  path: '/ai-answering-service-for-contractors',
  absolute: true,
})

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
  {
    '@type': 'Article',
    headline: 'AI Answering Service for Contractors: Honest Comparison',
    author: personSchema(),
    dateModified: '2026-10-11',
    publisher: { '@id': `${SITE_URL}/#organization` },
  },
  itemListSchema({
    name: 'AI answering options compared for contractors',
    items: [
      { name: 'Missed-call text back', url: '/ai-answering-service-for-contractors' },
      { name: 'AI receptionist (phone only)', url: '/ai-answering-service-for-contractors' },
      { name: 'Live answering service', url: '/ai-answering-service-for-contractors' },
      { name: 'Ghost System + Ghost Care', url: '/ghost-system' },
    ],
  }),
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
