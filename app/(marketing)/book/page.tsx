import Link from 'next/link'
import { LaunchCallEmbed } from '@/components/marketing/launch-call-embed'
import { NavLanding } from '@/components/marketing/nav'
import { COPY, MONEY } from '@/lib/commerce/offer'
import { AssessmentNav } from '@/components/marketing/assessment-content'
import { FooterSite } from '@/components/marketing/footer'
import { getAssessmentCalendarUrl } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'

const assessmentMetadata = pageMetadata({ title: 'Free Growth Assessment', description: 'Book a free 30-minute Growth Assessment for your local service business. Review your scorecard and choose up to three priorities for the next 30 days.', path: '/book' })
export const dynamic = 'force-dynamic'

type BookPageProps = { searchParams: Promise<{ intent?: string }> }

export async function generateMetadata({ searchParams }: BookPageProps) {
  return (await searchParams).intent === 'job-capture' ? pageMetadata({ title: 'Book a Job Capture Launch Call', description: `A 15–20 minute call about Job Capture Launch (${MONEY.jobCapture}).`, path: '/book?intent=job-capture' }) : assessmentMetadata
}

export default async function BookPage({ searchParams }: BookPageProps) {
  if ((await searchParams).intent === 'job-capture') return <div className="sg-rail"><NavLanding /><main className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80 }}><div className="sg-eyebrow">Job Capture Launch</div><h1 style={{ fontSize: 48, margin: '24px 0' }}>Book a Launch Call.</h1><p style={{ fontSize: 17, lineHeight: 1.7 }}>15–20 minutes to discuss Job Capture Launch. {COPY.nearCta}.</p><p style={{ lineHeight: 1.7, marginBottom: 28 }}>{COPY.depositLine}</p><LaunchCallEmbed /><p style={{ marginTop: 28 }}><Link href="/assessment">Start with the free Business Leak Scorecard →</Link></p></main><FooterSite /></div>
  const calendarUrl = getAssessmentCalendarUrl()
  return <div className="sg-rail"><AssessmentNav />
    <main id="content" className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80 }}>
      <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 18 }}>Free · 30 minutes · No purchase required</div>
      <h1 style={{ fontSize: 'clamp(38px, 5vw, 58px)', lineHeight: 1.04, maxWidth: '19ch', margin: '0 0 24px' }}>Put your scorecard in context.</h1>
      <p style={{ fontSize: 18, lineHeight: 1.65, maxWidth: '58ch', color: 'var(--sg-muted)', marginBottom: 24 }}>We will work through your goals, how enquiries become customers, and what your business can deliver. You will receive a reviewed 30-day action plan with up to three priorities.</p>
      <p style={{ fontSize: 15, lineHeight: 1.7, maxWidth: '63ch', marginBottom: 32 }}>After booking, return to your private scorecard to complete the five-minute questionnaire. If an answer is unknown, leave it blank and we will discuss it together.</p>
      {calendarUrl ? <>
        <div className="sg-panel" style={{ minHeight: 660 }}><iframe src={calendarUrl} title="Book your free 30-minute Growth Assessment" style={{ width: '100%', height: 660, border: 0 }} loading="lazy" referrerPolicy="no-referrer" /></div>
        <p style={{ fontSize: 14, marginTop: 20 }}>Calendar not loading? <a href={calendarUrl} target="_blank" rel="noopener noreferrer">Open the booking calendar →</a></p>
      </> : <section className="sg-panel" style={{ padding: 28, maxWidth: 740 }} aria-labelledby="calendar-status">
        <h2 id="calendar-status" style={{ fontSize: 28, margin: '0 0 12px' }}>Assessment booking is not open yet.</h2>
        <p style={{ lineHeight: 1.7, color: 'var(--sg-muted)', margin: '0 0 20px' }}>The 30-minute assessment calendar is being prepared. You can start with your scorecard and keep your private link for the next step.</p>
        <Link href="/assessment" className="sg-btn sg-btn-primary" style={{ padding: '14px 20px', minHeight: 44 }}>Get my free scorecard</Link>
      </section>}
      <p style={{ marginTop: 28, fontSize: 14 }}><Link href="/assessment">How the scorecard works</Link> · <Link href="/pricing">Existing services and pricing</Link></p>
    </main><FooterSite tagline="Practical growth for local service businesses" />
  </div>
}
