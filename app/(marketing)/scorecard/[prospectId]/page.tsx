import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/db'
import { prospects, prospectScorecards } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { pageMetadata } from '@/lib/seo/metadata'
import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'
import { NewspaperSocial, NEWSPAPER_SOCIAL_CSS } from '@/components/scorecard/NewspaperSocial'
import { SOCIAL_OVERALL_MAX, socialTotal } from '@/lib/scorecard/social'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ prospectId: string }>
}) {
  const { prospectId } = await params
  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, prospectId))
    .limit(1)

  if (!prospect) {
    return pageMetadata({
      title: 'Job Leak Scorecard',
      description: 'Scorecard not found',
      path: `/scorecard/${prospectId}`,
      noIndex: true,
    })
  }

  return pageMetadata({
    title: `Job Leak Scorecard — ${prospect.name}`,
    description: `Where are your jobs leaking? Free scorecard for ${prospect.name}.`,
    path: `/scorecard/${prospectId}`,
    noIndex: true,
  })
}

export default async function ScorecardSharePage({
  params,
}: {
  params: Promise<{ prospectId: string }>
}) {
  const { prospectId } = await params

  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, prospectId))
    .limit(1)

  if (!prospect) notFound()

  const [scorecard] = await db
    .select()
    .from(prospectScorecards)
    .where(eq(prospectScorecards.prospectId, prospectId))
    .limit(1)

  if (!scorecard) {
    return (
      <div className="sg-rail sg-rail-wide">
        <nav className="apt-nav">
          <Link href="/" className="apt-mark">
            Service Ghost
          </Link>
          <span className="apt-quiet">Private scorecard</span>
        </nav>
        <section className="sg-pad" style={{ paddingTop: 120, paddingBottom: 120, textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(28px, 4vw, 38px)', marginBottom: 16 }}>
            Scorecard not ready yet
          </h1>
          <p style={{ color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px' }}>
            Your Job Leak Scorecard is being prepared. We'll send you the link when it's ready — typically within 24 hours.
          </p>
          <Link className="sg-btn sg-btn-primary" href="/book">
            Book a Launch Call anyway
          </Link>
        </section>
        <style>{CSS}</style>
      </div>
    )
  }

  // Collect all dimensions with scores to find the three worst
  const allDims = [
    { id: '01', door: 'Site', name: 'Speed & first impression', score: scorecard.jlSpeedFirstImpression || 0, max: 10, evidence: scorecard.jlSpeedEvidence },
    { id: '02', door: 'Ghost', name: 'Phone / tap-to-call', score: scorecard.jlPhoneTapToCall || 0, max: 10, evidence: scorecard.jlPhoneEvidence },
    { id: '03', door: 'Site', name: 'Booking / form capture', score: scorecard.jlBookingFormCapture || 0, max: 10, evidence: scorecard.jlBookingEvidence },
    { id: '04', door: 'Ghost', name: 'After-hours / missed inquiry', score: scorecard.jlAfterHoursMissed || 0, max: 10, evidence: scorecard.jlAfterHoursEvidence },
    { id: '05', door: 'Site', name: 'Offer & CTA', score: scorecard.jlOfferCta || 0, max: 10, evidence: scorecard.jlOfferEvidence },
    { id: '06', door: 'Site', name: 'On-site trust', score: scorecard.jlOnSiteTrust || 0, max: 10, evidence: scorecard.jlOnSiteTrustEvidence },
    { id: '07', door: 'Ghost', name: 'Follow-up / tracking', score: scorecard.jlFollowUpTracking || 0, max: 10, evidence: scorecard.jlFollowUpEvidence },
    { id: '08', door: 'Local', name: 'Maps / GBP presence', score: scorecard.ldMapsGbp || 0, max: 6, evidence: scorecard.ldMapsEvidence },
    { id: '09', door: 'Local', name: 'Local pack / money keywords', score: scorecard.ldLocalPackKeywords || 0, max: 6, evidence: scorecard.ldLocalPackEvidence },
    { id: '10', door: 'Local', name: 'NAP consistency', score: scorecard.ldNapConsistency || 0, max: 6, evidence: scorecard.ldNapEvidence },
    { id: '11', door: 'Local', name: 'Service & geo pages', score: scorecard.ldServiceGeoPages || 0, max: 6, evidence: scorecard.ldServiceGeoEvidence },
    { id: '12', door: 'Local', name: 'Review volume vs market', score: scorecard.ldReviewVolumeVsMarket || 0, max: 6, evidence: scorecard.ldReviewEvidence },
  ]

  // Find the three worst-scoring dimensions (lowest % of max) with evidence
  const threeLeaks = allDims
    .filter(d => d.evidence && d.evidence.length > 10) // Only dimensions with real evidence
    .sort((a, b) => (a.score / a.max) - (b.score / b.max)) // Sort by % of max score (worst first)
    .slice(0, 3)

  const jobLeakTotal = (
    (scorecard.jlSpeedFirstImpression ?? 0) +
    (scorecard.jlPhoneTapToCall ?? 0) +
    (scorecard.jlBookingFormCapture ?? 0) +
    (scorecard.jlAfterHoursMissed ?? 0) +
    (scorecard.jlOfferCta ?? 0) +
    (scorecard.jlOnSiteTrust ?? 0) +
    (scorecard.jlFollowUpTracking ?? 0)
  )

  const localTotal = (
    (scorecard.ldMapsGbp ?? 0) +
    (scorecard.ldLocalPackKeywords ?? 0) +
    (scorecard.ldNapConsistency ?? 0) +
    (scorecard.ldServiceGeoPages ?? 0) +
    (scorecard.ldReviewVolumeVsMarket ?? 0)
  )

  const overall = scorecard.overallScore ?? (jobLeakTotal + localTotal)
  const socialScore = scorecard.smOverallScore ?? socialTotal(scorecard)

  return (
    <div className="sg-rail sg-rail-wide apt-sc">
      <style>{CSS + NEWSPAPER_SOCIAL_CSS}</style>

      <nav className="apt-nav">
        <Link href="/" className="apt-mark">
          Service Ghost
        </Link>
        <span className="apt-quiet">Private scorecard</span>
      </nav>

      <section className="sg-pad apt-poster">
        <div className="sg-eyebrow apt-eyebrow">
          Job Leak Scorecard · {prospect.niche} · {prospect.city}
        </div>
        <h1 className="apt-h1">
          {scorecard.primaryLeak || 'Where are your jobs leaking?'}
        </h1>
        <div className="apt-verdict" aria-label="Scores">
          <div className="apt-42">
            {overall}<span>/100</span>
          </div>
          <div className="apt-cap">Overall</div>
          <div className="apt-fill-row">
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: `${overall}%` }} />
            </div>
          </div>
          <div className="apt-fill-row">
            <div className="apt-fill-lab">
              <span>Job Leak</span>
              <span className="apt-w">{jobLeakTotal} / 70</span>
            </div>
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: `${(jobLeakTotal / 70) * 100}%` }} />
            </div>
          </div>
          <div className="apt-fill-row">
            <div className="apt-fill-lab">
              <span>Local</span>
              <span className="apt-w">{localTotal} / 30</span>
            </div>
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: `${(localTotal / 30) * 100}%` }} />
            </div>
          </div>
          <div className="apt-fill-row">
            <div className="apt-fill-lab">
              <span>Social</span>
              <span className="apt-w">{socialScore} / {SOCIAL_OVERALL_MAX}</span>
            </div>
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: `${(socialScore / SOCIAL_OVERALL_MAX) * 100}%` }} />
            </div>
          </div>
          <a href={LAUNCH_CALL_URL} className="sg-btn sg-btn-primary apt-btn">
            Book a walkthrough
          </a>
        </div>
        <p className="apt-lede">
          Human-reviewed Job Leak Scorecard for <strong>{prospect.name}</strong>.
          {prospect.websiteUrl && (
            <>
              {' '}Site scanned: <a href={prospect.websiteUrl} target="_blank" rel="noopener noreferrer" className="underline">{prospect.websiteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>.
            </>
          )}
        </p>
        <div className="apt-meta">
          <span>{prospect.name}</span>
          <span>{prospect.niche}</span>
          <span>{prospect.city}</span>
          <span>Scorecard {new Date(scorecard.createdAt).toLocaleDateString()}</span>
        </div>
      </section>

      <section className="sg-pad apt-leaks-kicker">
        <div className="apt-kicker">Three leaks. Your work is not the problem.</div>
      </section>

      {threeLeaks.length > 0 ? (
        threeLeaks.map((leak, i) => (
          <section
            key={leak.id}
            className="sg-pad apt-leak"
            style={i === threeLeaks.length - 1 ? { borderBottom: '1.5px solid var(--sg-ink)' } : undefined}
          >
            <div>
              <div className="apt-mark">{leak.id}</div>
              <div className="apt-kind">{leak.door}</div>
            </div>
            <div>
              <h2 className="apt-leak-title">{leak.name}</h2>
              <p className="apt-body">{leak.evidence}</p>
              <p className="apt-cost">{leak.id} · {leak.score}/{leak.max}</p>
            </div>
          </section>
        ))
      ) : (
        <section className="sg-pad apt-leak" style={{ borderBottom: '1.5px solid var(--sg-ink)' }}>
          <div>
            <div className="apt-mark">—</div>
            <div className="apt-kind">Site</div>
          </div>
          <div>
            <h2 className="apt-leak-title">{scorecard.primaryLeak || 'Scorecard in progress'}</h2>
            <p className="apt-body">
              Your Job Leak Scorecard is being prepared. We'll send the full version when it's ready.
            </p>
          </div>
        </section>
      )}

      <NewspaperSocial card={scorecard} />

      <section className="apt-split">
        <div className="sg-pad apt-split-l">
          <div className="apt-kicker">What we would fix first</div>
          <p className="apt-serif">
            {scorecard.primaryLeak || `${threeLeaks[0]?.name || 'The front door'}.`}
          </p>
          <p className="apt-fact">
            Then the next two leaks. Your work is not the problem. The door is.
          </p>
        </div>
        <div className="sg-pad apt-split-r">
          <div className="apt-sku-head">If you want the door fixed</div>
          <div className="apt-sku">
            <span>{scorecard.recommendedSku || 'Job Capture Launch'}</span>
            <span className="apt-price">{scorecard.skuPrice || '$4,997'}</span>
          </div>
        </div>
      </section>

      <section className="sg-pad apt-close">
        <h2 className="apt-cta">We fix the door. Book a walkthrough.</h2>
        <p className="apt-lede" style={{ marginBottom: 28 }}>
          This scorecard is private — not in Google, not in the sitemap. Service Ghost.
        </p>
        <a href={LAUNCH_CALL_URL} className="sg-btn sg-btn-primary apt-btn">
          Book a walkthrough
        </a>
        <div>
          <Link href="/book" className="apt-cal">
            Or open the calendar
          </Link>
        </div>
      </section>

      <footer className="apt-foot">
        <span>Service Ghost</span>
        <span>Private scorecard · not indexed.</span>
      </footer>

      <a id="apt-sticky" className="apt-sticky" href={LAUNCH_CALL_URL}>
        <span className="apt-s-score">{overall}</span>
        <span>Book a walkthrough</span>
      </a>
      <script
        dangerouslySetInnerHTML={{
          __html:
            '(function(){var b=document.getElementById("apt-sticky");var c=document.querySelector(".apt-verdict .apt-btn");if(!b)return;function n(){return window.matchMedia("(max-width:820px)").matches;}function o(){if(!n()){b.classList.remove("show");return;}var y=window.scrollY||document.documentElement.scrollTop;var p=c?c.getBoundingClientRect().bottom<0:y>160;b.classList.toggle("show",p);}window.addEventListener("scroll",o,{passive:true});window.addEventListener("resize",o);o();})();',
        }}
      />
    </div>
  )
}

