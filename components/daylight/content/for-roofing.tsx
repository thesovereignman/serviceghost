import Link from 'next/link'

function Ctas() {
  return (
    <div className="cta">
      <div className="cta-row">
        <div className="cta-primary">
          <a className="btn btn-l btn-primary" href="https://serviceghost.ai/book">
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

export function RoofingContent() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'center' }}>
            <div>
              <div className="crumbs">
                <Link href="/">Home</Link> / <Link href="/for">Trades</Link> / Roofing
              </div>
              <div className="eyebrow" style={{ marginTop: 18 }}>
                Roofing answering service + website
              </div>
              <h1>Roofers: an AI receptionist that catches storm calls you can't.</h1>
              <p className="lede">
                Storm and leak calls answered, written up, and sent to you, a website you own, and a Google
                profile that sends the call to you. Live in 72 business hours, or we work free until it is.
                Weather and insurance windows don't wait for office hours.
              </p>
              <div style={{ marginTop: 32 }}>
                <Ctas />
              </div>
            </div>
            <div style={{ position: 'relative' }}>
              <div className="ph r45">
                <img
                  src="/daylight/img/trades/roofing-hero.jpg"
                  alt="Roofer tied off on a shingle roof driving a coil nailer while his phone rings in a holster on his hip — the missed call an AI receptionist for roofing companies answers"
                  style={{ objectPosition: '50% 50%' }}
                  onError={(e) => {
                    // Fallback to default if roofing image not available yet
                    e.currentTarget.src = '/daylight/img/S1-B.jpg'
                    e.currentTarget.alt = 'Contractor walking a job site with a phone in hand'
                  }}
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
            <h2>Is there an AI receptionist built for roofing companies?</h2>
          </div>
          <p className="answer">
            Yes. Ghost System is an AI receptionist built for roofers: storm and leak calls answered, written up,
            and sent to you, plus a website you own and a Google profile that works. Live in 72 business hours.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Where roofers leak jobs</div>
            <h2>Storm season is when roofing calls go unanswered.</h2>
            <p className="lede">Weather and insurance windows don't wait for office hours.</p>
          </div>
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <ul className="check x">
                <li>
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
                  <span>Storm and leak calls that hit while crews are on a roof</span>
                </li>
                <li>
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
                  <span>After-hours emergency texts that go to voicemail</span>
                </li>
                <li>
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
                  <span>Mobile sites that can't request an inspection from the driveway</span>
                </li>
                <li>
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
                  <span>A Google profile that sends the storm call to the next roofer</span>
                </li>
              </ul>
              <p style={{ marginTop: 20 }}>
                You're nailing down a ridge cap with both hands. The phone buzzes in your holster. By the time you
                finish the course and call back, they've booked someone else. It's not a work ethic problem. It's
                a phone problem.
              </p>
            </div>
            <div>
              <div className="ph r43">
                <img
                  src="/daylight/img/trades/roofing-detail.jpg"
                  alt="Coil roofing nailer on an asphalt shingle course with an unanswered call lit on the roofer's belt"
                  style={{ objectPosition: '50% 40%' }}
                  onError={(e) => {
                    // Fallback to default if roofing detail image not available yet
                    e.currentTarget.src = '/daylight/img/S2-T3.jpg'
                    e.currentTarget.alt = 'Close-up of a contractor at work'
                  }}
                />
                <span className="tag">Illustrative photo</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-sand">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">Call types and urgency</div>
            <h2>Leaks and inspections are different calls.</h2>
          </div>
          <div className="tbl-wrap">
            <table className="tbl stack">
              <thead>
                <tr>
                  <th>Call type</th>
                  <th>Examples</th>
                  <th>What the Ghost does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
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
                        <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
                      </svg>
                      Active leak
                    </span>
                  </td>
                  <td data-l="Examples">Roof leak, water coming in, ceiling stain spreading.</td>
                  <td data-l="What the Ghost does">
                    Answered when you miss it or after hours. Address and problem taken. Details sent to your lead
                    manager by text, Slack, email or CRM alert.
                  </td>
                </tr>
                <tr>
                  <td>
                    <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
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
                        <path d="M4 14.9A7 7 0 1 1 15.9 4M8.5 8.5l.01-.01M10.9 11.1l.01-.01M13.3 13.5l.01-.01M16.1 15.9l-2.9-2.8" />
                      </svg>
                      Storm / hail — no leak
                    </span>
                  </td>
                  <td data-l="Examples">Post-storm inspection, hail claim, insurance adjuster visit.</td>
                  <td data-l="What the Ghost does">
                    Inspection request written up and sent to your lead manager for the next open slot.
                  </td>
                </tr>
                <tr>
                  <td>
                    <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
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
                        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                        <path d="M10 9H8M16 13H8M16 17H8" />
                      </svg>
                      Reroof estimate
                    </span>
                  </td>
                  <td data-l="Examples">Full tear-off, new roof, aged shingles.</td>
                  <td data-l="What the Ghost does">
                    Estimate request written up and followed up so the quote doesn't go cold.
                  </td>
                </tr>
                <tr>
                  <td>
                    <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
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
                        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                      </svg>
                      Gutters / repairs
                    </span>
                  </td>
                  <td data-l="Examples">Gutter cleaning, flashing repair, small patch.</td>
                  <td data-l="What the Ghost does">Service request written up and sent to your lead manager.</td>
                </tr>
                <tr>
                  <td>
                    <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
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
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx={9} cy={7} r={4} />
                        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                      Adjuster / existing customer
                    </span>
                  </td>
                  <td data-l="Examples">Adjuster appointment, existing job question, follow-up.</td>
                  <td data-l="What the Ghost does">
                    Routed to your lead manager or the assigned project contact immediately.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="cap" style={{ marginTop: 12 }}>
            Urgency rules are set with you on the install.
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">What roofers get</div>
            <h2>One install. Four leaks closed.</h2>
          </div>
          <div className="grid2">
            <div className="card">
              <h3>Phone agent on your lines</h3>
              <p style={{ marginTop: 8 }}>
                Missed calls and after-hours calls get answered, written up, and sent to you — your lead manager
                gets the details.
              </p>
            </div>
            <div className="card">
              <h3>A website you own</h3>
              <p style={{ marginTop: 8 }}>
                Built for a homeowner on a phone. Clear call button, service pages, and a booking path. Forms go to
                your CRM.
              </p>
            </div>
            <div className="card">
              <h3>Google Business Profile cleanup</h3>
              <p style={{ marginTop: 8 }}>
                Categories, services, photos and the review path fixed, so "roofer near me" sends the call to you.
              </p>
            </div>
            <div className="card">
              <h3>Estimate follow-up</h3>
              <p style={{ marginTop: 8 }}>
                Reroof and storm quotes get followed up, so they don't sit cold.
              </p>
            </div>
          </div>
          <div style={{ marginTop: 40 }}>
            <Ctas />
          </div>
        </div>
      </section>

      <section className="sec band-sand">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <div className="sec-head">
                <div className="eyebrow">Big-ticket estimates</div>
                <h2>Big-ticket estimates need fast follow-up.</h2>
              </div>
              <div className="prose">
                <p>
                  A reroof is real money. The homeowner usually gets two or three quotes. The roofer who follows
                  up first, and keeps following up, gets a fair shot at the job.
                </p>
                <p>
                  Most shops send the quote and wait. The Ghost follows up for you on a set schedule, answers the
                  easy questions, and sends the follow-up so you can book the second visit or the install date when
                  the homeowner is ready.
                </p>
                <p>You don't chase. You just show up to the jobs that said yes.</p>
              </div>
            </div>
            <div>
              <div className="sec-head">
                <div className="eyebrow">First selling</div>
                <h2>Your Google profile and website do the first selling.</h2>
              </div>
              <div className="prose">
                <p>
                  When a homeowner searches "roofer near me" after a storm, your Google Business Profile is the
                  first thing they see. If it's missing categories, has old photos, or doesn't send them to a clear
                  call button, the job goes to the next name.
                </p>
                <p>
                  Ghost System cleans up your profile: categories, services, photos, and the review path — so Maps
                  sends the call to you. Then the website you own captures the visit request on their phone, not a
                  form that drops before they hit send.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="eyebrow">After hours and storm season</div>
            <h2>How do roofers handle calls during storm season?</h2>
          </div>
          <div className="prose" style={{ maxWidth: 720 }}>
            <p>
              Most roofers lose storm calls to voicemail when crews are on roofs. Ghost System answers those calls,
              writes them up, and sends the details to your lead manager — so storm jobs don't go to the next
              number.
            </p>
            <p>
              {/* [[NEED: sourced roofing missed-call/job-value stat]] */}
              Storm seasons create after-hours demand. A single hailstorm week can bring more calls than you can
              take. Every one that rings out is a homeowner calling the next number on Google.
            </p>
            <p>
              The Ghost answers those calls the same way at 9 PM as at 9 AM. It gets the address and the problem,
              writes up what can wait, and sends what can't to your lead manager.
            </p>
          </div>
        </div>
      </section>

      <section className="sec band-sand">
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
              <p style={{ marginTop: 16 }}>
                Not sure yet? Get your free scorecard first.{' '}
                <a
                  className="btn-text"
                  href="/assessment"
                  style={{ textDecoration: 'underline', textUnderlineOffset: 4 }}
                >
                  Get my Job Leak Score
                </a>
              </p>
              <p className="cap" style={{ marginTop: 20 }}>
                Other trades
              </p>
              <div className="chips" style={{ marginTop: 8 }}>
                <Link className="chip" href="/for/siding">
                  Siding
                </Link>
                <Link className="chip" href="/for/solar">
                  Solar
                </Link>
                <Link className="chip" href="/for/restoration">
                  Restoration
                </Link>
                <Link className="chip" href="/ghost-system">
                  Ghost System
                </Link>
                <Link className="chip" href="/ai-answering-service-for-contractors">
                  AI Answering Service
                </Link>
                <Link className="chip" href="/for">
                  All Trades
                </Link>
              </div>
            </div>
            <div>
              <div className="sec-head">
                <div className="eyebrow">Straight answers</div>
                <h2>Roofing questions.</h2>
              </div>
              <div className="faq">
                <details>
                  <summary>Is there an AI receptionist built for roofing companies?</summary>
                  <p>
                    Yes. Ghost System is an AI receptionist built for roofers: storm and leak calls answered,
                    written up, and sent to you, plus a website you own and a Google profile that works. Live in 72
                    business hours.
                  </p>
                </details>
                <details>
                  <summary>Do roofers need Ghost System or just an answering service?</summary>
                  <p>
                    An answering service takes a message. Ghost System installs a mobile lead-capture website you
                    own plus missed-call and after-hours paths that write the job up and send it to you — so storm
                    and leak jobs don't die in voicemail.
                  </p>
                </details>
                <details>
                  <summary>How fast can a roofing capture site go live?</summary>
                  <p>
                    Ghost System goes live in 72 business hours of intake and access, or we work free until it is.
                  </p>
                </details>
                <details>
                  <summary>How much does a roofing answering service cost?</summary>
                  <p>
                    Ghost System is $4,997 (month 1 of Ghost Care included), live in 72 business hours. Then Ghost
                    Care is $497/mo or $4,970/yr, no contract.
                  </p>
                </details>
                <details>
                  <summary>How do roofers handle calls during storm season?</summary>
                  <p>
                    Most roofers lose storm calls to voicemail when crews are on roofs. Ghost System answers those
                    calls, writes them up, and sends the details to your lead manager — so storm jobs don't go to
                    the next number.
                  </p>
                </details>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec band-ink">
        <div className="wrap" style={{ textAlign: 'center' }}>
          <h2 style={{ margin: '0 auto 18px' }}>Stop losing roofing calls to voicemail.</h2>
          <p className="lede" style={{ margin: '0 auto 32px' }}>
            Fifteen minutes with Jason. You'll know where the calls leak and what to fix first.
          </p>
          <div className="cta center">
            <div className="cta-row">
              <div className="cta-primary">
                <a className="btn btn-l btn-primary" href="https://serviceghost.ai/book">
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
