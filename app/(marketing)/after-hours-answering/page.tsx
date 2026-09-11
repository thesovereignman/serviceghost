import { pageMetadata } from '@/lib/seo/metadata'
import { PROBLEMS } from '@/lib/marketing/problems'
import { ProblemPageView } from '@/components/marketing/problem-page'

const problem = PROBLEMS['after-hours-answering']

export const metadata = pageMetadata({
  title: problem.title,
  description: problem.description,
  path: problem.href,
})

export default function AfterHoursAnsweringPage() {
  return <ProblemPageView problem={problem} />
}
