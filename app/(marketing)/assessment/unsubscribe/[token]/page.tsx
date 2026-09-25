import type { Metadata } from 'next'
import { AssessmentNav } from '@/components/marketing/assessment-content'
import { EmailPreferenceAction } from '@/components/assessment/private-actions'
import { OFFER } from '@/lib/commerce/offer'

export const dynamic = 'force-dynamic'
export const revalidate = 0
export const metadata: Metadata = { title: 'Stop email from Service Ghost', robots: { index: false, follow: false, nocache: true }, referrer: 'no-referrer', alternates: { canonical: null }, openGraph: null, twitter: null }

export default async function UnsubscribePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <div className="sg-rail"><AssessmentNav privatePage /><main className="sg-pad" style={{ paddingTop: 64, paddingBottom: 80, maxWidth: 760 }}><div className="sg-eyebrow">Your email preference</div><h1 style={{ fontSize: 44, lineHeight: 1.1, margin: '22px 0' }}>Stop email from Service Ghost.</h1><p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--sg-muted)', marginBottom: 28 }}>Use the button below to stop all email from Service Ghost to this address, including optional {OFFER.scorecard.explanatoryName} booking reminders. Your existing private scorecard link will still work until it expires.</p><EmailPreferenceAction token={token} kind="unsubscribe" /></main></div>
}
