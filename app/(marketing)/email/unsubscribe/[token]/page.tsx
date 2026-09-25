import type { Metadata } from 'next'
import { AssessmentNav } from '@/components/marketing/assessment-content'
import { UnsubscribeChoices } from '@/components/assessment/private-actions'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const metadata: Metadata = { title: 'Stop email from Service Ghost', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer', alternates: { canonical: null }, openGraph: null, twitter: null }

// The brand-wide "stop all" link (lib/email/opt-out.ts). Opening this page
// changes nothing; each button POSTs to /api/email/unsubscribe
// (docs/email/SES-RULES.md U2, U4, RFC 8058).
export default async function EmailUnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <div className="sg-rail"><AssessmentNav privatePage /><main className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80, maxWidth: 760 }}><div className="sg-eyebrow">Your email preference</div><h1 style={{ fontSize: 44, lineHeight: 1.1, margin: '22px 0' }}>Stop email from Service Ghost.</h1><p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--sg-muted)', marginBottom: 28 }}>Choose what to stop. Stopping all email covers everything Service Ghost sends to this address. Stopping only reminders and other marketing keeps the emails you ask for. Opening this page changes nothing.</p><UnsubscribeChoices token={token} endpoint="/api/email/unsubscribe" marketingLabel="reminders and marketing" marketingDone="Done. Service Ghost will not send reminders or other marketing email to this address. Emails you ask for still arrive." /></main></div>
}
