import Link from 'next/link'
import type { Trade } from '@/lib/seo/pseo/trades'
import { PlumbingContent } from '@/components/daylight/content/for-plumbing'

function Ctas() {
  return (
    <div className="cta">
      <div className="cta-row">
        <div className="cta-primary">
          <a className="btn btn-l btn-primary" href="/book">
            Fix My Leaks
          </a>
          <span className="sub">15 minutes, no obligation</span>
        </div>
        <a className="btn btn-l btn-secondary" href="/assessment">
          Get my Job Leak Score
        </a>
      </div>
    </div>
  )
}

/** Daylight `/for/[trade]` body. Plumbing uses the mockup; other trades share the layout. */
export function TradeTemplateContent({ trade }: { trade: Trade }) {
  if (trade.slug === 'plumbing') return <PlumbingContent />

  const h1 =
    trade.h1?.replace(/booked, and sent/gi, 'written up, and sent') ??
    `${trade.name}: missed calls answered, written up, and sent to you.`

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'center' }}>
            <div>
              <div className="crumbs">
                <Link href="/">Home</Link> / <Link href="/for">Trades</Link> / {trade.name}
              </div>
              <div className="eyebrow" style={{ marginTop: 18 }}>
                {trade.name} answering service + website
              </div>
              <h1>{h1}</h1>
              <p className="lede">
                Missed and after-hours calls answered, written up, and sent to you, a website you own, and a
                Google profile that sends the call to you. Live in 72 business hours, or we work free until it
                is. {trade.urgency}
              </p>
              <div style={{ marginTop: 32 }}>
                <Ctas />
              </div>
            </div>
            <div style={{ position: 'relative' }}>
              <div className="ph r45">
                <img
                  src="/daylight/img/S1-B.jpg"
                  alt="Contractor walking a job site with a phone in hand"
                  style={{ objectPosition: '60% 50%' }}
                />
                <span className="tag">Illustrative photo</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec band-sand tight">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Straight answer</div>
            <h2>What does an answering service for {trade.headlineNoun} do?</h2>
          </div>
          <p className="answer">
            It picks up the calls you can&apos;t — missed and after hours — finds out what the job is, writes it
            up, and sends the details to your assigned lead manager by text, Slack, email or CRM alert, instead
            of voicemail.
          </p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Where {trade.plural} leak jobs</div>
            <h2>The calls that go to the next name.</h2>
          </div>
          <div className="split" style={{ alignItems: 'start' }}>
            <ul className="check x">
              {trade.leakExamples.map((ex) => (
                <li key={ex}>
                  <svg
                    className="ic"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
            <div className="ph r43">
              <img src="/daylight/img/S2-T3.jpg" alt="Close-up of a contractor at work" />
              <span className="tag">Illustrative photo</span>
            </div>
          </div>
        </div>
      </section>
      {trade.missedCallMath && (
        <section className="sec tight">
          <div className="wrap">
            <div className="sec-head">
              <div className="eyebrow">The math</div>
              <h2>What a missed call costs {trade.headlineNoun}.</h2>
            </div>
            <p className="answer">
              {trade.missedCallMath.stat}
              {trade.missedCallMath.source && (
                <>
                  {' '}
                  <cite style={{ fontSize: 15, color: 'var(--sg-muted)' }}>
                    Source: {trade.missedCallMath.source}
                  </cite>
                </>
              )}
            </p>
          </div>
        </section>
      )}
      {trade.jobExamples && trade.jobExamples.length > 0 && (
        <section className="sec band-sand tight">
          <div className="wrap">
            <div className="sec-head">
              <div className="eyebrow">Real {trade.name.toLowerCase()} jobs</div>
              <h2>The calls that get answered, written up, and sent to you.</h2>
            </div>
            <ul className="check">
              {trade.jobExamples.map((ex) => (
                <li key={ex}>
                  <svg
                    className="ic"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="m5 12 5 5L20 7" />
                  </svg>
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">What {trade.plural} get</div>
            <h2>One install. Four leaks closed.</h2>
          </div>
          <div className="grid2">
            <div className="card">
              <h3>Phone agent on your lines</h3>
              <p style={{ marginTop: 8 }}>
                Missed and after-hours calls get answered, written up, and sent to you — your lead manager gets
                the details.
              </p>
            </div>
            <div className="card">
              <h3>A website you own</h3>
              <p style={{ marginTop: 8 }}>
                Built for a phone. Clear call button, service pages, and a capture path. Forms go to your CRM.
              </p>
            </div>
            <div className="card">
              <h3>Google Business Profile cleanup</h3>
              <p style={{ marginTop: 8 }}>
                Categories, services, photos and the review path fixed, so Maps sends the call to you.
              </p>
            </div>
            <div className="card">
              <h3>Estimate follow-up</h3>
              <p style={{ marginTop: 8 }}>Quotes get followed up, so they don&apos;t sit cold.</p>
            </div>
          </div>
          <div style={{ marginTop: 40 }}>
            <Ctas />
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <div className="sec-head">
                <div className="eyebrow">What it costs</div>
                <h2>Two prices. No call-for-a-quote.</h2>
              </div>
              <div className="grid2" style={{ gap: 16 }}>
                <div className="card">
                  <div className="eyebrow">Ghost System</div>
                  <div className="price" style={{ marginTop: 8 }}>
                    $4,997
                  </div>
                  <p className="cap">one-time · live in 72 business hours</p>
                </div>
                <div className="card-sand">
                  <div className="eyebrow">Ghost Care</div>
                  <div className="price" style={{ marginTop: 8 }}>
                    $497<small>/mo</small>
                  </div>
                  <p className="cap">or $4,970/yr · month 1 included · no contract</p>
                </div>
              </div>
            </div>
            <div>
              <div className="sec-head">
                <div className="eyebrow">Straight answers</div>
                <h2>{trade.name} questions.</h2>
              </div>
              <div className="faq">
                {trade.faqs.map((f) => (
                  <details key={f.question}>
                    <summary>{f.question}</summary>
                    <p>{f.answer.replace(/book the job/gi, 'write it up and send it to you')}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec band-ink">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 auto 18px' }}>Stop losing {trade.name.toLowerCase()} calls to voicemail.</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Fifteen minutes with Jason. You&apos;ll know where the calls leak and what to fix first.
          </p>
          <div className="cta center">
            <div className="cta-row">
              <div className="cta-primary">
                <a className="btn btn-l btn-primary" href="/book">
                  Fix My Leaks
                </a>
                <span className="sub">15 minutes, no obligation</span>
              </div>
              <a className="btn btn-l btn-secondary" href="/assessment">
                Get my Job Leak Score
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
