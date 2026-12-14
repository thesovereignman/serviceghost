import { Fragment } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  orderedCallTypes,
  sectionOrder,
  type TradeV2,
  type TradeV2Section,
} from '@/lib/seo/pseo/trade-v2'
import { StickyFixBarV2 } from './StickyFixBarV2'
import s from './trade-v2.module.css'

/*
 * Trade page template v2, taste pass (Dec 8). Display face (Barlow Condensed 800) comes from
 * the marketing shell as --tv2-display. One visual per section, no captions on pictures
 * (the footer carries one disclosure line), one primary action worded the same everywhere,
 * at most two eyebrow labels, and the FAQ and example calls collapsed.
 */

const PHONE_DISPLAY = '(727) 594-5690'
const PHONE_TEL = '+17275945690'
const PROMISE = 'Missed and after-hours calls answered, written up, and sent to you. Live in 72 business hours after intake and access.'

type Where = 'hero' | 'mid' | 'offer' | 'closer'

function Ctas({ where, onLight }: { where: Where; onLight?: boolean }) {
  return (
    <div className={`${s.ctaRow} ${onLight ? s.onLight : ''}`} data-tv2-cta={where}>
      <Link className={s.btnPrimary} href="/book">
        Fix My Leaks
      </Link>
      <Link className={s.btnSecondary} href="/assessment">
        Get my Job Leak Score
      </Link>
      {where === 'hero' || where === 'offer' ? (
        <span className={s.ctaSub}>Fix My Leaks is a 15-minute call with Jason, no obligation.</span>
      ) : null}
    </div>
  )
}

function WriteUp({
  time,
  label,
  rows,
  className,
}: {
  time: string
  label: string
  rows: [string, string][]
  className?: string
}) {
  return (
    <div className={`${s.writeUp} ${className ?? ''}`}>
      <div className={s.writeTop}>
        <span className={s.writeStatus}>
          <span className={s.dot} aria-hidden />
          {label}
        </span>
        <span className={`${s.mono} ${s.writeTime}`}>{time}</span>
      </div>
      <dl className={s.writeRows}>
        {rows.map(([k, v]) => (
          <Fragment key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </Fragment>
        ))}
      </dl>
    </div>
  )
}

function Hero({ trade }: { trade: TradeV2 }) {
  const long = trade.h1.length > 40
  return (
    <section className={`${s.dark} ${s.hero}`} aria-labelledby="tv2-h1">
      <div className={`${s.wrap} ${s.heroGrid}`}>
        <div className={s.heroCopy}>
          <nav className={s.crumbs} aria-label="Breadcrumb">
            <Link href="/" prefetch={false}>
              Home
            </Link>
            <span aria-hidden> / </span>
            <Link href="/for">Trades</Link>
            <span aria-hidden> / </span>
            <span aria-current="page">{trade.name}</span>
          </nav>
          <h1 id="tv2-h1" className={`${s.display} ${long ? s.h1Long : ''}`}>
            {trade.h1}
          </h1>
          <p className={s.hook}>{trade.hook}</p>
          <p className={s.promise}>{PROMISE}</p>
          <Ctas where="hero" />
          <p className={s.heroPrice}>
            Ghost System $4,997 one time, month 1 of Ghost Care included. Then $497/mo, no contract.{' '}
            <Link href="/pricing">See pricing</Link>
          </p>
        </div>
        <div className={s.heroMedia}>
          <div className={`${s.photo} ${s.heroPhoto}`}>
            <Image
              src={trade.hero.src}
              alt={trade.hero.alt}
              fill
              sizes="(max-width: 900px) 100vw, 520px"
              loading="eager"
              fetchPriority="high"
              style={{ objectPosition: trade.hero.position ?? '50% 40%' }}
            />
          </div>
          <WriteUp
            className={s.heroCard}
            time={trade.sampleCall.time}
            label={trade.sampleCall.label}
            rows={trade.sampleCall.rows}
          />
        </div>
      </div>
    </section>
  )
}

const FLOW = [
  ['A homeowner calls', 'You are on a job and cannot pick up, or it is after hours.'],
  ['The Ghost answers', 'On your line, in plain words, every time you miss it.'],
  ['It writes up the job', 'Name, number, address and what is wrong, in one short write-up.'],
  ['You get the write-up', 'Your lead manager gets it by text, Slack, email or CRM alert.'],
] as const

