import { DaylightCtas } from '@/components/daylight/ctas'
import { VslPlayer } from '@/components/marketing/vsl-player'

export function VslContent() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="crumbs">
            <a href="/">Home</a> / Film
          </div>
          <div className="eyebrow" style={{ marginTop: 18 }}>
            A film · Ghost System
          </div>
          <h1>The money call comes when your hands are full.</h1>
          <p className="lede">
            You are on a job. The phone rings. Voicemail takes it, or nobody writes it up. Watch the
            film, then get the free scorecard or book 15 minutes with Jason Rashidnia.
          </p>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <VslPlayer />
        </div>
      </section>

      <section className="sec band-sand">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">The offer</div>
            <h2>Two prices. A 72-hour clock.</h2>
          </div>
          <div className="grid2">
            <div className="card">
              <h3>Ghost System · $4,997</h3>
              <p>
                A website you own, a phone agent that answers missed and after-hours calls and hands
                off by message to your lead manager, and Google profile cleanup. Month 1 of Ghost
                Care included. Live in 72 business hours, or we work free until it is.
              </p>
            </div>
            <div className="card">
              <h3>Ghost Care · $497/mo or $4,970/yr</h3>
              <p>No contract. Cancel any month. Keeps the agent live, the profile managed, and the leaks in a monthly report.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Asked, briefly</div>
            <h2>After the film.</h2>
          </div>
          <div className="faq">
            <details>
              <summary>What does it cost after?</summary>
              <p>
                Ghost System is $4,997 one time. Ghost Care is $497 a month or $4,970/yr, cancel any
                month. Ad budgets stay yours.
              </p>
            </details>
            <details>
              <summary>How much of my time does it take?</summary>
              <p>
                Book the free 15-minute call with Jason and leave with a clear install plan. Minutes,
                not a pitch deck.
              </p>
            </details>
            <details>
              <summary>Does the Ghost book jobs?</summary>
              <p>
                No. It answers missed and after-hours calls, writes them up, and sends them to your
                lead manager.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="sec band-ink">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 auto 18px' }}>Ready to fix the leaks?</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Fifteen minutes, no obligation. Or start with the free scorecard.
          </p>
          <DaylightCtas align="center" />
        </div>
      </section>
    </>
  )
}
