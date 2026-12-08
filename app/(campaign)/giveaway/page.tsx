import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMetadata } from '@/lib/seo/metadata'
import styles from './giveaway.module.css'
import { publicCampaign } from '@/lib/giveaway/store'
import { entryWindowEnded, isEntryOpen } from '@/lib/giveaway/model'
import { GiveawayForm } from './form'
import { format } from './format'

export const dynamic='force-dynamic'

// Prize is one Ghost System (the current site package, $4,997) with month 1 of Ghost Care.
// Renamed from the retired "Job Capture Launch" / "Ghost Agent" names on Dec 8; the Official
// Rules text must use the same names before entry opens.
const MONEY = { jobCapture: '$4,997' }
const OFFER = { jobCapture: { name: 'Ghost System' } }

export async function generateMetadata(): Promise<Metadata> {
  const c=await publicCampaign()
  const metadata = pageMetadata({
    title: 'Win a $4,997 Business Upgrade',
    description:c?.config?.rulesApproved
      ? `Enter the Service Ghost Golden Ticket drawing for one $4,997 Ghost System. Official Rules, eligibility and contest dates are published on this page.`
      : 'A Golden Ticket giveaway from Service Ghost for contractors and local service businesses. Campaign dates, eligibility and official rules are being finalized.',
    path: '/giveaway', noIndex: true,
  })
  const image = {url:'https://serviceghost.ai/giveaway/share',width:1200,height:630,alt:'Golden Ticket: win a $4,997 Ghost System business upgrade'}
  return {...metadata,openGraph:{...metadata.openGraph,images:[image]},twitter:{...metadata.twitter,images:[image.url]}}
}

const prizeItems = [
  ['01', 'Lead-capture website', 'Built for the winner’s eligible local-service business.'],
  ['02', 'Phone agent installation', 'Scope and supported-business fit confirmed before launch.'],
  ['03', 'Month 1 of Ghost Care included', 'Any continued Ghost Care is optional and separately agreed.'],
]

