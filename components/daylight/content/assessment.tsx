import Link from 'next/link'
import Image from 'next/image'
import { AssessmentForm } from '@/components/marketing/assessment-form'
import { LeakCalc } from '@/components/daylight/leak-calc'

export const ASSESSMENT_PAGE_FAQS = [
  {
    question: 'Is the Job Leak Scorecard free?',
    answer: 'Yes. Your score and up to three prioritized findings are free and yours to keep. A call and a purchase are optional.',
  },
  {
    question: 'What does the scorecard check?',
    answer: 'We review public signals from your website, local search, and AI answers when those results are available. Anything that needs account access or a real call is flagged for follow-up rather than guessed.',
  },
  {
    question: 'When will I get it?',
    answer: 'Confirm the email we send, and we email your free scorecard within 48 hours. You do not need to book a call to receive it.',
  },
  {
    question: 'How do I get the $97 full report?',
    answer: 'Start with the free scorecard. If you want more detail, its email includes an optional link to the full report for $97.',
  },
] as const

const scorecardChecks = [
  {
    title: 'Website contact paths',
    description: 'Can a visitor find a clear way to call or request work from the pages we review?',
  },
  {
    title: 'Local visibility',
    description: 'What do public Google, Maps, and review signals show when available?',
  },
  {
    title: 'AI search visibility',
    description: 'When we can check buyer questions, do AI answers mention your business?',
  },
] as const

function CheckIcon() {
  return (
    <svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export function AssessmentContent({
  defaultWebsite = '',
  defaultTrade = '',
}: {
  defaultWebsite?: string
  defaultTrade?: string
}) {
  return (
    <main className="assessment-page">
      <section className="phero assessment-hero">
        <div className="wrap">
          <div className="split assessment-hero-split">
            <div className="assessment-hero-copy">
              <div className="crumbs"><Link href="/">Home</Link> / Free scorecard</div>
              <div className="eyebrow assessment-hero-eyebrow">Free Job Leak Scorecard</div>
              <h1>See where jobs slip away.</h1>
              <p className="lede">Send your website. Confirm your email. Get your free Job Leak Score and up to three priority findings within 48 hours. No call required.</p>
              <div id="assessment-form" className="assessment-form-anchor">
                <AssessmentForm surface="page" defaultWebsite={defaultWebsite} defaultTrade={defaultTrade} />
                <div id="assessment-consent-slot" />
              </div>
            </div>
            <div className="assessment-hero-visual">
              <div className="ph r45">
                <Image
                  src="/daylight/img/S6-A-scorecard.jpg"
                  alt="Illustrative photo of a person holding a phone with a sample score"
                  width={1280}
                  height={1600}
                  sizes="(max-width: 680px) 100vw, (max-width: 1200px) 45vw, 480px"
                  style={{ objectPosition: '40% 50%' }}
                />
                <span className="tag">Illustrative image</span>
              </div>
              <p className="cap">Example display. Your findings are based on your business.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-sand assessment-checks">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">What we check</div>
            <h2>Can customers reach you when they are ready?</h2>
            <p className="lede">We use public signals we can verify. If a finding needs account access or a real call, we say so.</p>
          </div>
          <div className="grid3">
            {scorecardChecks.map(({ title, description }) => (
              <div className="card" key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="calc">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Missed-call cost calculator</div>
            <h2>What could missed calls cost you?</h2>
          </div>
          <p className="answer assessment-calc-intro">Try your own missed calls, booking rate, and average job value. The calculator uses only the numbers you enter.</p>
          <LeakCalc />
        </div>
      </section>

      <section className="sec band-sand" id="full-report">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Free first</div>
            <h2>Start with your score. Go deeper if you want.</h2>
          </div>
          <div className="grid2">
            <div className="card assessment-offer-card">
              <div className="eyebrow">Free scorecard</div>
              <div className="price">$0</div>
              <h3>Job Leak Score + priority findings</h3>
              <ul className="check">
                <li><CheckIcon /><span>Your score and up to three prioritized findings</span></li>
                <li><CheckIcon /><span>Emailed within 48 hours</span></li>
                <li><CheckIcon /><span>Yours to keep, with no call required</span></li>
              </ul>
              <a className="btn btn-m btn-primary" href="#assessment-form">Get my free scorecard</a>
            </div>
            <div className="card-sand assessment-offer-card">
              <div className="eyebrow">Optional full report</div>
              <div className="price">$97</div>
              <h3>Every finding, with more detail</h3>
              <ul className="check">
                <li><CheckIcon /><span>See the full write-up after your free scorecard arrives</span></li>
                <li><CheckIcon /><span>Use it to guide your own fixes or ask us to help</span></li>
                <li><CheckIcon /><span>Credited toward Ghost System within 30 days</span></li>
              </ul>
              <p className="assessment-offer-note">The option to unlock is in your scorecard email. Start free above.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec assessment-next">
        <div className="wrap split">
          <div>
            <div className="sec-head">
              <div className="eyebrow">What happens next</div>
              <h2>Send your site. We take it from there.</h2>
            </div>
            <div className="steps assessment-steps">
              <div className="step"><span className="n">1</span><div><h3>We review your public paths</h3><p>We check how a customer can reach you from your site and listing.</p></div></div>
              <div className="step"><span className="n">2</span><div><h3>We prioritize the findings</h3><p>Your free scorecard names up to three places to look at first.</p></div></div>
              <div className="step"><span className="n">3</span><div><h3>It lands in your inbox</h3><p>Confirm your email. We send the scorecard within 48 hours. A call is optional.</p></div></div>
            </div>
          </div>
          <div>
            <div className="sec-head">
              <div className="eyebrow">Straight answers</div>
              <h2>Scorecard questions.</h2>
            </div>
            <div className="faq">
              {ASSESSMENT_PAGE_FAQS.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-ink assessment-final">
        <div className="wrap">
          <h2>Find the leaks before you fix them.</h2>
          <p className="lede">Start with your free scorecard. If you want help installing the fix, a 15-minute call with Jason is available.</p>
          <a className="btn btn-l btn-primary" href="#assessment-form">Get my free scorecard</a>
          <p className="assessment-final-secondary">Already ready to talk? <a href="/book">Book a 15-minute call</a>.</p>
        </div>
      </section>
    </main>
  )
}
