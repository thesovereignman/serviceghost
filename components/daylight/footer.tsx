import Link from 'next/link'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { AI_ANSWERING_HREF, AI_ANSWERING_LABEL } from '@/lib/marketing/solutions-menu'
import { SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_HREF } from '@/lib/marketing/urls'

export function DaylightFooter() {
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
              A website you own, a phone agent on your lines, and a Google profile that works. For
              contractors who service homes and buildings.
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
            <h3 className="foot-h">Offer</h3>
            <ul>
              <li>
                <Link prefetch={false} href="/ghost-system">Ghost System</Link>
              </li>
              <li>
                <Link prefetch={false} href="/ghost-care">Ghost Care</Link>
              </li>
              <li>
                <Link prefetch={false} href="/pricing">Pricing</Link>
              </li>
              <li>
                <Link prefetch={false} href="/how-it-works">How it works</Link>
              </li>
              <li>
                <Link prefetch={false} href="/assessment">Free scorecard</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="foot-h">Trades</h3>
            <ul>
              <li>
                <Link prefetch={false} href="/for/plumbing">Plumbing</Link>
              </li>
              <li>
                <Link prefetch={false} href="/for/hvac">HVAC</Link>
              </li>
              <li>
                <Link prefetch={false} href="/for/roofing">Roofing</Link>
              </li>
              <li>
                <Link prefetch={false} href="/for/electrical">Electrical</Link>
              </li>
              <li>
                <Link prefetch={false} href="/for">All trades</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="foot-h">Company</h3>
            <ul>
              <li>
                <Link prefetch={false} href="/about">About</Link>
              </li>
              <li>
                <Link prefetch={false} href="/contact">Contact</Link>
              </li>
              <li>
                <Link prefetch={false} href={AI_ANSWERING_HREF}>{AI_ANSWERING_LABEL}</Link>
              </li>
              <li>
                <Link prefetch={false} href="/how-it-works">Straight answers</Link>
              </li>
              <li>
                <Link prefetch={false} href="/privacy">Privacy</Link>
              </li>
              <li>
                <Link prefetch={false} href="/terms">Terms</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="legal">
          <span className="cap">
            © 2026 Service Ghost. Photos and sample write-ups on this site are illustrations, not client records.
          </span>
          <span className="cap">You own the site, the accounts, and the data.</span>
        </div>
      </div>
    </footer>
  )
}
