import { MarketsHubContent } from '@/components/daylight/content/markets'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'Markets we serve across the US',
  description:
    'Service Ghost serves home-service contractors across the US. Local guides are a starting point, not a limit on coverage. Start with a free Job Leak Scorecard.',
  path: '/markets',
})

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Markets', path: '/markets' },
  ])
)

export default function MarketsHubPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <MarketsHubContent />
    </>
  )
}
