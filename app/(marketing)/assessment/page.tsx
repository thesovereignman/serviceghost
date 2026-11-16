import { ASSESSMENT_PAGE_FAQS, AssessmentContent } from '@/components/daylight/content/assessment'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, faqPageSchema, graphSchema, serviceSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Free Job Leak Scorecard for Contractors | Service Ghost',
  description:
    'Send your website for a free Job Leak Score and up to three priority findings from public signals. No call required; get your score by email within 48 hours.',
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
    serviceType: 'Free website and local visibility scorecard for contractors',
    description:
      'Free Job Leak Score and up to three prioritized findings from public website and visibility signals. Emailed within 48 hours.',
    url: '/assessment',
    offers: [
      {
        name: 'Job Leak Scorecard',
        description: 'Free scorecard: Job Leak Score plus up to three priority findings.',
        price: '0',
        url: '/assessment',
      },
    ],
  }),
  faqPageSchema([...ASSESSMENT_PAGE_FAQS])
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
