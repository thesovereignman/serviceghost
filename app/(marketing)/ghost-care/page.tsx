import { GhostCareContent } from '@/components/daylight/content/ghost-care'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { GHOST_CARE_FAQS } from '@/lib/seo/faqs'
import {
  breadcrumbSchema,
  faqPageSchema,
  GHOST_CARE_OFFERS,
  graphSchema,
  serviceSchema,
} from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Ghost Care: $497/mo, $4,970/yr, Priority $97',
  description:
    '$497/month, no contract, cancel any month. $4,970/yr upfront. Optional Priority add-on $97/mo for 1-hour response during business hours. Phones and Google profile kept live.',
  path: '/ghost-care',
  absolute: true,
})

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Ghost Care', path: '/ghost-care' },
  ]),
  serviceSchema({
    name: 'Ghost Care',
    serviceType: 'Ongoing answering and Google Business Profile care for contractors',
    description:
      '$497/month, no contract, cancel any month. Optional $4,970/year upfront. Optional Priority add-on $97/mo for 1-hour response during business hours. The voice agent answers missed and after-hours calls and hands off by message to the assigned lead manager. Google Business Profile is managed, leaks are monitored, and you get a monthly leak report. No setup fee. Can be bought on its own.',
    url: '/ghost-care',
    offers: GHOST_CARE_OFFERS,
  }),
  faqPageSchema([...GHOST_CARE_FAQS])
)

export default function GhostCarePage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <GhostCareContent />
    </>
  )
}
