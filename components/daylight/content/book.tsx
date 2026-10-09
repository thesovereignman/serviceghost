import { BookingEmbed } from '@/components/daylight/booking-embed'
import type { BookingPrefill } from '@/lib/marketing/booking'

export function BookCopy({ prefill }: { prefill?: BookingPrefill }) {
  return (
    <>
      <section className="phero"><div className="wrap"><div className="split" style={{alignItems: "start", gridTemplateColumns: ".9fr 1.1fr"}}><div>
      <div className="crumbs"><a href="/">Home</a> / Book</div><div className="eyebrow" style={{marginTop: "18px"}}>Free call · 15 minutes</div><h1>Fix My Leaks with Jason</h1>
      <p className="lede">15 minutes, no obligation. Jason shows you where the jobs are leaking and what to fix first.</p>
      <div className="card" style={{marginTop: "28px"}}><h3>Have these three answers ready</h3><ul className="check"><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Your trade</span></li><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>About how many calls you get a month</span></li><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>What you spend on leads or ads</span></li></ul></div>
      <div className="card-sand" style={{marginTop: "16px"}}><h3>You'll leave with</h3><ul className="check"><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Where your calls leak today</span></li><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>What to fix first, in plain words</span></li><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Whether Ghost System or Ghost Care fits, or neither</span></li><li><svg className="ic" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg><span>Whether Ghost System or Ghost Care fits, and the 72-hour promise</span></li></ul></div>
      <p className="cap" style={{marginTop: "14px"}}>You talk to Jason Rashidnia, the founder. No contracts on Ghost Care.</p>
      <p style={{marginTop: "20px"}}>Prefer to talk now? Call <a href="tel:+17744467821" style={{textDecoration: "underline"}}>(774) 446-7821</a></p>
      <p className="tert" style={{marginTop: "10px"}}>Not ready? <a href="/assessment">Get my Job Leak Score</a> (free) or <a href="/assessment#full-report">get the $97 full report</a>, credited toward Ghost System within 30 days.</p></div>
      <div><BookingEmbed prefill={prefill} /></div></div></div></section>
    </>
  )
}
