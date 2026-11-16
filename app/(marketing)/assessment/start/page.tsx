import { AssessmentForm } from '@/components/marketing/assessment-form'
import { pageMetadata } from '@/lib/seo/metadata'
import { type AssessmentSurface } from '@/lib/analytics/events'

export const metadata = pageMetadata({
  title: 'Start your Job Leak Scorecard | Service Ghost',
  description:
    'Send your website, name, email, mobile, business name and trade. Get your Job Leak Score by email within 48 hours.',
  path: '/assessment/start',
  absolute: true,
  noIndex: true,
})

const SURFACES = new Set<AssessmentSurface>(['page', 'landing', 'hero', 'assessment', 'start'])

export default async function AssessmentStartPage({
  searchParams,
}: {
  searchParams: Promise<{ website?: string; surface?: string; trade?: string }>
}) {
  const sp = await searchParams
  const website = (sp.website || '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
  const surface = SURFACES.has(sp.surface as AssessmentSurface)
    ? (sp.surface as AssessmentSurface)
    : 'start'

  return (
    <section className="phero">
      <div className="wrap">
        <div className="split" style={{ alignItems: 'start' }}>
          <div>
            <div className="crumbs">
              <a href="/">Home</a> / <a href="/assessment">Free scorecard</a> / Start
            </div>
            <div className="eyebrow" style={{ marginTop: 18 }}>
              Free Job Leak Scorecard
            </div>
            <h1>Tell us where to send it.</h1>
            <p className="lede">
              Website, name, email, mobile, business name and trade. The scorecard is emailed within 48 hours.
              After you send this, pick a 15-minute slot with Jason.
            </p>
          </div>
          <div style={{ maxWidth: 460 }}>
            <AssessmentForm
              surface={surface}
              defaultWebsite={website}
              defaultTrade={sp.trade || ''}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
