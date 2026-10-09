import { AboutContent } from '@/components/daylight/content/about'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, graphSchema, personSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'About Service Ghost and Jason Rashidnia',
  description:
    'Who runs Service Ghost, why it exists, and how we work with contractors who service homes and buildings across the US.',
  path: '/about',
  absolute: true,
})

const aboutJsonLd = graphSchema(
  personSchema(),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ])
)

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <AboutContent />
    </>
  )
}
