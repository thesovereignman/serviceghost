import { ContactForm } from '@/components/marketing/contact-form'
import { DaylightCtas } from '@/components/daylight/ctas'

export function ContactContent() {
  return (
    <>
      <section className="phero">
        <div className="wrap">
          <div className="split" style={{ alignItems: 'start' }}>
            <div>
              <div className="crumbs">
                <a href="/">Home</a> / Contact
              </div>
              <div className="eyebrow" style={{ marginTop: 18 }}>
                Contact
              </div>
              <h1>Talk to Service Ghost.</h1>
              <p className="lede">
                You are the contractor. The problem is missed and after-hours calls dying in
                voicemail. Jason Rashidnia is the founder who installs the fix.
              </p>
              <p style={{ marginTop: 16, maxWidth: '46ch' }}>
                Prefer a calendar? Book the free 15-minute call. Prefer the free scorecard first?
                Send your site. Or write here and we reply from hello@serviceghost.ai.
              </p>
              <div style={{ marginTop: 32 }}>
                <DaylightCtas />
              </div>
            </div>
            <div>
              <div className="form">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
