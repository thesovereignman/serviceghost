import Link from 'next/link'
import { LAUNCH_CALL_URL } from '@/lib/marketing/urls'
import { pageMetadata } from '@/lib/seo/metadata'

export const metadata = pageMetadata({
  title: 'APT Job Leak Scorecard',
  description:
    'Prepared for Richard Kerster. They type Soccer 5 1,600 times a month. They type aptspeed never. APT scored 42.',
  path: '/aptspeed-scorecard',
  noIndex: true,
})

const LEAKS = [
  {
    n: '01',
    door: 'Site',
    title: 'The homepage takes 15 seconds to show the hero',
    body: 'Parents shopping the $15 trial and summer camp on a phone bounce before the offer paints. The first load pulls about 75 MB — two raw videos plus a slideshow. Most of them never see the session.',
    cost: '01 · 15.2s LCP. Pass is 2.5s.',
  },
  {
    n: '02',
    door: 'Ghost',
    title: 'After-practice calls go nowhere',
    body: 'Youth-sports demand spikes 5–9 pm. There is no chat, no missed-call text-back, and no hours on the homepage. The phone is an icon. Night inquiries sit until morning — if they sit at all.',
    cost: '02 · 5–9 pm, no text-back.',
  },
  {
    n: '03',
    door: 'Both',
    title: 'Three addresses, three booking doors',
    body: 'The footer says 4801 Johnson Road Suite 1. Setmore says Suite 2. Google Maps still routes to 4811 Lyons Technology. Camp is two Google Forms. “Book Online” leaves the site. Duplicate try-a-session pages split the $15 offer.',
    cost: '03 · 3 addresses, 3 booking doors.',
  },
] as const

const MARKET = [
  ['soccer 5 coconut creek', 'Soccer 5 · 4.9 / 163', '1,600', false],
  ['inter miami academy', 'MLS pathway · 825 reviews',
'1,300', false],
  ['raptors soccer academy', '#1 local pack', '320', false],
  ['coral springs soccer academy', 'CSSA · 4.6 / 73', '170', false],
  ['aptspeed', 'APT · 4.8 / 62', '0', true],
] as const

