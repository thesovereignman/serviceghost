import { GhostMark } from './ghost-mark'

/** Landing footer — mono strip (Aug Landing Page). */
export function FooterLanding() {
  return (
    <footer className="sg-footer-landing">
      <span className="sg-footer-landing-left">
        <GhostMark size={15} solid />
        <span>Your GHL. Your data. Tampa &amp; San Francisco.</span>
      </span>
      <span>Service Ghost</span>
    </footer>
  )
}

/** Simple site footer (Aug Pricing / Assessment). */
export function FooterSite({ tagline = 'Automated, human-reviewed, back within a day.' }: { tagline?: string }) {
  return (
    <footer className="sg-footer-site">
      <span>Service Ghost</span>
      <span>{tagline}</span>
    </footer>
  )
}

/** @deprecated Prefer FooterLanding / FooterSite */
export function Footer() {
  return <FooterLanding />
}
