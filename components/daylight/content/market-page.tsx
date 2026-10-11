import Link from 'next/link'
import { DaylightCtas } from '@/components/daylight/ctas'
import type { Market } from '@/lib/seo/pseo/markets'
import type { Trade } from '@/lib/seo/pseo/trades'

export function MarketPageContent({
  market,
  trades,
  faqs,
}: {
  market: Market
  trades: Trade[]
  faqs: { question: string; answer: string }[]
}) {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <a href="/">Home</a> / <Link href="/markets">Markets</Link> / {market.name}
          </div>
          <div className="eyebrow" style={{ marginTop: 18 }}>
            {market.region} · {market.stateCode}
          </div>
          <h1>How do {market.name} contractors stop missed after-hours jobs?</h1>
          <p className="lede">
            In {market.region}, Ghost System installs a website you own and covers missed and
            after-hours calls. The Ghost answers, writes the job up, and sends it to your lead
            manager. {market.growthAngle} Start with a free Job Leak Scorecard.
          </p>
          <div style={{ marginTop: 32 }}>
            <DaylightCtas />
          </div>
        </div>
      </section>

      <section className="sec band-sand tight">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Coverage</div>
            <h2>Cities we cover from here.</h2>
          </div>
          <div className="grid2">
            {market.hotspots.map((h) => (
              <div key={h} className="card">
                <h3>{h}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <div className="sec-head">
                <div className="eyebrow">Trades</div>
                <h2>Priority trades in {market.name}.</h2>
              </div>
              <div className="chips" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 18px' }}>
                {trades.map((t) => (
                  <Link key={t.slug} href={`/for/${t.slug}`} className="chip">
                    {t.name}
                  </Link>
                ))}
              </div>
              <p style={{ marginTop: 24, maxWidth: '54ch' }}>
                Ghost System is $4,997. Month 1 of Ghost Care included. Live in 72 business hours,
                or we work free until it is. You own your account and data.
              </p>
              <p className="tert" style={{ marginTop: 16 }}>
                <Link href="/for">All trades</Link>
                {' · '}
                <Link href="/markets">All markets</Link>
                {' · '}
                <Link href="/ghost-system">Ghost System</Link>
              </p>
            </div>
            <div className="card-sand">
              <h3>The plan</h3>
              <ul className="check" style={{ marginTop: 12 }}>
                <li>
                  <span><Link href="/assessment">Get My Job Leak Score</Link>, or <Link href="/book">Fix My Leaks</Link> on a 15-minute call.</span>
                </li>
                <li>
                  <span>We install the site, the phone agent, and the Google profile.</span>
                </li>
                <li>
                  <span>Ghost Care keeps it live at $497/mo or $4,970/yr. No contract.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Straight answers</div>
            <h2>{market.name} questions.</h2>
          </div>
          <div className="faq">
            {faqs.map((item) => (
              <details key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="sec band-ink">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 auto 18px' }}>Stop losing {market.name} jobs to voicemail.</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Fifteen minutes with Jason. You will know where the calls leak and what to fix first.
          </p>
          <DaylightCtas align="center" />
        </div>
      </section>
    </>
  )
}