export default function AptSpeedScorecardPage() {
  return (
    <div className="sg-rail sg-rail-wide apt-sc">
      <style>{CSS}</style>

      <nav className="apt-nav">
        <Link href="/" className="apt-mark">
          Service Ghost
        </Link>
        <span className="apt-quiet">Private scorecard</span>
      </nav>

      <section className="sg-pad apt-poster">
        <div className="sg-eyebrow apt-eyebrow">
          Job Leak Scorecard · Coconut Creek marketplace · Richard Kerster
        </div>
        <h1 className="apt-h1">
          They type Soccer&nbsp;5 1,600 times a month.
          <span className="apt-line2">They type aptspeed never.</span>
        </h1>
        <div className="apt-verdict" aria-label="Scores">
          <div className="apt-42">
            42<span>/100</span>
          </div>
          <div className="apt-cap">Overall</div>
          <div className="apt-fill-row">
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: '42%' }} />
            </div>
          </div>
          <div className="apt-fill-row">
            <div className="apt-fill-lab">
              <span>Job Leak</span>
              <span className="apt-w">26 / 70</span>
            </div>
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: '37%' }} />
            </div>
          </div>
          <div className="apt-fill-row">
            <div className="apt-fill-lab">
              <span>Local</span>
              <span className="apt-w">16 / 30</span>
            </div>
            <div className="apt-fill" aria-hidden="true">
              <i style={{ width: '53%' }} />
            </div>
          </div>
          <a href={LAUNCH_CALL_URL} className="sg-btn sg-btn-primary apt-btn">
            Book a walkthrough
          </a>
        </div>
        <p className="apt-lede">
          When a parent does find APT, the homepage takes <strong>15 seconds</strong> to paint. On Maps
          you show up <strong>14th</strong> for youth soccer training. The field is not the leak. The map
          is.
        </p>
        <div className="apt-meta">
          <span>aptspeed.com</span>
          <span>Athletes Performance Training</span>
          <span>Coconut Creek, FL</span>
          <span>Market pull 23 Aug 2026</span>
        </div>
      </section>

      <section className="sg-pad apt-market-head">
        <div className="apt-kicker">What parents in this zip actually type</div>
        <div className="apt-compare" aria-label="Search volume comparison">
          <div>
            <div className="apt-disp">1,600</div>
            <span className="apt-who">Soccer 5 Coconut Creek</span>
          </div>
          <div className="apt-vs">vs</div>
          <div>
            <div className="apt-disp apt-zero">0</div>
            <span className="apt-who">aptspeed</span>
          </div>
        </div>
        <p className="apt-compare-cap">Google Ads, US, 23 Aug 2026.</p>
      </section>

      <div className="apt-row apt-row-head">
        <span>What they type</span>
        <span>Who owns it</span>
        <span>Searches / mo</span>
      </div>
      {MARKET.map(([kw, who, vol, apt]) => (
        <div key={kw} className={apt ? 'apt-row apt-row-apt' : 'apt-row'}>
          <span className="apt-kw">{kw}</span>
          <span className="apt-own">{who}</span>
          <span className="apt-vol">{vol}</span>
        </div>
      ))}

      <section className="sg-pad apt-maps">
        <p className="apt-fact">
          On Maps, “youth soccer training” in Coconut Creek is Raptors, Brazil Academy, CSSA, then Soccer
          5. APT is 14th. “Soccer academy” does not list you at all. “Speed and agility” is D1, then My
          Speed Trainer on Lyons Technology — your park — then South Florida Speed School. You are 7th.
        </p>
      </section>

      <section className="sg-pad apt-leaks-kicker">
        <div className="apt-kicker">Three leaks. Coaching is not the problem.</div>
      </section>

      {LEAKS.map((leak, i) => (
        <section
          key={leak.n}
          className="sg-pad apt-leak"
          style={i === LEAKS.length - 1 ? { borderBottom: '1.5px solid var(--sg-ink)' } : undefined}
        >
          <div>
            <div className="apt-mark">{leak.n}</div>
            <div className="apt-kind">{leak.door}</div>
          </div>
          <div>
            <h2 className="apt-leak-title">{leak.title}</h2>
            <p className="apt-body">{leak.body}</p>
            <p className="apt-cost">{leak.cost}</p>
          </div>
        </section>
      ))}

      <section className="sg-pad apt-phone">
        <div className="apt-kicker">What the phone actually did</div>
        <p className="apt-body">
          We opened the real homepage in Chrome on 22 Aug 2026 — not a parked page, not a bot wall. On a
          phone it scored 60 for speed. The first meaningful picture took 15.2 seconds. The page
          transferred about 75 MB, led by a 49 MB team video. Reviews you already earned (67 Google
          reviews at 4.7) are not on the homepage.
        </p>
        <p className="apt-body" style={{ margin: 0 }}>
          The $15 trial and the camp seats are good offers. The site is dropping the handoff.
        </p>
      </section>

      <section className="apt-split">
        <div className="sg-pad apt-split-l">
          <div className="apt-kicker">What we would fix first</div>
          <p className="apt-serif">One address. One booking path. A page that loads.</p>
          <p className="apt-fact">
            Then catch the after-practice call so the $15 eval still books at 8:40 pm. Coaches stay on the
            session. The front door stops leaking.
          </p>
        </div>
        <div className="sg-pad apt-split-r">
          <div className="apt-sku-head">If you want the door fixed</div>
          <div className="apt-sku">
            <span>Website Launch — the page, the NAP, one booking path</span>
            <span className="apt-price">$1,997</span>
          </div>
          <div className="apt-sku">
            <span>Ghost Agent — missed-call text-back after practice</span>
            <span className="apt-price">$997 + $497/mo</span>
          </div>
        </div>
      </section>

      <section className="sg-pad apt-close">
        <h2 className="apt-cta">The zip already voted. We fix the door.</h2>
        <p className="apt-lede" style={{ marginBottom: 28 }}>
          This page is private — not in Google, not in the sitemap. Share it with DJ if you want him in
          the room. Jason Rashidnia, Service Ghost.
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
        <span>Private scorecard · aptspeed.com · not indexed.</span>
      </footer>

      <a id="apt-sticky" className="apt-sticky" href={LAUNCH_CALL_URL}>
        <span className="apt-s-score">42</span>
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
.apt-line2 { display: block; }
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
.apt-market-head { padding-top: 56px; padding-bottom: 8px; }
.apt-compare {
  display: grid; grid-template-columns: 1fr auto 1fr; gap: 20px;
  align-items: end; margin-bottom: 12px;
}
.apt-disp {
  font-family: var(--sg-font-sans);
  font-size: clamp(72px, 10vw, 120px);
  line-height: 0.85; letter-spacing: -0.055em; font-weight: 700;
}
.apt-zero { color: var(--sg-madder); }
.apt-who {
  display: block; margin-top: 10px;
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--sg-muted);
}
.apt-vs {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.14em;
  text-transform: uppercase; color: var(--sg-muted); padding-bottom: 18px;
}
.apt-compare-cap {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.06em;
  text-transform: uppercase; color: var(--sg-muted); margin: 0 0 28px;
}
.apt-row {
  display: grid; grid-template-columns: 1.4fr 1.1fr 0.6fr;
  border-bottom: 1px solid var(--sg-rule); font-size: 15px;
}
.apt-row > span { padding: 12px 16px; }
.apt-row-head {
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.08em;
  text-transform: uppercase; color: var(--sg-muted);
  border-bottom: 1.5px solid var(--sg-ink);
}
.apt-row-apt { border-left: 3px solid var(--sg-madder); }
.apt-own { color: var(--sg-muted); }
.apt-vol { font-variant-numeric: tabular-nums; font-weight: 600; text-align: right; }
.apt-row-apt .apt-vol { font-weight: 700; color: var(--sg-ink); }
.apt-maps { padding-top: 28px; padding-bottom: 8px; }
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
.apt-cost {
  font-family: var(--sg-font-mono); font-size: 14px; letter-spacing: 0.02em;
  color: var(--sg-madder); margin: 16px 0 0;
}
.apt-phone {
  padding-top: 48px; padding-bottom: 56px;
  border-bottom: 1.5px solid var(--sg-ink);
}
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
.apt-sku + .apt-sku { border-top: 1px solid var(--sg-rule); }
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
  .apt-disp { font-size: clamp(64px, 18vw, 88px); }
  .apt-leak { grid-template-columns: 64px 1fr; gap: 4px 14px; }
}
@media (max-width: 720px) {
  .apt-split { grid-template-columns: 1fr; }
  .apt-split-l { border-right: none; border-bottom: 1.5px solid var(--sg-rule); }
  .apt-row, .apt-row-head { grid-template-columns: 1fr; }
  .apt-row > span { padding: 4px 16px; }
  .apt-row > span:first-child { padding-top: 12px; }
  .apt-row > span:last-child { padding-bottom: 12px; text-align: left; }
  .apt-own { font-size: 13px; }
}
`
