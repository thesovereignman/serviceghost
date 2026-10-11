import { HomeContent } from '@/components/daylight/content/index'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { faqPageSchema, FLAGSHIP_OFFERS, graphSchema, serviceSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Missed Calls Answered, Written Up | Service Ghost',
  description:
    'A website you own, a phone agent on your lines, and a Google profile that works. Live in 72 business hours or we work free. Built for contractors.',
  path: '/',
  absolute: true,
})

const HOME_FAQS = [
  {
    question: 'Do callers hang up on bots?',
    answer:
      'Some do, when the bot is slow or obviously reading a script. The Ghost answers fast, asks what the job is, writes it up, and sends it to you. If a caller wants a person, the Ghost takes the details and your lead manager gets a message to call back.',
  },
  {
    question: 'Does the Ghost answer every call?',
    answer:
      'No. It answers the calls you miss and the calls that come in after hours. Calls you pick up stay with you.',
  },
  {
    question: 'Does the Ghost book jobs?',
    answer:
      'No. The Ghost answers missed and after-hours calls, writes them up, and hands off by message to your lead manager. It does not book jobs or appointments.',
  },
  {
    question: 'Do I keep my business phone number?',
    answer:
      'Yes. You keep your number, your domains, your Google Business Profile and your social accounts.',
  },
  {
    question: 'Can I cancel Ghost Care?',
    answer:
      'Yes. No contracts. Ghost Care is month to month, and you can cancel any month. Your first month comes with Ghost System. Or pay $4,970 for the year.',
  },
  {
    question: 'How fast can a contractor website go live?',
    answer:
      'Ghost System goes live within 72 business hours of intake and access: the website, the phone agent and the Google profile. If it is not live by then, we keep working free until it is.',
  },
  {
    question: 'Do you sell ads or manage ad spend?',
    answer:
      'No. We never sell ads or touch ad budgets. The work you already earned gets answered instead.',
  },
]

const homeJsonLd = graphSchema(
  serviceSchema({
    name: 'Ghost System',
    serviceType: 'Contractor website, missed-call answering, and Google Business Profile cleanup',
    description:
      'A website you own, a phone agent that answers missed and after-hours calls and hands off by message to your lead manager, and Google Business Profile cleanup. Live in 72 business hours.',
    url: '/',
    offers: FLAGSHIP_OFFERS,
    areaServed: ['United States'],
  }),
  faqPageSchema(HOME_FAQS)
)

export default function HomePage() {
  return (
    <>
      <JsonLd data={homeJsonLd} />
      <HomeContent />
    </>
  )
}
