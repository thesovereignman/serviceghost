import Image from 'next/image'
import Script from 'next/script'
import { ArrowDown, ArrowRight, ArrowUpRight, Check, FileText, MessageSquareText, PhoneCall } from 'lucide-react'
import { EpicLandingView } from '@/components/epic/actions'
import { pageMetadata } from '@/lib/seo/metadata'
import { SCORECARD_DELIVERY_TIMING } from '@/lib/leads/scorecard-copy'

const meta = pageMetadata({
  title: 'Free Job Leak Scorecard + EPIC Listener Bonus | Service Ghost',
  description: 'Find where potential jobs are slipping away. Get a free Job Leak Scorecard plus the 5-Minute Job Capture Kit for contractors and local-service businesses.',
  path: '/epic', noIndex: true, noIndexFollow: true, absolute: true,
})
export const metadata = {
  ...meta,
  openGraph: { ...meta.openGraph, title: 'Free Job Leak Scorecard + EPIC Listener Bonus', description: 'Find the jobs your business may be losing and get practical scripts you can use today.' },
  twitter: { ...meta.twitter, title: 'Free Job Leak Scorecard + EPIC Listener Bonus', description: 'Find the jobs your business may be losing and get practical scripts you can use today.' },
}

const trades = ['Roofing', 'HVAC', 'Plumbing', 'Electrical', 'Restoration', 'Garage Doors', 'Pest Control', 'Tree Service', 'Landscaping', 'Concrete', 'Remodeling', 'More Local Trades']
const faqs = [
  ['What is a Job Leak Scorecard?', 'A review of the gaps that make it harder for customers to contact you, request work, or receive a timely follow-up. Your free scorecard includes your score and the three leaks most worth addressing first.'],
  ['Is this an SEO audit?', 'No. It focuses on how potential jobs move—or fail to move—from your website and contact paths into a real conversation with your business.'],
  ['What is the EPIC listener bonus?', 'The 5-Minute Job Capture Kit is a concise set of copy-and-paste missed-call, voicemail, and estimate-follow-up scripts, plus a self-audit you can run today.'],
  ['Do I need to book a sales call?', 'No. The free scorecard and listener bonus do not require a call. If you later want help implementing the fixes, you may choose to book one.'],
  ['Who is this for?', 'It is designed for contractors and local-service companies that receive calls, website inquiries, estimates, or after-hours requests.'],
  ['When will I receive the scorecard?', `The scorecard lands in ${SCORECARD_DELIVERY_TIMING}. Your listener bonus is ready immediately after you submit.`],
]