export default async function GiveawayPage({ searchParams }: { searchParams: Promise<Record<string,string|string[]|undefined>> }) {
  const query = await searchParams
  const attribution = Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','partner_id'].flatMap(key => typeof query[key] === 'string' ? [[key, query[key].slice(0,200)]] : []))
  const campaign = await publicCampaign()
  const config = campaign?.config
  const open = campaign ? isEntryOpen(campaign) : false
  const ended = campaign ? entryWindowEnded(campaign) : false
  return (
    <main className={styles.page}>
      <a className={styles.skipLink} href="#main-content">Skip to content</a>
      <div className={styles.topline}>
        <span className={styles.sponsor}>Presented by <strong>Service Ghost</strong></span>
        <span className={styles.status}><i aria-hidden="true" /> {open ? 'Entries open' : 'Entries not open'}</span>
      </div>

      <div id="main-content">
        <section className={styles.hero} aria-labelledby="giveaway-title">
          <div className={styles.heroInner}>
            <div className={styles.star} aria-hidden="true">✦</div>
            <p className={styles.eyebrow}>A golden opportunity for your business</p>
            <h1 id="giveaway-title">Win a {MONEY.jobCapture}<br /><em>Business Upgrade.</em></h1>
            <p className={styles.intro}>One Ghost System for a business ready to catch more of the opportunities already coming its way.</p>

            <article className={styles.ticket} aria-label={`One ${MONEY.jobCapture} Ghost System prize`}>
              <div className={styles.ticketMain}>
                <p className={styles.ticketOverline}>One grand prize</p>
                <p className={styles.ticketValue}>{MONEY.jobCapture}</p>
                <h2>{OFFER.jobCapture.name}</h2>
                <p className={styles.ticketDetails}>Lead-capture website · Phone agent installation<br />Month 1 of Ghost Care included</p>
                <p className={styles.ticketFine}>A business service package. Not a cash prize.</p>
              </div>
              <div className={styles.ticketStub}>
                <div className={styles.rosette} aria-hidden="true">✦</div>
                <span>ONE WINNER</span>
                <b>01</b>
                <small>Selected at random<br />from eligible entries</small>
              </div>
            </article>

            <a className={styles.primaryLink} href={open ? '#entry-form' : '#entry-status'}>{open ? 'Enter to win' : 'See campaign status'} <span aria-hidden="true">↓</span></a>
            <p className={styles.freeEntry}>No purchase or marketing subscription required to enter or win.</p>
          </div>
        </section>

        <section className={styles.prizeSection} aria-labelledby="prize-title">
          <div className={styles.sectionCopy}>
            <p className={styles.eyebrow}>The prize, in full view</p>
            <h2 id="prize-title">One launch.<br /><em>A stronger start.</em></h2>
            <p>A lead-capture website and phone agent installation, with month 1 of Ghost Care included. The prize is based on Service Ghost’s {OFFER.jobCapture.name}.</p>
            <p className={styles.scopeNote}>{config?.prizeTerms ?? 'Final prize scope, eligible business types and all post-month service terms will be published in the Official Rules before entry opens.'}</p>
          </div>
          <div className={styles.prizeCard}>
            <div className={styles.cardHeading}><span>{OFFER.jobCapture.name}</span><b>{MONEY.jobCapture} value</b></div>
            <ol>
              {prizeItems.map(([number, title, detail]) => (
                <li key={number}><span className={styles.number}>{number}</span><div><h3>{title}</h3><p>{detail}</p></div></li>
              ))}
            </ol>
            <p className={styles.cardFoot}>One package · one randomly selected winner</p>
          </div>
        </section>

        <section className={styles.audience} aria-labelledby="audience-title">
          <p className={styles.eyebrow}>{config?.rulesApproved ? 'Who can enter' : 'Who it’s being designed for'}</p>
          <h2 id="audience-title">Built around the work you do.</h2>
          <p>{config?.eligibility ?? 'The planned campaign is intended for contractors, adjacent field-service businesses, and appointment- or consultation-based local businesses. The final eligible categories and locations are not yet set.'}</p>
          <div className={styles.audienceTags} aria-label="Intended audience examples">
            <span>Contractors</span><span>Field services</span><span>Appointments</span><span>Consultations</span>
          </div>
        </section>

        <section id="entry-status" className={styles.entrySection} aria-labelledby="entry-title">
          <div>
            <p className={styles.eyebrow}>The Golden Ticket</p>
            <h2 id="entry-title">Your next chapter<br /><em>starts here.</em></h2>
            <p>{open ? `Enter by ${format(config!.endsAt,config!.timezone)} Eastern Time, or when ${config!.capacity} submissions are received. No purchase or marketing subscription required.` : config?.rulesApproved ? `Scheduled to open ${format(config.startsAt,config.timezone)} Eastern Time.` : 'Entry opens only after the final rules, dates and prize terms are published.'}</p>
          </div>
          <div className={styles.statusCard}>
            <span className={styles.statusSeal}>✦</span>
            <p className={styles.cardHeadingText}>ENTRY STATUS</p>
            {open && config ? <>
              <h3 id="entry-form">Enter the drawing.</h3>
              <p>One entry per person and business. Closes {format(config.endsAt,config.timezone)} Eastern Time, or at {config.capacity} submissions.</p>
              <GiveawayForm rulesVersion={config.rulesVersion} smsEnabled={process.env.GIVEAWAY_SMS_ENABLED === 'true'} attribution={attribution} />
            </> : campaign?.phase === 'published' ? <>
              <h3>Results are published.</h3>
              <p>The Golden Ticket winner is <strong>{campaign.public_winner}</strong>.</p>
              <p>Thank you to every contractor and local service business that entered.</p>
            </> : campaign?.phase === 'drawn' ? <>
              <h3>Winner verification is underway.</h3>
              <p>The result will be published after the potential winner has been verified and accepted the prize.</p>
            </> : <>
              <h3>{campaign?.phase === 'paused' ? 'Entries are paused.' : campaign?.phase === 'frozen' ? 'The drawing is being prepared.' : ended ? 'The entry window is closed.' : 'Entries are not open yet.'}</h3>
              <p>{campaign?.phase === 'paused' ? 'Entry is temporarily paused. Check back for updates.' : campaign?.phase === 'frozen' ? 'The eligible entry pool is locked for the drawing.' : ended ? 'Entry has closed. We will publish the result after the drawing and winner verification.' : config?.rulesApproved ? `Entry is scheduled for ${format(config.startsAt,config.timezone)} Eastern Time. Read the Official Rules below.` : 'We’ll open entry after campaign dates, eligibility, prize details and the Official Rules are finalized.'}</p>
              {campaign?.phase === 'draft' && <span className={styles.closedButton} aria-disabled="true">Entry opening soon</span>}
              <p className={styles.smallPrint}>No personal information is collected while entries are closed.</p>
            </>}
          </div>
        </section>

        <section className={styles.rules} aria-labelledby="rules-title">
          <div><p className={styles.eyebrow}>Official campaign details</p><h2 id="rules-title">The details matter.</h2></div>
          <div className={styles.rulesCopy}>
            <p><strong>Campaign status:</strong> {config?.rulesApproved ? `Entry period: ${format(config.startsAt,config.timezone)} through ${format(config.endsAt,config.timezone)} ${config.timezone}, or until ${config.capacity} submissions. ${open ? 'Entries are open.' : 'Entries are not currently open.'}` : 'Entries are not open. Start/end dates, time zone, drawing date and final eligibility are pending.'}</p>
            <p><strong>Prize:</strong> One {OFFER.jobCapture.name}, a {MONEY.jobCapture} package. {config?.prizeTerms ?? 'The proposed package includes a lead-capture website, phone agent installation and month 1 of Ghost Care. Final usage and optional continuation terms will be stated in the Official Rules.'}</p>
            <p><strong>Free entry:</strong> No purchase or marketing subscription is required to enter or win. Any marketing permission is separate and optional.</p>
            {config?.rulesApproved && <p><Link href="/giveaway/rules">Read the Official Rules</Link> · Drawing {format(config.drawAt,config.timezone)} {config.timezone}.</p>}
            <p><strong>Promotional credit:</strong> A possible non-winner offer is a separate sales promotion, not another prize. Its amount, eligibility and terms are not approved and are not being offered on this page.</p>
            <p>{config?.rulesApproved ? `Sponsor: ${config.sponsor}. ` : 'The Official Rules will be linked here before entries open. '}“Golden Ticket” is the campaign creative name; the giveaway is presented by Service Ghost.</p>
          </div>
        </section>
      </div>

      <footer className={styles.footer}>
        <span>The Golden Ticket · Presented by <strong>Service Ghost</strong></span>
        <nav aria-label="Legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
      </footer>
    </main>
  )
}
