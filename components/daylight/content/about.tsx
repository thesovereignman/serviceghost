import { DaylightCtas } from '@/components/daylight/ctas'

export function AboutContent() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'center' }}>
            <div>
              <div className="crumbs">
                <a href="/">Home</a> / About
              </div>
              <div className="eyebrow" style={{ marginTop: 18 }}>
                About · Jason Rashidnia
              </div>
              <h1>Built by an operator who hates a ringing phone nobody answers.</h1>
              <p className="lede">
                Service Ghost was founded by Jason Rashidnia. Contractors lose jobs when they are on
                a roof, in an attic, or under a sink. The guide here is a founder who installs the
                system, not an agency that sells a retainer.
              </p>
              <p style={{ marginTop: 16, maxWidth: '54ch' }}>
                More about the founder, current work, and writing:{' '}
                <a href="https://jasonrashidnia.com" rel="me" className="tap-row">
                  jasonrashidnia.com
                </a>
                .
              </p>
              <div style={{ marginTop: 32 }}>
                <DaylightCtas />
              </div>
            </div>
            <div>
              <div className="ph r45">
                <img
                  src="/brand/jason-rashidnia.webp"
                  alt="Jason Rashidnia, founder of Service Ghost"
                  style={{ objectPosition: 'center top' }}
                />
                <span className="tag">Jason Rashidnia · founder</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-sand tight">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">The problem</div>
            <h2>Service businesses get sold two bad options.</h2>
          </div>
          <div className="grid2">
            <div className="card">
              <h3>A fat retainer</h3>
              <p>
                A few thousand a month for ads, content, and reports. You still miss the call. The
                site still leaks.
              </p>
            </div>
            <div className="card">
              <h3>A pile of tools</h3>
              <p>
                You buy the software, then nobody has time to run it. The phone still goes to
                voicemail after hours.
              </p>
            </div>
          </div>
          <p className="answer" style={{ marginTop: 28 }}>
            The middle is a system you own: missed and after-hours calls answered, written up, and
            sent to your lead manager, plus a live capture site. You stay on the tools.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">The plan</div>
            <h2>Three steps. Two prices.</h2>
          </div>
          <div className="steps">
            <div className="step">
              <span className="n">1</span>
              <h3>See the leaks</h3>
              <p>Free Job Leak Scorecard, or a 15-minute call. No obligation.</p>
            </div>
            <div className="step">
              <span className="n">2</span>
              <h3>Install Ghost System</h3>
              <p>
                $4,997. Website you own, phone agent, Google profile cleanup. Month 1 of Ghost Care
                included. Live in 72 business hours, or we work free until it is.
              </p>
            </div>
            <div className="step">
              <span className="n">3</span>
              <h3>Keep it with Ghost Care</h3>
              <p>$497/mo or $4,970/yr. No contract. Cancel any month.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="grid2">
            <div className="card">
              <div className="eyebrow">Who this is for</div>
              <h3>Owners across the US</h3>
              <p>
                High-ticket trades and home services: roofing, HVAC, plumbing, electrical, and
                adjacent work. If missed calls and a weak mobile site cost you jobs, this is the
                install.
              </p>
            </div>
            <div className="card-sand">
              <div className="eyebrow">What I will not do</div>
              <h3>Touch your ad budget or promise a number</h3>
              <p>
                If ads are what you need, I will say so and point you at someone who does them
                well. Nobody can honestly promise you revenue. Contact:{' '}
                <a href="mailto:hello@serviceghost.ai">hello@serviceghost.ai</a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-ink">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 auto 18px' }}>Want the leaks closed?</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Fifteen minutes with Jason Rashidnia. You will know where the calls leak and what to
            fix first.
          </p>
          <DaylightCtas align="center" />
        </div>
      </section>
    </>
  )
}
