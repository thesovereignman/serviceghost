import { ContactContent } from '@/components/daylight/content/contact'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Reach Service Ghost: a free 15-minute call, or a Job Leak Scorecard for money trades.',
  path: '/contact',
})

export default function ContactPage() {
  return <ContactContent />
}
