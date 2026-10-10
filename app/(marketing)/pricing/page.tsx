import { PricingContent } from '@/components/daylight/content/pricing'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { PRICING_FAQS } from '@/lib/seo/faqs'
import { breadcrumbSchema, faqPageSchema, FLAGSHIP_OFFERS, graphSchema, serviceSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Pricing: Ghost System $4,997, Ghost Care $497/mo',
  description:
    'Ghost System is $4,997 one time, live in 72 business hours or we work free. Ghost Care is $497/mo or $4,970/yr. Priority add-on $97/mo. The leak scorecard is free.',
  path: '/pricing',
  absolute: true,
})

const pricingJsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Pricing', path: '/pricing' },
  ]),
  serviceSchema({
    name: 'Service Ghost pricing',
    serviceType: 'Contractor job-capture install and monthly care',
    description:
      'Ghost System $4,997 one time. Ghost Care $497/mo or $4,970/yr. Free Job Leak Scorecard.',
    url: '/pricing',
    offers: FLAGSHIP_OFFERS,
  }),
  faqPageSchema([...PRICING_FAQS])
)

export default function PricingPage() {
  return (
    <>
      <JsonLd data={pricingJsonLd} />
      <PricingContent />
    </>
  )
}
