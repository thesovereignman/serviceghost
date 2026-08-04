import Link from 'next/link';
import { Logo } from './Logo';
import { Box } from './Box';

export function Footer() {
  return (
    <footer className="wf-foot">
      <div className="brand">
        <Logo inverted />
        <div style={{ fontSize: 13, marginTop: 14, color: '#bdb59d', maxWidth: 280 }}>
          We are the growth team SMBs hire when they don't want to hire a growth team. Built on agents, billed on outcomes.
        </div>
        <div style={{ marginTop: 18, display: 'flex', gap: 8 }}>
          {['X', 'Li', 'GH'].map((s) => (
            <div key={s} style={{ width: 32, height: 32, background: '#2a2a2a', border: '1px solid #333', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8a8579', fontSize: 11, fontFamily: 'var(--font-mono)', cursor: 'pointer' }}>{s}</div>
          ))}
        </div>
      </div>
      <div>
        <h5>Products</h5>
        <ul>
          <li><Link href="/consult">Consult Desk</Link></li>
          {['Ad Campaigns AI', 'Content Engine', 'Lifecycle Loops', 'Creative Studio', 'Attribution Lens', 'Custom Agents'].map(p => (
            <li key={p}><Link href={`/products/${p.toLowerCase().replace(/ /g, '-')}`}>{p}</Link></li>
          ))}
        </ul>
      </div>
      <div>
        <h5>Solutions</h5>
        <ul>
          {['Local services', 'Restaurants', 'eCommerce', 'Home services', 'Franchises', 'Agencies'].map(s => (
            <li key={s}><Link href={`/solutions/${s.toLowerCase().replace(/ /g, '-')}`}>{s}</Link></li>
          ))}
        </ul>
      </div>
      <div>
        <h5>Resources</h5>
        <ul>
          {[['Blog', '/blog'], ['Case studies', '/customers'], ['Manifesto', '/manifesto'], ['Changelog', '#'], ['Templates', '#'], ['API', '#']].map(([n, h]) => (
            <li key={n}><Link href={h}>{n}</Link></li>
          ))}
        </ul>
      </div>
      <div>
        <h5>Company</h5>
        <ul>
          {[['About', '/about'], ['Customers', '/customers'], ['Pricing', '/pricing'], ['Careers', '#'], ['Contact', '/contact'], ['Press', '#']].map(([n, h]) => (
            <li key={n}><Link href={h}>{n}</Link></li>
          ))}
        </ul>
      </div>
      <div className="wf-foot-bot">
        <div>© 2026 Service Ghost, Inc. · SOC 2 Type II</div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link href="#">Terms</Link>
          <Link href="#">Privacy</Link>
          <Link href="#">Security</Link>
        </div>
      </div>
    </footer>
  );
}
