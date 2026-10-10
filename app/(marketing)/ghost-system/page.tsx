import { GhostSystemContent } from '@/components/daylight/content/ghost-system'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { GHOST_SYSTEM_FAQS } from '@/lib/seo/faqs'
import { breadcrumbSchema, faqPageSchema, FLAGSHIP_OFFERS, graphSchema, serviceSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Ghost System: Website + Phone Agent, Live in 72 Hours',
  description:
    '$4,997 one-time. A website you own, a phone agent that answers missed and after-hours calls and hands off by message to your lead manager, and Google Business Profile cleanup. Live in 72 business hours.',
  path: '/ghost-system',
  absolute: true,
})

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Ghost System', path: '/ghost-system' },
  ]),
  serviceSchema({
    name: 'Ghost System',
    serviceType: 'Contractor website, missed-call answering, and Google Business Profile cleanup',
    description:
      '$4,997 one-time. A website you own, a phone agent on missed and after-hours calls, and Google Business Profile cleanup. Live in 72 business hours. Month 1 of Ghost Care included.',
    url: '/ghost-system',
    offers: FLAGSHIP_OFFERS.filter((o) => o.url === '/ghost-system'),
  }),
  faqPageSchema([...GHOST_SYSTEM_FAQS])
)

export default function GhostSystemPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <GhostSystemContent />
    </>
  )
}
