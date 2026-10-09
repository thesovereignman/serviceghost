import Link from 'next/link'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'
import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'
import { GhlBookingListener } from './ghl-booking-listener'

export const metadata = pageMetadata({
  title: 'Fix My Leaks with Jason: Free 15-Minute Call',
  description:
    '15 minutes, no obligation. Tell us your trade, your monthly calls, and your lead spend, and Jason shows you where the jobs are leaking and what to fix first.',
  path: '/book',
  absolute: true,
})

const EMBED = launchCallEmbedUrl(LAUNCH_CALL_URL)

export default function BookPage() {
  return (
    <div className="sg-rail">
      {/* GHL thank-you URL after booking: https://serviceghost.ai/book/confirmed — docs/POSTHOG.md */}
      <GhlBookingListener />
      <NavLanding />
      <section className="sg-pad" style={{ paddingTop: 72, paddingBottom: 96, borderBottom: '1.5px solid var(--sg-ink)' }}>
        <div style={{ maxWidth: 720 }}>
          <div className="sg-eyebrow" style={{ color: 'var(--sg-madder)', marginBottom: 20 }}>
            Primary CTA
          </div>
          <h1
            style={{
              fontSize: 'clamp(36px, 5vw, 52px)',
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              margin: '0 0 16px',
            }}
          >
            Fix My Leaks with Jason
          </h1>
          <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
            15 minutes, no obligation. Jason shows you where your jobs are leaking and what to fix first — and whether the Ghost System fits.
          </p>

          <div className="sg-panel" style={{ minHeight: 640, overflow: 'hidden' }}>
            <iframe
              src={EMBED}
              title="Fix My Leaks with Jason calendar"
              style={{ width: '100%', height: 640, border: 0 }}
              loading="lazy"
            />
          </div>
          <p style={{ marginTop: 16, fontSize: 13, color: 'var(--sg-muted)' }}>
            Calendar not loading?{' '}
            <a href={LAUNCH_CALL_URL} style={{ color: 'var(--sg-madder)' }}>
              Open booking calendar
            </a>
            {' · '}
            <Link href="/assessment" style={{ color: 'var(--sg-madder)' }}>
              Get Scorecard
            </Link>
          </p>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
