import type { Metadata } from 'next'
import { AssessmentNav } from '@/components/marketing/assessment-content'
import { UnsubscribeChoices } from '@/components/assessment/private-actions'
import { replyMailboxConfigured } from '@/lib/email/footer'
import { OFFER } from '@/lib/commerce/offer'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const metadata: Metadata = { title: 'Stop email from Service Ghost', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer', alternates: { canonical: null }, openGraph: null, twitter: null }

// Opening this page changes nothing; each button POSTs to
// /api/assessment/unsubscribe (docs/email/SES-RULES.md U2, RFC 8058).
export default async function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <div className="sg-rail"><AssessmentNav privatePage /><main className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80, maxWidth: 760 }}><div className="sg-eyebrow">Your email preference</div><h1 style={{ fontSize: 44, lineHeight: 1.1, margin: '22px 0' }}>Stop email from Service Ghost.</h1><p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--sg-muted)', marginBottom: 28 }}>Choose what to stop. Stopping all email covers everything Service Ghost sends to this address. Stopping only the optional {OFFER.scorecard.explanatoryName} booking reminders keeps the emails you asked for, such as your scorecard and your reviewed plan. Opening this page changes nothing, and your private scorecard link keeps working until it expires.</p><UnsubscribeChoices token={token} endpoint="/api/assessment/unsubscribe" marketingLabel="booking reminders" marketingDone="Done. Booking reminders are stopped. Emails you asked for, such as your scorecard and your reviewed plan, still arrive." replyHelp={replyMailboxConfigured()} /></main></div>
}