export default function EpicPage() {
  return (
    <main id="main-content">
      <EpicLandingView />
      <section className="epic-hero">
        <div className="wrap epic-hero-grid">
          <div className="epic-hero-copy">
            <a className="epic-podcast-partner" href="https://www.epicbegins.com/" target="_blank" rel="noopener noreferrer">
              {/* Official artwork from epicbegins.com: zandersprague.com/wp-content/uploads/2023/10/Epic-Logo-1.png */}
              <Image className="epic-podcast-logo" src="/brand/epic/epic-podcast.png" alt="" width={918} height={918} sizes="(max-width: 680px) 72px, 88px" />
              <span className="epic-podcast-copy">
                <span className="epic-podcast-kicker">For listeners of</span>
                <span className="epic-podcast-name">EPIC Begins With 1 Step Forward</span>
                <span className="epic-podcast-link">Explore the podcast <ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></span>
              </span>
            </a>
            <p className="eyebrow">A free listener offer from Jason Rashidnia</p>
            <h1>Find the jobs <em>leaking out</em> of your business.</h1>
            <p className="lede">Get a free Job Leak Scorecard plus the 5-Minute Job Capture Kit—copy-and-paste scripts you can use today to recover missed calls and follow up on estimates.</p>
            <ul className="epic-benefits">
              <li><Check size={18} aria-hidden="true" /> See the three job leaks to fix first</li>
              <li><Check size={18} aria-hidden="true" /> Get practical scripts immediately</li>
              <li><Check size={18} aria-hidden="true" /> No required sales call</li>
            </ul>
            <a className="epic-mobile-jump epic-text-link" href="#scorecard-form">Get my scorecard + bonus <ArrowDown size={16} aria-hidden="true" /></a>
            <div className="epic-hero-note"><span className="epic-rule" /><p>A good contractor should not lose work<br className="epic-desktop-break" /> because they were busy doing the work.</p></div>
          </div>
          <div className="epic-form-panel" id="scorecard-form">
            <div className="epic-form-heading"><span className="eyebrow">Your next useful step</span><h2>Find your first leak.</h2><p>Free scorecard. Practical scripts. Yours to keep.</p></div>
            <div className="epic-form-embed">
              <Script
                src="https://go.companyarc.com/embed.js"
                data-team="companyarc"
                strategy="afterInteractive"
              />
              <div data-talk-form="are-we-a-fit" />
            </div>
          </div>
        </div>
      </section>

      <section className="epic-bonus-strip band-sand" aria-labelledby="bonus-heading"><div className="wrap"><span className="epic-bonus-icon"><MessageSquareText size={26} aria-hidden="true" /></span><div><h2 id="bonus-heading">EPIC listener bonus: Take one useful step today.</h2><p>Your 5-Minute Job Capture Kit includes a missed-call reply, an after-hours voicemail, an estimate follow-up sequence, and a self-audit.</p></div><span className="epic-bonus-stamp">Ready after<br /><strong>you submit</strong></span></div></section>

      <section className="epic-section"><div className="wrap"><div className="epic-section-heading"><p className="eyebrow">Useful before promotional</p><h2>Two useful tools.<br />One simple form.</h2></div><div className="epic-tools-grid">
        <article className="epic-tool"><span className="epic-number">01 / FIND THE LEAK</span><FileText size={28} aria-hidden="true" /><h3>Your Job Leak Scorecard</h3><p>See how customers find, contact, and request work from your business. You receive your score and the three highest-leverage leaks to address first—not a generic SEO report.</p><span className="epic-tool-note">In your inbox in {SCORECARD_DELIVERY_TIMING}</span></article>
        <article className="epic-tool"><span className="epic-number">02 / TAKE ACTION</span><MessageSquareText size={28} aria-hidden="true" /><h3>Your 5-Minute Job Capture Kit</h3><p>Use the scripts immediately while your scorecard is being prepared. Copy them, adapt them to your business, and make it easier for a potential customer to get a response.</p><span className="epic-tool-note">Ready immediately after submission</span></article>
        <article className="epic-tool epic-tool-optional"><span className="epic-number">03 / ONLY IF YOU WANT</span><PhoneCall size={28} aria-hidden="true" /><h3>Your next step, if you want help</h3><p>The free scorecard is yours whether or not you hire Service Ghost. If you want help fixing the leaks, you can choose to book a short call after you receive the value you requested.</p><span className="epic-tool-note">Your choice. No required call.</span></article>
      </div></div></section>

      <section className="epic-one-step band-ink"><div className="wrap epic-step-grid"><div><p className="eyebrow">Take one step forward</p><h2>Call your own business <em>after hours.</em></h2></div><div><p className="lede">What happens next? Does somebody answer? Does the call reach a clear voicemail? Can the customer text? Does your mobile form work? How long does a reply take?</p><p className="epic-step-last">That one test may show you where the next job is being lost.</p></div></div></section>

      <section className="epic-section"><div className="wrap"><div className="epic-section-heading"><p className="eyebrow">A simple plan</p><h2>See what to fix first.</h2></div><ol className="epic-process">
        <li><span>1</span><div><h3>Send your website</h3><p>Tell us about your business using the form above. No required discovery call.</p></div></li>
        <li><span>2</span><div><h3>Open your listener bonus</h3><p>Get the 5-Minute Job Capture Kit immediately after submitting.</p></div></li>
        <li><span>3</span><div><h3>Receive your scorecard</h3><p>Your Job Leak Score and top three leaks land in your inbox in {SCORECARD_DELIVERY_TIMING}.</p></div></li>
      </ol></div></section>

      <section className="epic-section epic-trades band-sand"><div className="wrap"><p className="eyebrow">For the people doing the work</p><h2>Built for businesses whose hands are full when the phone rings.</h2><div className="chips">{trades.map(trade => <span className="chip" key={trade}>{trade}</span>)}</div><p className="lede">If your team serves homes or buildings, the same leaks appear again and again: missed calls, after-hours requests, mobile form friction, and estimates that never receive a follow-up.</p></div></section>

      <section className="epic-section"><div className="wrap epic-founder"><div className="epic-founder-photo"><Image src="/brand/jason-rashidnia.png" alt="Jason Rashidnia, founder of Service Ghost" width={480} height={600} sizes="(max-width: 680px) 240px, 360px" /><span className="cap">Jason Rashidnia · Founder, Service Ghost</span></div><div><p className="eyebrow">From the conversation to your business</p><h2>More control.<br />More time for your work.</h2><p className="lede">Jason Rashidnia is the founder of Service Ghost. He builds systems that help business owners protect their customer relationships, time, and independence.</p><blockquote>“You may not need more leads. You may need to stop losing the ones you already have.”</blockquote><p>AI should give local business owners more control—not replace the people doing the work.</p></div></div></section>

      <section className="epic-section epic-faq-section"><div className="wrap epic-faq-grid"><div><p className="eyebrow">Straight answers</p><h2>Before you take<br />the first step.</h2></div><div className="faq">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}<details><summary>What happens to my information?</summary><p>It is used to prepare and deliver your requested scorecard and bonus under our <a href="/privacy" className="epic-inline-link">Privacy Policy</a>. Submitting does not subscribe you to marketing email or SMS.</p></details></div></div></section>

      <section className="epic-final band-sand"><div className="wrap"><p className="eyebrow">EPIC listener offer</p><h2>Take one step forward:<br /><em>find the first leak.</em></h2><a href="#scorecard-form" className="btn btn-l btn-primary">Get My Free Scorecard + Bonus Kit <ArrowRight size={18} aria-hidden="true" /></a><p>Start with the opportunities you already earned.</p></div></section>
    </main>
  )
}
