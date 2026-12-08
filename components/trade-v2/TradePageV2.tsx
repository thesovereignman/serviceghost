import { Fragment } from 'react'
import Link from 'next/link'
import { Barlow_Condensed } from 'next/font/google'
import { sectionOrder, type TradeV2, type TradeV2Section } from '@/lib/seo/pseo/trade-v2'
import { StickyFixBarV2 } from './StickyFixBarV2'
import s from './trade-v2.module.css'

/** Display face for the v2 trade template only. Body stays Geist, numbers IBM Plex Mono. */
const display = Barlow_Condensed({
  weight: '800',
  subsets: ['latin'],
  variable: '--tv2-display',
  display: 'swap',
})

const PHONE_DISPLAY = '(774) 446-7821'
const PHONE_TEL = '+17744467821'

function Ctas({ light, where }: { light?: boolean; where: 'hero' | 'mid' | 'offer' | 'closer' }) {
  return (
    <div className={`${s.ctaRow} ${light ? s.light : ''}`} data-tv2-cta={where}>
      <a className={s.btnPrimary} href="/book">
        Fix My Leaks
      </a>
      <a className={s.btnSecondary} href="/assessment">
        Get my Job Leak Score
      </a>
      <span className={s.ctaSub}>Fix My Leaks is a 15-minute call with Jason, no obligation.</span>
    </div>
  )
}

function Hero({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.dark} ${s.hero}`}>
      <div className={s.wrap}>
        <div className={s.crumbs}>
          <Link href="/">Home</Link> / <Link href="/for">Trades</Link> / {trade.name}
        </div>
        <div className={s.heroGrid}>
          <div>
            <div className={s.eyebrow}>{trade.eyebrow}</div>
            <h1 className={s.display}>{trade.h1}</h1>
            <p className={s.lede}>{trade.lede}</p>
            <Ctas where="hero" />
            <p className={s.heroPrice}>
              Ghost System $4,997 one time, with month 1 of Ghost Care included. Then Ghost Care is $497/mo, no
              contract. <a href="/pricing">See pricing</a>
            </p>
          </div>
          <div className={`${s.photo} ${s.r45}`}>
            <img
              src={trade.hero.src}
              alt={trade.hero.alt}
              style={{ objectPosition: trade.hero.position ?? '50% 50%' }}
              fetchPriority="high"
            />
            <span className={s.tag}>Illustrative photo</span>
            <div className={s.callCard} aria-label="Example write-up">
              <div className={s.callTop}>
                <span className={s.callStatus}>
                  <span className={s.dot} aria-hidden="true" />
                  Ghost answered: {trade.sampleCall.label}
                </span>
                <span className={`${s.callTime} ${s.mono}`}>{trade.sampleCall.time}</span>
              </div>
              <dl className={s.callRows}>
                {trade.sampleCall.rows.map(([k, v]) => (
                  <div key={k} style={{ display: 'contents' }}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className={s.callNote}>Example write-up, not a real customer</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Answer({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec}>
      <div className={s.wrap}>
        <div className={s.eyebrow}>Straight answer</div>
        <h2 className={s.display} style={{ marginBottom: 24, maxWidth: '22ch' }}>
          {trade.answerQuestion}
        </h2>
        <p className={s.answer}>{trade.answer}</p>
      </div>
    </section>
  )
}

function Leaks({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <div className={s.eyebrow}>Where {trade.name.toLowerCase()} leaks jobs</div>
            <h2 className={s.display} style={{ marginBottom: 28 }}>
              {trade.leaksHeading}
            </h2>
            <ul className={s.leakList}>
              {trade.leaks.map((leak, i) => (
                <li key={leak}>
                  <span className={s.leakNum}>{String(i + 1).padStart(2, '0')}</span>
                  <span>{leak}</span>
                </li>
              ))}
            </ul>
            <p className={s.note}>{trade.leaksNote}</p>
          </div>
          <div className={`${s.photo} ${s.r43}`}>
            <img
              src={trade.scene.src}
              alt={trade.scene.alt}
              loading="lazy"
              style={{ objectPosition: trade.scene.position ?? '50% 50%' }}
            />
            <span className={s.tag}>Illustrative photo</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function CallTypes({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.plate} ${s.sec}`}>
      <div className={s.wrap}>
        <div className={s.secHead}>
          <div className={s.eyebrow} style={{ color: 'var(--signal)' }}>
            Call types and urgency
          </div>
          <h2 className={s.display}>Each call gets handled differently.</h2>
        </div>
        <div className={s.types}>
          {trade.callTypes.map((t) => (
            <div className={s.type} key={t.kind}>
              <div className={s.typeKind}>{t.kind}</div>
              <p className={s.typeEx}>{t.examples}</p>
              <p className={s.typeGhost}>{t.ghost}</p>
            </div>
          ))}
        </div>
        <p className={s.cap}>Urgency rules are set with you on the install.</p>
      </div>
    </section>
  )
}

