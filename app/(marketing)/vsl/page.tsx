import type { Metadata } from 'next'
import { VslContent } from '@/components/daylight/content/vsl'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata: Metadata = pageMetadata({
  title: 'A film · Ghost System',
  description:
    'The money call comes when your hands are full. Watch the Ghost System film, then run a free Job Leak Scorecard or book 15 minutes.',
  path: '/vsl',
  // The film is not recorded yet (the page shows a placeholder player), so keep it out of search.
  noIndex: true,
  noIndexFollow: true,
})

export default function VslPage() {
  return <VslContent />
}
