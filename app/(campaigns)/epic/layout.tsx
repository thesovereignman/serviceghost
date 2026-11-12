import Link from 'next/link'
import '@/app/daylight.css'
import './epic.css'
import { GhostMark } from '@/components/marketing/ghost-mark'
import { MetaPixel } from '@/components/analytics/MetaPixel'

export default function EpicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sg-daylight epic-campaign">
      <a className="epic-skip" href="#main-content">Skip to content</a>
      <header className="epic-header">
        <div className="wrap">
          <Link href="/" className="lockup" aria-label="Service Ghost home">
            <GhostMark size={30} />
            <span className="wordmark">Service Ghost</span>
          </Link>
          <p className="cap epic-header-note">Built for contractors and local-service businesses</p>
        </div>
      </header>
      {children}
      <footer className="epic-footer">
        <div className="wrap">
          <span className="cap">Service Ghost · One useful step forward.</span>
          <nav aria-label="Legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
        </div>
      </footer>
      <MetaPixel />
    </div>
  )
}
