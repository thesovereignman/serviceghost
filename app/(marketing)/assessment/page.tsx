import { ScorecardViewed } from '@/components/analytics/FunnelContext'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { AssessmentNav, AssessmentSteps, ASSESSMENT_FAQS, ASSESSMENT_PILLARS } from '@/components/marketing/assessment-content'
import { FaqSection } from '@/components/marketing/faq-section'
import { FooterSite } from '@/components/marketing/footer'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbSchema, faqPageSchema, graphSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({ title: 'Free Business Leak Scorecard', description: 'Get a free Business Leak Scorecard for your local service business. Review your website, then book a Growth Assessment for a practical 30-day action plan.', path: '/assessment' })

export default function AssessmentPage() {
  return <div className="sg-rail sg-rail-wide">
    <JsonLd data={graphSchema(breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Business Leak Scorecard', path: '/assessment' }]), faqPageSchema([...ASSESSMENT_FAQS]))} />
    <ScorecardViewed variant="assessment-page" />
    <AssessmentNav />
    <main id="content">
      <section id="assessment" className="sg-split-2" style={{ borderBottom: '1.5px solid var(--sg-ink)', scrollMarginTop: 90 }}>
        <div className="sg-pad" style={{ paddingTop: 72, paddingBottom: 72 }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>Free Business Leak Scorecard</div>
          <h1 style={{ fontSize: 'clamp(38px, 5.5vw, 62px)', lineHeight: 1.04, margin: '0 0 24px', maxWidth: '15ch' }}>Find the next thing worth fixing.</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '46ch' }}>Start with what your website shows. Then put it in context with a free 30-minute Growth Assessment and a reviewed 30-day action plan.</p>
          <p style={{ fontSize: 15, lineHeight: 1.6, maxWidth: '48ch', marginTop: 26 }}>For local service business owners. No payment details. No purchase required. The scorecard is yours before you book.</p>
        </div>
        <div className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, background: 'var(--sg-raised)' }}><AssessmentForm /></div>
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <h2 style={{ fontSize: 34, margin: '0 0 28px' }}>A useful first look. A practical next step.</h2><AssessmentSteps />
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 16 }}>What the number means</div>
        <h2 style={{ fontSize: 34, margin: '0 0 18px' }}>Public website score. Out of 100.</h2>
        <p style={{ fontSize: 16, lineHeight: 1.7, maxWidth: '66ch', color: 'var(--sg-muted)' }}>Ten checks cover website access, mobile experience, speed, clarity, contact paths, identity, and visible proof. Each contributes up to ten points. Higher is stronger. If a check is unavailable, we show the observations and withhold the total.</p>
        <p style={{ fontSize: 16, lineHeight: 1.7, maxWidth: '66ch' }}>Your website cannot prove your revenue, customer experience, or sales performance. We never turn a missing measurement into a made-up leak.</p>
      </section>
      <section className="sg-pad" style={{ paddingTop: 56, paddingBottom: 56, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 16 }}>The full Growth Assessment</div><h2 style={{ fontSize: 34, margin: '0 0 24px' }}>Look beyond the website.</h2>
        {ASSESSMENT_PILLARS.map(([title, body]) => <div key={title} style={{ padding: '18px 0', borderTop: '1px solid var(--sg-rule)', maxWidth: 760 }}><h3 style={{ fontSize: 18, margin: '0 0 6px' }}>{title}</h3><p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.6, margin: 0 }}>{body}</p></div>)}
        <p style={{ maxWidth: '65ch', marginTop: 24, lineHeight: 1.7 }}>We use your answers to choose up to three priorities for the next 30 days. Each priority has a reason, a next step, and a way to check progress.</p>
      </section>
      <FaqSection items={ASSESSMENT_FAQS} heading="Before you start" />
    </main>
    <FooterSite tagline="Practical growth for local service businesses" />
  </div>
}
