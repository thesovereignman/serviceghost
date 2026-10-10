import { HowItWorksContent } from '@/components/daylight/content/how-it-works'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { HOW_IT_WORKS_FAQS } from '@/lib/seo/faqs'
import { breadcrumbSchema, faqPageSchema, graphSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({
  title: 'How Service Ghost Works: Score, Call, Live in 72 Hours',
  description:
    "Get your free Job Leak Score, talk to Jason for 15 minutes, go live in 72 business hours, then keep it running. Here's what happens to every call you miss.",
  path: '/how-it-works',
  absolute: true,
})

const jsonLd = graphSchema(
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'How it works', path: '/how-it-works' },
  ]),
  faqPageSchema([...HOW_IT_WORKS_FAQS])
)

export default function HowItWorksPage() {
  return (
    <>
      <JsonLd data={jsonLd} />
      <HowItWorksContent />
    </>
  )
}
