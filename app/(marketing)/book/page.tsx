import Link from 'next/link'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'
import { LaunchCallEmbed } from '@/components/marketing/launch-call-embed'
import { OFFER, ROUTES } from '@/lib/commerce/offer'
import { bookingIntent } from '@/lib/marketing/booking'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'

/**
 * /book (founder decision D3):
 * - default and ?intent=job-capture: the 15-minute Launch Call on main's GHL
 *   calendar (LAUNCH_CALL_URL). Every existing /book link keeps this journey.
 * - ?intent=assessment: the free 30-minute Growth Assessment on its own
 *   dedicated calendar (D4), shown only once that calendar is verified.
 */
type BookPageProps = { searchParams: Promise<{ intent?: string | string[] }> }

async function isAssessmentIntent(searchParams: BookPageProps['searchParams']) {
  return bookingIntent((await searchParams).intent) === 'assessment'
}

export async function generateMetadata({ searchParams }: BookPageProps) {
  return (await isAssessmentIntent(searchParams))
    ? pageMetadata({
        title: `Book a free ${OFFER.scorecard.explanatoryName}`,
        description: `Book a free 30-minute ${OFFER.scorecard.explanatoryName}. Review your scorecard and choose up to three priorities for the next 30 days.`,
        path: ROUTES.growthAssessment,
      })
    : pageMetadata({
        title: 'Book a Launch Call',
        description: '15-minute Launch Call for Job Capture.',
        path: '/book',
      })
}

export default async function BookPage({ searchParams }: BookPageProps) {
  return (
    <div className="sg-rail">
      <NavLanding />
      {(await isAssessmentIntent(searchParams)) ? <GrowthAssessmentBooking /> : <LaunchCallBooking />}
      <FooterLanding />
    </div>
  )
}

function LaunchCallBooking() {
  return (
    <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}>
      <div style={{ maxWidth: 720 }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
          Primary CTA
        </div>
        <h1
          style={{
            fontSize: 'clamp(36px, 5vw, 52px)',
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            margin: '0 0 16px',
          }}
        >
          Book a Launch Call
        </h1>
        <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
          15 minutes with Jason. See whether Job Capture Launch, Website Launch, or Ghost Agent fits the gaps in your current follow-up.
        </p>

        <LaunchCallEmbed />
        <p style={{ marginTop: 8, fontSize: 13, color: 'var(--sg-muted)' }}>
          <Link href={ROUTES.scorecard} style={{ color: 'var(--sg-madder)' }}>
            Get Scorecard
          </Link>
        </p>
      </div>
    </section>
  )
}

function GrowthAssessmentBooking() {
  const calendarUrl = getAssessmentCalendarUrl()
  const assessment = OFFER.scorecard.explanatoryName
  return (
    <section className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80, borderBottom: '1.5px solid var(--sg-ink)' }}>
      <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 18 }}>
        Free · 30 minutes · No purchase required
      </div>
      <h1 style={{ fontSize: 'clamp(38px, 5vw, 58px)', lineHeight: 1.04, maxWidth: '19ch', margin: '0 0 24px' }}>
        Put your scorecard in context.
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.65, maxWidth: '58ch', color: 'var(--sg-muted)', marginBottom: 24 }}>
        We will work through your goals, how enquiries become customers, and what your business can deliver. You will
        receive a reviewed 30-day action plan with up to three priorities.
      </p>
      <p style={{ fontSize: 15, lineHeight: 1.7, maxWidth: '63ch', marginBottom: 32 }}>
        After booking, return to your private scorecard to complete the five-minute questionnaire. If an answer is
        unknown, leave it blank and we will discuss it together.
      </p>
      {calendarUrl ? (
        <>
          <div className="sg-panel" style={{ minHeight: 660 }}>
            <iframe
              src={calendarUrl}
              title={`Book your free 30-minute ${assessment}`}
              style={{ width: '100%', height: 660, border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </div>
          <p style={{ fontSize: 14, marginTop: 20 }}>
            Calendar not loading?{' '}
            <a href={calendarUrl} target="_blank" rel="noopener noreferrer">
              Open the booking calendar →
            </a>
          </p>
        </>
      ) : (
        <section className="sg-panel" style={{ padding: 28, maxWidth: 740 }} aria-labelledby="calendar-status">
          <h2 id="calendar-status" style={{ fontSize: 28, margin: '0 0 12px' }}>
            {assessment} booking is not open yet.
          </h2>
          <p style={{ lineHeight: 1.7, color: 'var(--sg-muted)', margin: '0 0 20px' }}>
            The 30-minute assessment calendar is being prepared. You can start with your scorecard and keep your private
            link for the next step.
          </p>
          <Link href={ROUTES.scorecard} className="sg-btn sg-btn-primary" style={{ padding: '14px 20px', minHeight: 44 }}>
            Get my free scorecard
          </Link>
        </section>
      )}
      <p style={{ marginTop: 28, fontSize: 14 }}>
        <Link href={ROUTES.scorecard}>How the scorecard works</Link> · <Link href={ROUTES.book}>Book a Launch Call instead</Link>
      </p>
    </section>
  )
}
