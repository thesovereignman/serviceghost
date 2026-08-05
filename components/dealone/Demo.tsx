import type { CSSProperties } from 'react'
import CaptureForm from './CaptureForm'

type BuyerRow = { label: string; value: string; signal?: boolean }

function BuyerCard({
  num,
  name,
  rows,
  draft,
}: {
  num: number
  name: string
  rows: BuyerRow[]
  draft?: { subject: string; body: string }
}) {
  return (
    <article className="buyer-card">
      <header className="buyer-head">
        <span className="buyer-num">Buyer {num}</span>
        <p className="buyer-name">{name}</p>
      </header>
      <dl className="buyer-rows">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className={row.signal ? 'is-signal' : undefined}>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
      {draft && (
        <div className="draft">
          <p className="draft-label">Outreach draft (in your voice)</p>
          <div className="draft-box">
            <p className="draft-subject">Subject: {draft.subject}</p>
            <p className="draft-body">{draft.body}</p>
          </div>
        </div>
      )}
    </article>
  )
}

export default function Demo() {
  return (
    <section className="demo" aria-label="A real Buyer Scan, start to finish">
      <div className="container">
        <p className="demo-intro reveal">
          Here&rsquo;s a real scan, start to finish — this is what lands in your inbox.
        </p>
        <div className="demo-card reveal" style={{ '--d': '60ms' } as CSSProperties}>
          <div className="demo-grid">
            <div className="demo-panel">
              <p className="overline">What you paste</p>
              <div className="paste-box">
                <p>
                  PagePulse — uptime and speed monitoring for freelance web designers who maintain
                  client sites. Alerts you before the client notices the site is down or slow.
                  $29/mo flat. Launched 6 weeks ago. Zero customers.
                </p>
              </div>
            </div>
            <div className="demo-panel">
              <p className="overline">What you get back</p>
              <div className="scan-report">
                <h3>Buyer Scan: PagePulse</h3>
                <BuyerCard
                  num={1}
                  name="The burned freelancer"
                  rows={[
                    {
                      label: 'Signal',
                      signal: true,
                      value:
                        'Left a review of Pingdom saying “priced for enterprises — I just need to know my clients\' sites are up.”',
                    },
                    {
                      label: 'Where',
                      value:
                        'G2 and Capterra reviews of enterprise monitoring tools, filtered to 1–3 stars.',
                    },
                    {
                      label: 'Why now',
                      value:
                        'Already pays for a tool they resent. Switching is a price cut, not a new expense.',
                    },
                  ]}
                  draft={{
                    subject: 'saw your Pingdom review',
                    body: "Hey — I read your review saying Pingdom feels built for enterprises when you just need to know client sites are up. I built PagePulse for exactly that: uptime and speed alerts for freelancers managing client sites, $29/mo flat. If a client has ever told YOU the site was down, I'd love to show you a 10-minute demo this week. Either way, thanks for writing that review — it's the reason this exists.",
                  }}
                />
                <BuyerCard
                  num={2}
                  name="The embarrassed agency owner"
                  rows={[
                    {
                      label: 'Signal',
                      signal: true,
                      value:
                        'Posted in r/web_design about a client discovering downtime before they did.',
                    },
                    { label: 'Why now', value: 'The pain is public and less than 30 days old.' },
                  ]}
                />
                <BuyerCard
                  num={3}
                  name="The manual workaround"
                  rows={[
                    {
                      label: 'Signal',
                      signal: true,
                      value: 'Job post seeking a VA to “check client websites weekly.”',
                    },
                    { label: 'Why now', value: 'Already budgeting money to solve this by hand.' },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="demo-capture reveal">
          <p className="demo-capture-lead small">
            Get the same scan for your product — free for founding users.
          </p>
          <CaptureForm source="after-demo" center />
        </div>
      </div>
    </section>
  )
}
