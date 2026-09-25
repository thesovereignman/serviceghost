import type { Metadata } from 'next'
import Link from 'next/link'
import { getAssessmentByToken, assessmentPlanSchema } from '@/lib/assessment/repository'
import { AssessmentNav } from '@/components/marketing/assessment-content'
import { AssessmentQuestionnaire, RefreshResult } from '@/components/assessment/private-actions'
import { ReviewedPlan, WebsiteResult } from '@/components/assessment/result-display'
import { OFFER } from '@/lib/commerce/offer'
import { remindersStopOnReply } from '@/lib/assessment/access'
import { replyMailboxConfigured } from '@/lib/email/footer'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const metadata: Metadata = { title: 'Your private scorecard', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer', alternates: { canonical: null }, openGraph: null, twitter: null }

export default async function ResultPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const assessment = await getAssessmentByToken(token)
  // F4/P9: invite a reply only when replies reach a mailbox.
  const replyHelp = replyMailboxConfigured()
  if (!assessment) return <div className="sg-rail"><AssessmentNav privatePage /><main className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80 }}><h1 style={{ fontSize: 42 }}>This private link is unavailable.</h1><p style={{ lineHeight: 1.7 }}>It may have expired or been copied incorrectly. Use the full link from your scorecard email{replyHelp ? ', or reply to that email for help' : ''}.</p><Link href="/assessment">About the {OFFER.scorecard.publicName} →</Link></main></div>
  const plan = assessmentPlanSchema.safeParse(assessment.actionPlan)
  const ready = Boolean(assessment.publicResult)
  const statusCopy = assessment.status === 'failed' ? ['We could not complete this website check.', 'The scan did not produce a usable report. This is not a negative finding about your business. A review is needed before we can give you a reliable result.'] : assessment.status === 'review' ? ['Your scorecard needs a closer look.', 'Some of the evidence needs review before we release the result. Your place in the process is saved.'] : ['Your scorecard is in progress.', 'We are collecting the public evidence. Keep this private link; it will show the result when it is ready.']
  return <div className="sg-rail"><AssessmentNav privatePage />
    <main className="sg-pad" style={{ paddingTop: 56, paddingBottom: 80, maxWidth: 900, margin: '0 auto' }}>
      <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 18 }}>{OFFER.scorecard.publicName} · Private</div>
      <h1 style={{ fontSize: 'clamp(34px, 5vw, 52px)', lineHeight: 1.1, margin: '0 0 14px', overflowWrap: 'anywhere' }}>{assessment.businessName || new URL(assessment.websiteUrl).hostname}</h1>
      <p style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--sg-muted)' }}>{assessment.ownerAccess ? 'Anyone with this link can view your result and shared assessment details. Keep it private.' : 'This link shows your website snapshot only. Your email contains a separate link for your business answers and reviewed plan.'}</p>
      {assessment.publicResult ? <WebsiteResult result={assessment.publicResult} /> : <section className="sg-panel" style={{ padding: 28, margin: '32px 0' }} aria-live="polite"><h2 style={{ fontSize: 30, margin: '0 0 16px' }}>{statusCopy[0]}</h2><p style={{ lineHeight: 1.7, color: 'var(--sg-muted)', marginBottom: 24 }}>{statusCopy[1]}</p><RefreshResult /></section>}
      {ready && !assessment.bookedAt && <section style={{ borderTop: '1.5px solid var(--sg-ink)', padding: '32px 0', marginTop: 24 }}><div className="sg-eyebrow">The next step · Free · 30 minutes</div><h2 style={{ fontSize: 34, margin: '18px 0' }}>Put these observations in context.</h2><p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--sg-muted)' }}>A website is one part of the business. In your {OFFER.scorecard.explanatoryName}, we will add your goals, marketing, sales follow-up, and capacity before choosing up to three priorities for a 30-day action plan.</p>{assessment.calendarUrl ? <a href={assessment.calendarUrl} target="_blank" rel="noopener noreferrer" className="sg-btn sg-btn-primary" style={{ marginTop: 16, padding: '14px 20px', minHeight: 44 }}>Book my free {OFFER.scorecard.explanatoryName} →</a> : <p style={{ lineHeight: 1.7, marginTop: 20 }}>Assessment booking is not open yet. Keep this link for the calendar when it becomes available.</p>}</section>}
      {assessment.ownerAccess && assessment.bookedAt && <section id="prepare" style={{ borderTop: '1.5px solid var(--sg-ink)', paddingTop: 32, marginTop: 32 }}><div className="sg-eyebrow">Prepare for your {OFFER.scorecard.explanatoryName}</div><h2 style={{ fontSize: 34, margin: '18px 0' }}>Tell us what the website cannot.</h2><AssessmentQuestionnaire token={token} initial={assessment.questionnaire as Record<string, unknown> | null} replyHelp={replyHelp} /></section>}
      {assessment.ownerAccess && plan.success && assessment.releasedAt && <section style={{ borderTop: '1.5px solid var(--sg-ink)', paddingTop: 32, marginTop: 40 }}><div className="sg-eyebrow" style={{ marginBottom: 18 }}>Reviewed and released · {assessment.releasedAt.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' })}</div><ReviewedPlan plan={plan.data} />{replyHelp && <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 24 }}>Something factually wrong? Reply to your assessment email with the correction so we can review the plan.</p>}</section>}
      {assessment.ownerAccess ? <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--sg-muted)', marginTop: 32 }}>Your scorecard and assessment logistics are separate from optional booking reminders. {assessment.reminderConsent ? `Booking reminders are confirmed and stop when you book${remindersStopOnReply() ? ', reply,' : ''} or unsubscribe.` : 'No optional booking reminders are currently active.'}</p> : <section className="sg-panel" style={{ padding: 24, marginTop: 32 }}><h2 style={{ fontSize: 26, margin: '0 0 12px' }}>Check your email for owner access.</h2><p style={{ lineHeight: 1.7, margin: 0 }}>Use the private link in your scorecard email to prepare for your call and read your reviewed action plan. Your business answers do not appear on this website-only preview.</p></section>}
    </main>
  </div>
}
