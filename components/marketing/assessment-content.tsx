import Link from 'next/link'
import { GhostMark } from './ghost-mark'
import { OFFER } from '@/lib/commerce/offer'

export { GROWTH_ASSESSMENT_FAQS } from '@/lib/seo/faqs'

export const ASSESSMENT_PILLARS = [
  ['Offer & conversion', 'Can the right customer understand your offer and take the next step?'],
  ['Visibility & reputation', 'Where do customers find you, and what gives them confidence?'],
  ['Marketing & acquisition', 'Which channels bring enquiries that are worth pursuing?'],
  ['Sales & follow-up', 'What happens between the first enquiry and a clear decision?'],
  ['Operations & repeat business', 'Can you deliver well, create capacity, and earn the next job?'],
] as const

export function AssessmentNav({ privatePage = false }: { privatePage?: boolean }) {
  return <header className="sg-header sg-header-sticky">
    <Link href="/" className="sg-lockup"><GhostMark size={22} /><span className="sg-wordmark">Service Ghost</span></Link>
    <Link href={privatePage ? '/assessment' : '/assessment#assessment'} className="sg-btn sg-btn-primary sg-btn-nav">{privatePage ? 'About the scorecard' : 'Get my scorecard'}</Link>
  </header>
}

export function AssessmentSteps() {
  return <div className="sg-seam-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' }}>
    {[
      ['01', 'Start with your website', 'Get a private snapshot of what we can observe, with evidence and clear unknowns.'],
      ['02', 'Add the business context', `Book a free 30-minute ${OFFER.scorecard.explanatoryName}. A short questionnaire helps us prepare.`],
      ['03', 'Choose what to do next', 'Leave with a reviewed 30-day action plan. Decide whether to implement it yourself or discuss help.'],
    ].map(([number, title, body]) => <div key={number} className="sg-seam-cell" style={{ padding: 26 }}><div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 16 }}>{number}</div><h3 style={{ fontSize: 22, margin: '0 0 12px' }}>{title}</h3><p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.6, margin: 0 }}>{body}</p></div>)}
  </div>
}
