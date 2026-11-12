import { ArrowRight, Check, FileText, Printer } from 'lucide-react'
import { EpicBookingLink, EpicRewardLink } from '@/components/epic/actions'
import { pageMetadata } from '@/lib/seo/metadata'
import { SCORECARD_DELIVERY_TIMING } from '@/lib/leads/scorecard-copy'

export const metadata = pageMetadata({
  title: 'Your EPIC Listener Bonus | Service Ghost',
  description: 'Open your 5-Minute Job Capture Kit: practical scripts and a self-audit for your next useful step.',
  path: '/epic/thanks', noIndex: true, noIndexFollow: true, absolute: true,
})

export default function EpicThanksPage() {
  return (
    <main id="main-content" className="epic-thanks wrap">
      <div className="epic-success-mark"><Check size={27} aria-hidden="true" /></div>
      <p className="eyebrow">Your EPIC listener bonus</p>
      <h1>Your first step is done.</h1>
      <p className="lede">Your scorecard request is in. Your Job Leak Score and top three leaks will arrive at the address you provided in {SCORECARD_DELIVERY_TIMING}.</p>
      <section className="epic-reward-card" aria-labelledby="reward-title">
        <div className="epic-reward-art" aria-hidden="true"><FileText size={48} strokeWidth={1.2} /><span>5 MINUTES.<br />ONE USEFUL STEP.</span></div>
        <div><p className="eyebrow">Ready right now</p><h2 id="reward-title">Your 5-Minute Job Capture Kit is ready.</h2><p>Missed-call reply. After-hours voicemail. Estimate follow-up. A five-point self-audit.</p><div className="epic-reward-actions"><EpicRewardLink className="btn btn-l btn-primary">Open My Job Capture Kit <ArrowRight size={18} aria-hidden="true" /></EpicRewardLink><EpicRewardLink print className="epic-text-link"><Printer size={17} aria-hidden="true" /> Download or Print</EpicRewardLink></div></div>
      </section>
      <p className="epic-wait-note">While you wait, call your own business after hours and experience what a new customer experiences.</p>
      <section className="epic-optional-booking"><p className="eyebrow">Optional next step</p><h2>Want help fixing the leaks?</h2><p>Your kit and free scorecard are yours either way. If you want a hand with the fixes, you can choose a time to talk.</p><EpicBookingLink /></section>
    </main>
  )
}