function Asks({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <div className={s.eyebrow}>On the call</div>
            <h2 className={s.display} style={{ marginBottom: 20 }}>
              What the Ghost asks a homeowner.
            </h2>
            <p style={{ margin: 0, maxWidth: '52ch' }}>{trade.asksIntro}</p>
          </div>
          <div className={s.light}>
            <ol className={s.asks}>
              {trade.asks.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
            <p className={s.cap}>Questions are set with you on the install.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Estimate({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <div className={s.eyebrow}>{trade.mode === 'estimate' ? 'First response' : 'Estimates'}</div>
            <h2 className={s.display}>{trade.estimate.heading}</h2>
          </div>
          <div className={s.prose}>
            {trade.estimate.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Season({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.dark} ${s.sec}`}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <div className={s.eyebrow}>{trade.season.eyebrow}</div>
            <h2 className={s.display}>{trade.season.heading}</h2>
          </div>
          <div className={s.prose}>
            {trade.season.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Offer({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <div className={s.eyebrow}>What {trade.name === 'HVAC' ? 'HVAC shops' : `${trade.name.toLowerCase()} shops`} get</div>
            <h2 className={s.display} style={{ marginBottom: 28 }}>
              One install. Four leaks closed.
            </h2>
            <div className={s.cards}>
              {trade.getCards.map((c) => (
                <div className={s.card} key={c.title}>
                  <h3 className={s.h3}>{c.title}</h3>
                  <p>{c.body}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div className={s.eyebrow}>What it costs</div>
            <h2 className={s.display}>Two prices. No call-for-a-quote.</h2>
            <div className={s.prices}>
              <div className={s.price}>
                <div className={s.priceName}>Ghost System</div>
                <div className={s.priceNum}>$4,997</div>
                <div className={s.priceSub}>one time, live in 72 business hours after intake and access</div>
              </div>
              <div className={s.price}>
                <div className={s.priceName}>Ghost Care</div>
                <div className={s.priceNum}>
                  $497<small>/mo</small>
                </div>
                <div className={s.priceSub}>month 1 included, no contract</div>
              </div>
            </div>
            <Ctas light where="offer" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Examples({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.plate} ${s.sec}`}>
      <div className={s.wrap}>
        <div className={s.secHead}>
          <div className={s.eyebrow} style={{ color: 'var(--signal)' }}>
            Example calls
          </div>
          <h2 className={s.display}>The calls the Ghost is built for.</h2>
        </div>
        <div className={s.examples}>
          {trade.examples.map((e) => (
            <div className={s.example} key={e.call}>
              <span className={s.exWhen}>{e.when}</span>
              <p>{e.call}</p>
              <p className={s.exGhost}>
                <strong>The Ghost: </strong>
                {e.ghost}
              </p>
            </div>
          ))}
        </div>
        <p className={s.cap}>Examples to show how calls are handled. Not client records.</p>
      </div>
    </section>
  )
}

function Faq({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec}>
      <div className={s.wrap}>
        <div className={s.split}>
          <div>
            <div className={s.eyebrow}>Straight answers</div>
            <h2 className={s.display} style={{ marginBottom: 20 }}>
              {trade.name} questions.
            </h2>
            <p style={{ margin: 0 }}>
              Not sure yet? Get your free scorecard first.{' '}
              <a href="/assessment" style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}>
                Get my Job Leak Score
              </a>
            </p>
            <p className={s.cap} style={{ color: 'var(--ink-soft)', marginTop: 28 }}>
              Other trades
            </p>
            <div className={s.chips}>
              {trade.related.map((r) => (
                <a className={s.chip} href={r.href} key={r.href}>
                  {r.label}
                </a>
              ))}
            </div>
          </div>
          <div className={s.faq}>
            {trade.faqs.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Closer({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.dark} ${s.sec} ${s.closer}`}>
      <div className={s.wrap}>
        <h2 className={s.display} style={{ margin: '0 auto', maxWidth: '18ch' }}>
          {trade.closer}
        </h2>
        <p>Fifteen minutes with Jason. You will know where the calls leak and what to fix first.</p>
        <Ctas where="closer" />
        <p>
          Prefer to talk? Call{' '}
          <a className={s.tel} href={`tel:${PHONE_TEL}`}>
            {PHONE_DISPLAY}
          </a>
        </p>
      </div>
    </section>
  )
}

/** Repeats the one primary action partway down a long page. */
function MidCta() {
  return (
    <section className={`${s.midCta} ${s.light}`} aria-label="Book the call">
      <div className={s.wrap}>
        <p className={s.midLine}>See where your calls leak. Fifteen minutes with Jason, no obligation.</p>
        <Ctas light where="mid" />
      </div>
    </section>
  )
}

const SECTIONS: Record<TradeV2Section, (p: { trade: TradeV2 }) => React.ReactNode> = {
  answer: Answer,
  leaks: Leaks,
  callTypes: CallTypes,
  asks: Asks,
  estimate: Estimate,
  season: Season,
  offer: Offer,
  examples: Examples,
  faq: Faq,
}

/** `/for/[trade]` v2 body for trades listed in TRADES_V2. */
export function TradePageV2({ trade }: { trade: TradeV2 }) {
  return (
    <div className={`${s.root} ${display.variable}`} data-template="trade-v2" data-mode={trade.mode}>
      <Hero trade={trade} />
      {sectionOrder(trade.mode).map((key, i) => {
        const Section = SECTIONS[key]
        return (
          <Fragment key={key}>
            <Section trade={trade} />
            {i === 2 ? <MidCta /> : null}
          </Fragment>
        )
      })}
      <Closer trade={trade} />
      <StickyFixBarV2 />
    </div>
  )
}
