import type { Metadata } from 'next'
import { AssessmentNav } from '@/components/marketing/assessment-content'
import { EmailPreferenceAction } from '@/components/assessment/private-actions'
import { OFFER } from '@/lib/commerce/offer'
import { remindersStopOnReply } from '@/lib/assessment/access'
import { replyMailboxConfigured } from '@/lib/email/footer'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const metadata: Metadata = { title: 'Confirm booking reminders', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer', alternates: { canonical: null }, openGraph: null, twitter: null }

export default async function ConfirmPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <div className="sg-rail"><AssessmentNav privatePage /><main className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80, maxWidth: 760 }}><div className="sg-eyebrow">Your email preference</div><h1 style={{ fontSize: 44, lineHeight: 1.1, margin: '22px 0' }}>Want a reminder to book?</h1><p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--sg-muted)', marginBottom: 28 }}>Confirm below to receive up to two emails about your free {OFFER.scorecard.explanatoryName}, planned for days two and five after your scorecard. They stop when you book{remindersStopOnReply() ? ', reply,' : ''} or unsubscribe. Opening this page does not confirm anything.</p><EmailPreferenceAction token={token} replyHelp={replyMailboxConfigured()} /></main></div>
}
