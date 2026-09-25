import Link from 'next/link'
import { platformIdentity } from '@/lib/platform/access'
import { listOperatorAssessments, listOperatorAssessmentEventReviews } from '@/lib/assessment/repository'
import { redirect } from 'next/navigation'
import { OFFER } from '@/lib/commerce/offer'
import { PlatformError } from '@/lib/platform/errors'

export const dynamic = 'force-dynamic'

export default async function AssessmentsPage() {
  try { await platformIdentity() } catch (error) { if (error instanceof PlatformError) redirect('/portal/sign-in'); throw error }
  let cases: Awaited<ReturnType<typeof listOperatorAssessments>>
  try { cases = await listOperatorAssessments() } catch { return <><h1>Assessment workspace unavailable.</h1><p>This workspace requires an assigned Service Ghost operator account and a verified session.</p><p><Link href="/portal/security">Verify your authenticator →</Link></p><Link href="/portal">Return to workspaces</Link></> }
  const eventReviews = await listOperatorAssessmentEventReviews()
  const review = cases.filter((row) => row.status === 'review' || row.status === 'failed')
  const ready = cases.filter((row) => row.status === 'ready')
  const booked = cases.filter((row) => row.bookedAt !== null)
  const cash = cases.reduce((sum, row) => sum + row.cashCollectedCents, 0)
  const minutes = cases.reduce((sum, row) => sum + row.operatorMinutes, 0)
  return <><Link href="/portal">← Workspaces</Link><div className="sg-eyebrow" style={{ marginTop: 24 }}>{OFFER.scorecard.publicName.toUpperCase()}</div><h1>From first look to useful work.</h1><p>Review exceptions, prepare {OFFER.scorecard.explanatoryName}s, and release owner-ready plans. Sales qualification stays separate from the website score.</p>
    <div className="sg-room-grid sg-room-section">{[[cases.length, 'Requests in this view'], [review.length, 'Need review'], [ready.length, 'Scorecards ready'], [booked.length, 'Bookings recorded'], [minutes, 'Operator minutes recorded'], [`$${(cash / 100).toFixed(2)}`, 'Cash collected']].map(([value, label]) => <div className="sg-room-card" key={label}><div style={{ fontSize: 36 }}>{value}</div><small>{label}</small></div>)}</div>
    <p className="sg-room-muted">Showing the 200 most recent requests. Counts are records in this view, not conversion rates. Missing time or costs make economics incomplete.</p>
    {eventReviews.length > 0 && <section className="sg-room-section"><h2>Unmatched events need attention</h2><p>These events were received but could not be linked safely. Confirm the owner and business, then link the sales contact in the correct assessment. Never match an ambiguous contact by guesswork.</p><div className="sg-room-grid">{eventReviews.map((event) => <article className="sg-room-card" key={event.id}><h3>{event.type.replaceAll('_', ' ')}</h3><p><small>{event.receivedAt.toLocaleString('en-US', { timeZone: 'UTC' })} UTC</small></p>{['contactId', 'locationId', 'appointmentId', 'reason'].map((key) => typeof event.details[key] === 'string' ? <p key={key} style={{ overflowWrap: 'anywhere' }}><small>{key}: {event.details[key] as string}</small></p> : null)}</article>)}</div></section>}
    {cases.length === 0 ? <section className="sg-room-section"><h2>No assessment requests yet.</h2><p>New {OFFER.scorecard.publicName} requests will appear here after the funnel is enabled.</p></section> : <section className="sg-room-section"><h2>Assessment queue</h2><div className="sg-room-grid">{cases.map((row) => <article className="sg-room-card" key={row.id}><div className="sg-room-status">{row.status} · {row.stage.replaceAll('_', ' ')}</div><h3 style={{ overflowWrap: 'anywhere' }}>{row.businessName || row.websiteUrl}</h3><p>{row.name}</p><p><small>Requested {row.createdAt.toLocaleDateString('en-US', { timeZone: 'UTC' })} · {row.operatorMinutes} minutes recorded</small></p>{row.suppressedAt && <p><small>Automatic mail stopped: {row.suppressionReason?.replaceAll('_', ' ') || 'suppressed'}</small></p>}<Link href={`/portal/assessments/${row.id}`} prefetch={false}>Open assessment →</Link></article>)}</div></section>}
  </>
}
