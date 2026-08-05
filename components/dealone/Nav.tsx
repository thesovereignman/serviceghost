import { goToHeroCapture } from '@/lib/dealone/scroll'

export default function Nav() {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <a className="nav-brand" href="#top">
          <img src="/dealone/logo.svg" alt="" width={26} height={26} />
          <span>Dealone</span>
        </a>
        <nav className="nav-links" aria-label="Page sections">
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="btn btn-primary btn-nav" href="#get-scan" onClick={goToHeroCapture}>
          Get my free buyer scan
        </a>
      </div>
    </header>
  )
}
