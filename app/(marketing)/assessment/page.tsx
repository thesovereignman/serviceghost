import { AssessmentContent } from '@/components/daylight/content/assessment'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { ASSESSMENT_FAQS } from '@/lib/seo/faqs'
import { breadcrumbSchema, faqPageSchema, graphSchema, serviceSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Free Job Leak Scorecard for Contractors | Service Ghost',
  description:
    'Get your Job Leak Score and your top 3 leaks across missed calls, your website, and your Google profile. Free. Back in 24 to 48 hours.',
  path: '/assessment',
  absolute: true,
})

const assessmentJsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Job Leak Scorecard', path: '/assessment' },
  ]),
  serviceSchema({
    name: 'Job Leak Scorecard',
    serviceType: 'Free missed-call and website leak scorecard for contractors',
    description:
      'Free Job Leak Score and top 3 leaks across missed calls, website, and Google profile. Back in 24 to 48 hours.',
    url: '/assessment',
    offers: [
      {
        name: 'Job Leak Scorecard',
        description: 'Free scorecard: Job Leak Score plus the top 3 leaks.',
        price: '0',
        url: '/assessment',
      },
    ],
  }),
  faqPageSchema([...ASSESSMENT_FAQS])
)

export default async function AssessmentPage({
  searchParams,
}: {
  searchParams: Promise<{ website?: string; trade?: string }>
}) {
  const sp = await searchParams
  const website = (sp.website || '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
  return (
    <>
      <JsonLd data={assessmentJsonLd} />
      <AssessmentContent defaultWebsite={website} defaultTrade={sp.trade || ''} />
    </>
  )
}
