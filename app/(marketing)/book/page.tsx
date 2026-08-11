import Link from 'next/link'
import { NavLanding } from '@/components/marketing/nav'
import { FooterLanding } from '@/components/marketing/footer'
import { LAUNCH_CALL_URL, launchCallEmbedUrl } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'Book a Launch Call',
  description: '15–20 minute Launch Call for Job Capture. Tampa & San Francisco money trades.',
  path: '/book',
})

const EMBED = launchCallEmbedUrl(LAUNCH_CALL_URL)

export default function BookPage() {
  return (
    <div className="sg-rail">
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
            Book a Launch Call
          </h1>
          <p style={{ fontSize: 17, color: 'var(--sg-muted)', marginBottom: 28, maxWidth: 520 }}>
            15–20 minutes. Pick Job Capture Launch, Website Launch, or Ghost Agent. Capacity: 4 installs / week.
          </p>

          <div className="sg-panel" style={{ minHeight: 640, overflow: 'hidden' }}>
            <iframe
              src={EMBED}
              title="Launch Call calendar"
              style={{ width: '100%', height: 640, border: 0 }}
              loading="lazy"
            />
          </div>
          <p style={{ marginTop: 16, fontSize: 13, color: 'var(--sg-muted)' }}>
            Calendar not loading?{' '}
            <a href={LAUNCH_CALL_URL} style={{ color: 'var(--sg-madder)' }}>
              Open Cal.com
            </a>
            {' · '}
            <Link href="/assessment" style={{ color: 'var(--sg-madder)' }}>
              Get Assessment
            </Link>
          </p>
        </div>
      </section>
      <FooterLanding />
    </div>
  )
}
