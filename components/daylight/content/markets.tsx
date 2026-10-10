import Link from 'next/link'
import { DaylightCtas } from '@/components/daylight/ctas'
import { MARKETS, marketsByState } from '@/lib/seo/pseo/markets'

export function MarketsHubContent() {
  const byState = marketsByState()
  const states = Object.keys(byState).sort((a, b) => {
    const order = [
      'Florida',
      'California',
      'Texas',
      'North Carolina',
      'Tennessee',
      'Alabama',
      'Oklahoma',
      'Idaho',
    ]
    return (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b))
  })

  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <a href="/">Home</a> / Markets
          </div>
          <div className="eyebrow" style={{ marginTop: 18 }}>
            Markets · nationwide
          </div>
          <h1>Where does Service Ghost work?</h1>
          <p className="lede">
            Across the US. The leak is the same in every market: missed calls, after-hours calls,
            and a site that cannot send the job to you. These {MARKETS.length} local guides are a
            starting point, not a limit on coverage.
          </p>
          <div style={{ marginTop: 32 }}>
            <DaylightCtas />
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          {states.map((state) => (
            <div key={state} style={{ marginBottom: 40 }}>
              <h2 style={{ fontSize: 32, lineHeight: 1.15, margin: '0 0 16px' }}>{state}</h2>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {byState[state].map((m) => (
                  <li
                    key={m.slug}
                    style={{
                      borderTop: 'var(--sg-border-hairline)',
                      padding: '14px 0',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px 20px',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                    }}
                  >
                    <Link href={`/markets/${m.slug}`} className="tap-row">
                      {m.name}
                    </Link>
                    <span className="cap" style={{ maxWidth: '48ch' }}>
                      {m.growthAngle}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="tert">
            Looking by trade instead? <Link href="/for">Browse trades</Link>
          </p>
        </div>
      </section>

      <section className="sec band-ink">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 auto 18px' }}>Same leak. Same install.</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Ghost System is $4,997. Month 1 of Ghost Care included. Live in 72 business hours, or we
            work free until it is.
          </p>
          <DaylightCtas align="center" />
        </div>
      </section>
    </>
  )
}
