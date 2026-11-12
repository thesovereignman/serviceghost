import Link from 'next/link'
import { ArrowRight, MessageSquareText, Phone, Send } from 'lucide-react'
import { CopyScriptButton, PrintKitButton } from '@/components/epic/actions'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'The 5-Minute Job Capture Kit | Service Ghost',
  description: 'Copy-and-paste missed-call, voicemail and estimate-follow-up scripts, plus a five-point self-audit for contractors and local-service businesses.',
  path: '/epic/job-capture-kit', noIndex: true, noIndexFollow: true, absolute: true,
})

const missedCall = 'Hi [First Name]—sorry we missed your call. This is [Company]. What do you need help with, and what is the service address? If it is urgent, reply URGENT.'
const voicemail = 'Thanks for calling [Company]. We may be helping another customer. Please leave your name, service address, and what you need help with. If this number accepts text messages, you can also text a photo and the word URGENT. We will respond as soon as we can.'
const followUps = [
  { when: 'When the estimate is sent', text: 'Hi [First Name], I sent the estimate for [Project]. Did it come through, and is there anything you would like me to explain?' },
  { when: 'Two days later', text: 'Hi [First Name], I am checking in on the [Project] estimate. Would you like to move forward, make a change, or pause for now?' },
  { when: 'Five days later', text: 'Hi [First Name], should I keep this estimate open, or would you prefer I close it for now? Either answer is completely fine.' },
]
const checklist = [
  'Call your published business number after hours.',
  'Submit your website form from a phone.',
  'Confirm what the customer sees after submitting.',
  'Check that your Google Business Profile shows the right number, website, and hours.',
  'Review estimates older than 48 hours that have received no follow-up.',
]

export default function JobCaptureKitPage() {
  return (
    <main id="main-content" className="epic-kit wrap">
      <header className="epic-kit-header"><p className="eyebrow">Service Ghost / EPIC listener edition</p><h1>The 5-Minute<br /><em>Job Capture Kit</em></h1><p className="lede">Three copy-and-paste scripts and one self-audit for contractors and local-service businesses.</p><div id="print" className="epic-print-toolbar"><PrintKitButton /><p className="cap">Choose “Save as PDF” in your browser’s print menu to download.</p></div><p className="epic-kit-intro">Potential customers often call while you are already helping somebody else. These scripts make the next step clear. Replace the bracketed text, make sure the phone number supports the action you request, and adjust the language to fit your business.</p></header>

      <section className="epic-script" aria-labelledby="missed-call-title"><div className="epic-script-header"><span className="epic-script-icon"><MessageSquareText size={24} aria-hidden="true" /></span><div><p className="eyebrow">Script 01</p><h2 id="missed-call-title">Missed-call text-back</h2></div></div><blockquote>{missedCall}</blockquote><CopyScriptButton text={missedCall} label="missed-call text-back" /><p className="epic-usage">Send this as soon as practical after a genuine inbound call. Use the business name so the customer immediately knows who is responding.</p></section>

      <section className="epic-script" aria-labelledby="voicemail-title"><div className="epic-script-header"><span className="epic-script-icon"><Phone size={24} aria-hidden="true" /></span><div><p className="eyebrow">Script 02</p><h2 id="voicemail-title">After-hours voicemail</h2></div></div><blockquote>{voicemail}</blockquote><CopyScriptButton text={voicemail} label="after-hours voicemail" /><p className="epic-usage">Mention texting only when the published number can actually receive and monitor text messages. Never promise emergency availability your team does not provide.</p></section>

      <section className="epic-script epic-followups" aria-labelledby="followup-title"><div className="epic-script-header"><span className="epic-script-icon"><Send size={24} aria-hidden="true" /></span><div><p className="eyebrow">Script 03</p><h2 id="followup-title">Estimate follow-up sequence</h2></div></div>{followUps.map(({ when, text }) => <div className="epic-followup" key={when}><h3>{when}</h3><blockquote>{text}</blockquote><CopyScriptButton text={text} label={`estimate follow-up: ${when.toLowerCase()}`} /></div>)}<p className="epic-usage">Stop when the customer asks you to stop. Adapt timing to the customer’s expectations, your normal sales cycle, and applicable rules.</p></section>

      <section className="epic-checklist" aria-labelledby="checklist-title"><p className="eyebrow">Your five-point self-audit</p><h2 id="checklist-title">Take one step forward today</h2><ul>{checklist.map(item => <li key={item}><label><input type="checkbox" /><span>{item}</span></label></li>)}</ul></section>

      <section className="epic-kit-closing"><h2>Want to see the leaks these scripts cannot diagnose?</h2><p>Your free Job Leak Scorecard reviews the broader customer journey and identifies the three fixes to address first.</p><Link href="/" className="btn btn-m btn-ink">Return to Service Ghost <ArrowRight size={17} aria-hidden="true" /></Link></section>
      <p className="cap epic-kit-note">Templates are operational starting points, not legal advice. Use communication methods that match the customer’s request and your applicable obligations.</p>
    </main>
  )
}
