import Link from 'next/link'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { AssessmentNav, AssessmentSteps, ASSESSMENT_PILLARS } from '@/components/marketing/assessment-content'
import { FooterSite } from '@/components/marketing/footer'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { graphSchema, organizationSchema, websiteSchema } from '@/lib/seo/jsonld'

export const metadata = pageMetadata({ title: 'Find your next growth priority', description: 'Find what to fix next in your local service business. Get a free Business Leak Scorecard, then a Growth Assessment and your reviewed 30-day action plan.', path: '/' })

export default function HomePage() {
  return <div className="sg-rail">
    <JsonLd data={graphSchema(organizationSchema(), websiteSchema())} /><AssessmentNav />
    <main id="content">
      <section className="sg-pad" style={{ paddingTop: 80, paddingBottom: 64, borderBottom: '1.5px solid var(--sg-ink)', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 22 }}><GhostMark size={30} /></div>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>For local service business owners</div>
        <h1 style={{ fontSize: 'clamp(40px, 6vw, 70px)', lineHeight: 1.03, letterSpacing: '-.025em', margin: '0 auto 24px', maxWidth: '17ch', textWrap: 'balance' }}>Before you spend more, find what needs fixing.</h1>
        <p style={{ fontSize: 18, lineHeight: 1.65, color: 'var(--sg-muted)', maxWidth: '52ch', margin: '0 auto 30px' }}>Get a clear first look at your website. Then work through the business behind it and leave with a focused plan for the next 30 days.</p>
        <Link href="#scan" className="sg-btn sg-btn-primary" style={{ padding: '17px 26px' }}>Get my free Business Leak Scorecard</Link>
        <p style={{ margin: '16px auto 0', fontSize: 13, color: 'var(--sg-muted)' }}>Website, name, email. No payment details.</p>
      </section>
      <section className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 18 }}>A connected process</div><h2 style={{ fontSize: 'clamp(30px, 4vw, 42px)', margin: '0 0 30px', maxWidth: '26ch' }}>From a first look to a clear next move.</h2><AssessmentSteps />
      </section>
      <section className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 18 }}>The whole customer journey</div><h2 style={{ fontSize: 'clamp(30px, 4vw, 42px)', margin: '0 0 20px', maxWidth: '24ch' }}>More traffic is only useful if the rest works.</h2>
        <p style={{ fontSize: 17, color: 'var(--sg-muted)', lineHeight: 1.65, maxWidth: '60ch', marginBottom: 28 }}>The website is the starting point. Your Growth Assessment adds the context we cannot see from outside: your customers, enquiries, follow-up, capacity, and goals.</p>
        {ASSESSMENT_PILLARS.map(([title, body], i) => <div key={title} style={{ display: 'grid', gridTemplateColumns: '32px 1fr', gap: 16, padding: '18px 0', borderTop: '1px solid var(--sg-rule)', maxWidth: 740 }}><span className="sg-eyebrow" style={{ color: 'var(--sg-madder)' }}>0{i + 1}</span><div><h3 style={{ fontSize: 18, margin: '0 0 6px' }}>{title}</h3><p style={{ fontSize: 15, color: 'var(--sg-muted)', lineHeight: 1.6, margin: 0 }}>{body}</p></div></div>)}
      </section>
      <section id="scan" className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, borderBottom: '1.5px solid var(--sg-ink)', scrollMarginTop: 90 }}>
        <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 18 }}>Free Business Leak Scorecard</div><h2 style={{ fontSize: 'clamp(30px, 4vw, 42px)', margin: '0 0 18px' }}>Start with your website.</h2>
        <p style={{ fontSize: 17, lineHeight: 1.65, color: 'var(--sg-muted)', maxWidth: '58ch', marginBottom: 28 }}>A private snapshot with supported observations and strengths. A website score out of 100 when all ten checks are available. Clear unknowns when they are not.</p>
        <div className="sg-panel" style={{ padding: 'clamp(20px, 4vw, 34px)', maxWidth: 720 }}><AssessmentForm surface="landing" /></div>
        <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--sg-muted)', maxWidth: '66ch', marginTop: 20 }}>The score measures the public website. We need your input to assess marketing results, sales performance, and operations. <Link href="/assessment">See how the assessment works →</Link></p>
      </section>
      <section className="sg-pad" style={{ paddingTop: 64, paddingBottom: 64, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div className="sg-eyebrow" style={{ marginBottom: 18 }}>When you want help implementing</div><h2 style={{ fontSize: 'clamp(30px, 4vw, 42px)', margin: '0 0 18px' }}>One priority. A defined installation.</h2>
        <p style={{ fontSize: 17, lineHeight: 1.65, color: 'var(--sg-muted)', maxWidth: '61ch' }}>If there is a fit, a paid Growth Installation turns one agreed priority into a working improvement over 30 days. We define the scope, responsibilities, price, and acceptance criteria with you before work starts.</p>
        <p style={{ fontSize: 15, lineHeight: 1.7, maxWidth: '62ch' }}>Your free plan stands on its own. You can implement it yourself, bring it to your team, or discuss a project with Service Ghost.</p>
        <p style={{ marginTop: 24, fontSize: 14 }}>Looking for a specific install? <Link href="/job-capture">Job Capture</Link> · <Link href="/pricing">Existing services and pricing</Link></p>
      </section>
    </main>
    <FooterSite tagline="Practical growth for local service businesses" />
  </div>
}