function Answer({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec} aria-labelledby="tv2-answer">
      <div className={`${s.wrap} ${s.split}`}>
        <div>
          <p className={s.eyebrow}>How it works</p>
          <h2 id="tv2-answer" className={s.display}>
            {trade.answerQuestion}
          </h2>
          <p className={s.body}>{trade.answer}</p>
          <p className={s.body}>{trade.lede}</p>
        </div>
        <ol className={s.flow} aria-label="What happens to a missed call">
          {FLOW.map(([title, body], i) => (
            <li key={title}>
              <span className={`${s.mono} ${s.flowNum}`} aria-hidden>
                {i + 1}
              </span>
              <div>
                <h3 className={s.h3}>{title}</h3>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Leaks({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.plate} ${s.sec}`} aria-labelledby="tv2-leaks">
      <div className={`${s.wrap} ${s.split} ${s.splitMediaFirst}`}>
        <div className={`${s.photo} ${s.r43} ${s.zoom}`}>
          <Image
            src={trade.scene.src}
            alt={trade.scene.alt}
            fill
            sizes="(max-width: 900px) 100vw, 560px"
            loading="lazy"
            style={{ objectPosition: trade.scene.position ?? '50% 40%' }}
          />
        </div>
        <div>
          <h2 id="tv2-leaks" className={s.display}>
            {trade.leaksHeading}
          </h2>
          <ul className={s.leakList}>
            {trade.leaks.map((l, i) => (
              <li key={l}>
                <span className={`${s.mono} ${s.leakNum}`} aria-hidden>
                  {String(i + 1).padStart(2, '0')}
                </span>
                {l}
              </li>
            ))}
          </ul>
          <p className={s.note}>{trade.leaksNote}</p>
        </div>
      </div>
    </section>
  )
}

function Calls({ trade }: { trade: TradeV2 }) {
  const types = orderedCallTypes(trade)
  return (
    <section className={s.sec} aria-labelledby="tv2-calls">
      <div className={s.wrap}>
        <h2 id="tv2-calls" className={`${s.display} ${s.secTitle}`}>
          {trade.name} call types
        </h2>
        <div className={s.split}>
          <div className={s.typeRows}>
            {types.map((c) => (
              <div key={c.kind} className={s.typeRow}>
                <h3 className={s.h3}>{c.kind}</h3>
                <p className={s.typeEx}>{c.examples}</p>
                <p>{c.ghost}</p>
              </div>
            ))}
          </div>
          <div className={s.askCard}>
            <h3 className={s.h3}>What the Ghost asks</h3>
            <ol className={s.askList}>
              {trade.asks.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
            <p className={s.askIntro}>{trade.asksIntro}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function FollowUp({ trade }: { trade: TradeV2 }) {
  const est = trade.callTypes.find((c) => c.kind === 'Estimate')
  return (
    <section className={`${s.sec} ${s.sand}`} aria-labelledby="tv2-followup">
      <div className={`${s.wrap} ${s.split}`}>
        <div>
          <h2 id="tv2-followup" className={s.display}>
            {trade.estimate.heading}
          </h2>
          {trade.estimate.body.map((p) => (
            <p key={p} className={s.body}>
              {p}
            </p>
          ))}
          <h3 className={`${s.h3} ${s.subHead}`}>{trade.season.heading}</h3>
          <p className={s.body}>{trade.season.body.join(' ')}</p>
        </div>
        <WriteUp
          className={s.sideCard}
          time="8:15 AM"
          label="Estimate request"
          rows={[
            ['Project', (est?.examples ?? 'Estimate request').replace(/\.$/, '')],
            ['Details', 'Written up from what the homeowner said'],
            ['Sent to', 'Your lead manager, by text'],
            ['Follow-up', 'Set, so the quote does not go cold'],
          ]}
        />
      </div>
    </section>
  )
}

function Offer({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.dark} ${s.sec}`} aria-labelledby="tv2-offer">
      <div className={`${s.wrap} ${s.split}`}>
        <div>
          <p className={s.eyebrow}>Pricing</p>
          <h2 id="tv2-offer" className={s.display}>
            Ghost System and Ghost Care
          </h2>
          <ul className={s.getList}>
            {trade.getCards.map((c) => (
              <li key={c.title}>
                <h3 className={s.h3}>{c.title}</h3>
                <p>{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.priceCard}>
          <div className={s.priceRow}>
            <div>
              <h3 className={s.h3}>Ghost System</h3>
              <p className={s.priceSub}>Website, phone agent and Google profile, set up for you</p>
            </div>
            <div className={`${s.mono} ${s.price}`}>
              $4,997<small> one time</small>
            </div>
          </div>
          <div className={s.priceRow}>
            <div>
              <h3 className={s.h3}>Ghost Care</h3>
              <p className={s.priceSub}>Month 1 included, then monthly, no contract</p>
            </div>
            <div className={`${s.mono} ${s.price}`}>
              $497<small>/mo</small>
            </div>
          </div>
          <p className={s.priceNote}>Or $4,970/yr for Ghost Care. Live in 72 business hours after intake and access.</p>
          <Ctas where="offer" />
        </div>
      </div>
    </section>
  )
}

function ExampleCards({ trade }: { trade: TradeV2 }) {
  return (
    <div className={s.exCards}>
      {trade.examples.map((e) => (
        <div key={e.when + e.call} className={s.exCard}>
          <p className={`${s.mono} ${s.exWhen}`}>{e.when}</p>
          <p className={s.exCall}>{e.call}</p>
          <p className={s.exGhost}>{e.ghost}</p>
        </div>
      ))}
    </div>
  )
}

function Faq({ trade }: { trade: TradeV2 }) {
  return (
    <section className={s.sec} aria-labelledby="tv2-faq">
      <div className={`${s.wrap} ${s.split}`}>
        <div>
          <h2 id="tv2-faq" className={s.display}>
            {trade.name} questions
          </h2>
          <div className={s.faqList}>
            {trade.faqs.map((f) => (
              <details key={f.question} className={s.faq}>
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
              </details>
            ))}
          </div>
        </div>
        <div>
          <h3 className={`${s.h3} ${s.exHead}`}>Example calls</h3>
          <div className={s.exDesk}>
            <ExampleCards trade={trade} />
          </div>
          <details className={s.exPhone}>
            <summary>See three example calls</summary>
            <ExampleCards trade={trade} />
          </details>
        </div>
      </div>
    </section>
  )
}

function MidCta() {
  return (
    <section className={s.midCta} aria-label="Book the call">
      <div className={`${s.wrap} ${s.midInner}`}>
        <p className={s.midLine}>See where your calls leak. A 15-minute call with Jason, no obligation.</p>
        <Ctas where="mid" onLight />
      </div>
    </section>
  )
}

function Closer({ trade }: { trade: TradeV2 }) {
  return (
    <section className={`${s.dark} ${s.closer}`} aria-labelledby="tv2-closer">
      <div className={s.wrap}>
        <h2 id="tv2-closer" className={s.display}>
          {trade.closer}
        </h2>
        <p className={s.closerSub}>Fix My Leaks is a 15-minute call with Jason. You will know where the calls leak and what to fix first.</p>
        <Ctas where="closer" />
        <p className={s.closerSub}>
          Prefer to talk? Call{' '}
          <a className={s.tel} href={`tel:${PHONE_TEL}`}>
            {PHONE_DISPLAY}
          </a>
        </p>
        <nav className={s.chips} aria-label="Related pages">
          {trade.related.map((r) => (
            <Link key={r.href} href={r.href} className={s.chip}>
              {r.label}
            </Link>
          ))}
        </nav>
      </div>
    </section>
  )
}

const SECTIONS: Record<TradeV2Section, (p: { trade: TradeV2 }) => React.ReactNode> = {
  answer: Answer,
  leaks: Leaks,
  calls: Calls,
  followup: FollowUp,
  offer: Offer,
  faq: Faq,
}

export function TradePageV2({ trade }: { trade: TradeV2 }) {
  return (
    <div className={s.root} data-template="trade-v2" data-mode={trade.mode}>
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