// Reuse APT scorecard CSS (paper, ink, madder system)
const CSS = `
.apt-sc { padding-bottom: 56px; }
.apt-nav {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 16px clamp(20px, 4vw, 36px);
  border-bottom: 1.5px solid var(--sg-ink);
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase;
}
.apt-mark { font-weight: 600; text-decoration: none; color: inherit; }
.apt-quiet { color: var(--sg-muted); }
.apt-eyebrow { color: var(--sg-madder); margin-bottom: 20px; }
.apt-poster {
  display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(240px, 0.85fr);
  grid-template-areas:
    "eyebrow verdict"
    "title   verdict"
    "lede    verdict"
    "meta    verdict";
  column-gap: 48px; row-gap: 0; align-items: start;
  padding-top: 56px; padding-bottom: 56px;
  border-bottom: 1.5px solid var(--sg-ink);
}
.apt-eyebrow { grid-area: eyebrow; }
.apt-h1 { grid-area: title; }
.apt-lede { grid-area: lede; }
.apt-meta { grid-area: meta; }
.apt-verdict { grid-area: verdict; }
.apt-h1 {
  font-family: var(--sg-font-sans);
  font-size: clamp(26px, 3.2vw, 38px);
  line-height: 1.12; letter-spacing: -0.025em; font-weight: 600;
  margin: 0 0 20px; max-width: 24ch;
}
.apt-lede {
  font-size: 17px; line-height: 1.6; color: var(--sg-muted);
  max-width: 46ch; margin: 0 0 28px;
}
.apt-lede strong { color: var(--sg-ink); font-weight: 600; }
.apt-meta {
  display: flex; flex-wrap: wrap; gap: 22px; padding-top: 18px;
  border-top: 1px solid var(--sg-rule);
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--sg-muted);
}
.apt-42 {
  font-family: var(--sg-font-sans);
  font-size: clamp(104px, 14vw, 148px);
  line-height: 0.82; letter-spacing: -0.06em; font-weight: 700;
  color: var(--sg-madder); margin: 0 0 6px;
}
.apt-42 span {
  font-size: clamp(22px, 3vw, 28px); letter-spacing: -0.02em;
  font-weight: 500; color: var(--sg-ink);
}
.apt-cap {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--sg-muted); margin-bottom: 22px;
}
.apt-fill-row { margin-bottom: 14px; }
.apt-fill-lab {
  display: flex; justify-content: space-between; gap: 12px;
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.04em;
  text-transform: uppercase; color: var(--sg-ink); margin-bottom: 6px;
}
.apt-w { color: var(--sg-muted); font-weight: 500; }
.apt-fill { height: 4px; background: color-mix(in srgb, var(--sg-ink) 12%, transparent); }
.apt-fill > i { display: block; height: 100%; background: var(--sg-madder); }
.apt-btn { margin-top: 22px; }
.apt-kicker {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--sg-muted); margin-bottom: 16px;
}
.apt-leaks-kicker { padding-top: 48px; padding-bottom: 0; }
.apt-leak {
  display: grid; grid-template-columns: 88px 1fr; gap: 8px 20px;
  padding-top: 36px; padding-bottom: 40px;
  border-bottom: 1px solid var(--sg-rule);
}
.apt-mark {
  font-family: var(--sg-font-sans);
  font-size: clamp(56px, 8vw, 80px);
  line-height: 0.85; letter-spacing: -0.05em; font-weight: 700;
  color: var(--sg-madder);
}
.apt-kind {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--sg-muted); margin-top: 8px;
}
.apt-leak-title {
  font-family: var(--sg-font-serif);
  font-size: clamp(24px, 3vw, 32px); font-weight: 400;
  line-height: 1.2; letter-spacing: -0.01em;
  margin: 0 0 14px; max-width: 28ch;
}
.apt-body { font-size: 16px; line-height: 1.6; max-width: 62ch; margin: 0 0 12px; }
.apt-fact { font-size: 15px; line-height: 1.55; color: var(--sg-muted); max-width: 62ch; margin: 0; }
.apt-split {
  display: grid; grid-template-columns: 1fr 1fr;
  border-bottom: 1.5px solid var(--sg-ink);
}
.apt-split-l { padding-top: 56px; padding-bottom: 56px; border-right: 1.5px solid var(--sg-rule); }
.apt-split-r { padding-top: 56px; padding-bottom: 56px; background: var(--sg-raised); }
.apt-serif {
  font-family: var(--sg-font-serif);
  font-size: clamp(24px, 3vw, 32px); line-height: 1.2; letter-spacing: -0.01em;
  margin: 0 0 16px; max-width: 20ch;
}
.apt-sku-head {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.1em;
  text-transform: uppercase; color: var(--sg-muted);
  border-bottom: 1.5px solid var(--sg-ink); padding-bottom: 10px; margin-bottom: 4px;
}
.apt-sku {
  display: flex; justify-content: space-between; gap: 16px;
  padding: 15px 0; font-family: var(--sg-font-mono); font-size: 14px;
}
.apt-price { white-space: nowrap; }
.apt-close { padding-top: 64px; padding-bottom: 72px; }
.apt-cta {
  font-family: var(--sg-font-sans);
  font-size: clamp(24px, 3.4vw, 34px); font-weight: 600;
  line-height: 1.12; letter-spacing: -0.02em;
  margin: 0 0 16px; max-width: 22ch;
}
.apt-cal {
  display: inline-block; margin-top: 18px;
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--sg-muted);
  text-decoration: underline; text-underline-offset: 3px;
}
.apt-foot {
  display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between;
  padding: 22px clamp(20px, 4vw, 36px);
  border-top: 1.5px solid var(--sg-ink);
  font-family: var(--sg-font-mono); font-size: 11px; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--sg-muted);
}
.apt-sticky {
  display: none; position: fixed; left: 0; right: 0; bottom: 0; z-index: 20;
  height: 44px; align-items: center; justify-content: space-between;
  padding: 0 16px; background: var(--sg-ink); color: var(--sg-paper);
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.08em;
  text-transform: uppercase; text-decoration: none;
}
.apt-sticky.show { display: flex; }
.apt-s-score { color: #e8c4c4; }
@media (max-width: 820px) {
  .apt-poster {
    grid-template-columns: 1fr;
    grid-template-areas:
      "eyebrow"
      "title"
      "verdict"
      "lede"
      "meta";
    row-gap: 16px;
  }
  .apt-lede { margin-bottom: 8px; }
  .apt-leak { grid-template-columns: 64px 1fr; gap: 4px 14px; }
  .apt-split { grid-template-columns: 1fr; }
  .apt-split-l { border-right: none; border-bottom: 1.5px solid var(--sg-rule); }
}
`
