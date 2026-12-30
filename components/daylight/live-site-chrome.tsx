import Link from 'next/link'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { TrackedLink } from '@/components/analytics/TrackedLink'
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF } from '@/lib/marketing/urls'

/** Nav for live pages only. No links to acquisition catch-all 301 targets. */
export function LiveSiteNav({ primaryCta }: { primaryCta: 'assessment' | 'book' }) {
  const cta =
    primaryCta === 'assessment'
      ? {
          href: '#assessment-form',
          ctaId: 'nav_scorecard',
          ctaText: 'Get free scorecard',
          label: 'Free Scorecard',
        }
      : {
          href: '/book',
          ctaId: 'nav_book',
          ctaText: 'Fix My Leaks',
          label: 'Fix My Leaks',
        }

  return (
    <header className="nav">
      <div className="wrap">
        <Link href="/" className="lockup" prefetch={false}>
          <GhostMark size={24} />
          <span className="wordmark">Service Ghost</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          <Link href="/assessment">Free scorecard</Link>
          <Link href="/book">Fix My Leaks</Link>
        </nav>
        <div className="nav-right">
          <TrackedLink
            href={cta.href}
            ctaId={cta.ctaId}
            ctaText={cta.ctaText}
            className="btn btn-s btn-primary"
          >
            {cta.label}
          </TrackedLink>
        </div>
      </div>
    </header>
  )
}

/** Footer for live pages only. No links to acquisition catch-all 301 targets. */
export function LiveSiteFooter() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="cols">
          <div>
            <Link href="/" className="lockup" prefetch={false}>
              <GhostMark size={24} />
              <span className="wordmark">Service Ghost</span>
            </Link>
            <p style={{ marginTop: 14, maxWidth: 320 }}>
              Service Ghost is now part of CompanyArc. Keep using the free Job Leak Scorecard or
              book a short call if you want help.
            </p>
            {SUPPORT_PHONE_HREF ? (
              <p style={{ marginTop: 14 }}>
                <a className="callink" href={SUPPORT_PHONE_HREF}>
                  {SUPPORT_PHONE_DISPLAY}
                </a>
              </p>
            ) : null}
            <p className="cap" style={{ marginTop: 6 }}>
              hello@serviceghost.ai
            </p>
          </div>
          <div>
            <h3 className="foot-h">Start here</h3>
            <ul>
              <li>
                <Link href="/assessment">Free scorecard</Link>
              </li>
              <li>
                <Link href="/book">Fix My Leaks</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="foot-h">Company</h3>
            <ul>
              <li>
                <Link href="/privacy">Privacy</Link>
              </li>
              <li>
                <Link href="/terms">Terms</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <span className="cap">
            © 2026 Service Ghost. Photos and sample write-ups on this site are illustrations, not
            client records.
          </span>
          <span className="cap">You own the site, the accounts, and the data.</span>
        </div>
      </div>
    </footer>
  )
}
