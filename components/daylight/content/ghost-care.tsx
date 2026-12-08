import { DaylightCtas } from '@/components/daylight/ctas'
import { GHOST_CARE_FAQS } from '@/lib/seo/faqs'

const REPORT_ROWS: [string, string][] = [
  ['Phone agent', 'Missed and after-hours calls answered, written up and sent'],
  ['Write-ups', 'Each call listed with what the Ghost asked'],
  ['Google profile', 'Checked, with any fixes listed'],
  ['Next month', 'The leaks to close next, in plain words'],
]

/** What the monthly leak report covers. An illustration of the layout, not a client report. */
function ReportCard() {
  return (
    <div className="card" style={{ maxWidth: 460, justifySelf: 'end', width: '100%' }}>
      <h2 style={{ fontSize: 20, lineHeight: 1.3, margin: 0 }}>Monthly leak report</h2>
      <p className="cap" style={{ marginTop: 6 }}>What the report covers each month</p>
      <dl style={{ margin: '16px 0 0', display: 'grid', gap: 0 }}>
        {REPORT_ROWS.map(([k, v]) => (
          <div
            key={k}
            style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: 12, padding: '12px 0', borderTop: 'var(--sg-border-hairline)' }}
          >
            <dt style={{ fontWeight: 600, color: 'var(--sg-ink)' }}>{k}</dt>
            <dd style={{ margin: 0, color: 'var(--sg-ink-2)' }}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function GhostCareContent() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <a href="/">Home</a> / Ghost Care
          </div>
          <div className="grid2" style={{ alignItems: 'center' }}>
          <div>
          <div className="eyebrow" style={{ marginTop: 18 }}>
            Monthly · Ghost Care
          </div>
          <h1>Ghost Care keeps the leaks closed every month.</h1>
          <p className="lede">
            $497/mo or $4,970/yr. No contract. The voice agent answers missed and after-hours calls
            and hands off by message to your lead manager. Your Google profile stays managed. You
            get a monthly leak report. Buy it on its own. Ghost System is not required.
          </p>
          <div style={{ marginTop: 32 }}>
            <DaylightCtas />
            <div className="tert" style={{ marginTop: 12 }}>
              Need the install first? <a href="/ghost-system">Ghost System is $4,997</a>, and month 1
              of Ghost Care is included.
            </div>
          </div>
          </div>
          <ReportCard />
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="grid2" style={{ alignItems: 'stretch' }}>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="eyebrow">Monthly</div>
              <div className="price">$497</div>
              <h3>Ghost Care, month to month</h3>
              <p>No contract. Cancel any month. No setup fee.</p>
              <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                <DaylightCtas size="m" />
              </div>
            </div>
            <div className="card-sand" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="eyebrow">Year upfront</div>
              <div className="price">$4,970</div>
              <h3>Same Ghost Care, paid once</h3>
              <p>Two months free versus paying monthly. Coverage runs through the year you paid for.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-sand">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">What you get</div>
            <h2>Kept live after the install, or on the tools you already have.</h2>
          </div>
          <div className="grid2">
            {[
              'Voice agent stays live. It answers missed and after-hours calls, then hands off by message to your lead manager.',
              'Google Business Profile management: categories, services, photos, review path.',
              'Ongoing leak monitoring so voicemail does not quietly come back.',
              'A monthly leak report you can read in one sitting.',
            ].map((line) => (
              <div key={line} className="card">
                <p>{line}</p>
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
                <div className="eyebrow">Optional add-on</div>
                <h2>Priority, $97/mo.</h2>
              </div>
              <p className="answer">
                1-hour response during business hours. It sits on top of Ghost Care. It is not a
                standalone plan.
              </p>
            </div>
            <div className="card-sand">
              <h3>After Ghost System</h3>
              <p>
                Ghost System is $4,997 one time. Month 1 of Ghost Care is included. Live in 72
                business hours of intake and access, or we work free until it is. Then Ghost Care is
                $497/mo or $4,970/yr if you keep it.
              </p>
              <p className="tert" style={{ marginTop: 12 }}>
                <a href="/ghost-system">Ghost System</a>
                {' · '}
                <a href="/pricing">Pricing</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Straight answers</div>
            <h2>Ghost Care questions.</h2>
          </div>
          <div className="faq">
            {GHOST_CARE_FAQS.map((item) => (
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
          <h2 style={{ margin: '0 auto 18px' }}>Keep the phones answered.</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Fifteen minutes with Jason. No contract on Ghost Care.
          </p>
          <DaylightCtas align="center" />
        </div>
      </section>
    </>
  )
}
