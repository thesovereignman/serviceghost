'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { Btn } from './Btn';
import { Box } from './Box';

const NAV_LINKS = ['Products', 'Solutions', 'Pricing', 'Customers', 'Blog', 'Docs'];

const PRODUCTS_ITEMS = [
  ['Consult Desk', 'Free AI assessment · from $20', '/consult'],
  ['Ad Campaigns AI', 'Auto-bid Meta + Google', '/products/ad-campaigns-ai'],
  ['Content Engine', 'SEO pages at scale', '/products/content-engine'],
  ['Lifecycle Loops', 'Email + SMS automation', '/products/lifecycle-loops'],
  ['Creative Studio', 'AI-generated assets', '/products/creative-studio'],
  ['Attribution Lens', 'Cross-channel analytics', '/products/attribution-lens'],
  ['Custom Agents', 'Build your own workflow', '/products/custom-agents'],
];

const SOLUTIONS_ITEMS = [
  ['Local services', 'HVAC, dental, legal, more', '/solutions/local-services'],
  ['Restaurants & retail', 'Drive foot traffic + repeat', '/solutions/restaurants-retail'],
  ['eCommerce', 'Shopify & WooCommerce', '/solutions/ecommerce'],
  ['Home services', 'Lead gen for trades', '/solutions/home-services'],
  ['Franchises', 'Multi-location ops', '/solutions/franchises'],
  ['Agencies', 'White-label our stack', '/solutions/agencies'],
];

function MegaMenu({ kind }: { kind: 'products' | 'solutions' }) {
  const items = kind === 'products' ? PRODUCTS_ITEMS : SOLUTIONS_ITEMS;
  return (
    <div className="megamenu">
      <div>
        <div className="eyebrow">{kind === 'products' ? 'Products' : 'Solutions'}</div>
        <div className="h3" style={{ marginBottom: 8 }}>
          {kind === 'products' ? 'A growth team in your stack.' : 'Built for the way SMBs actually grow.'}
        </div>
        <div className="body muted">Done-for-you outcomes powered by composable AI agents.</div>
        <Link href={`/${kind}`} style={{ display: 'inline-block', marginTop: 14, fontSize: 13, fontFamily: 'var(--font-mono)' }}>
          See all {kind === 'products' ? 'products' : 'solutions'} →
        </Link>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {items.map(([t, d, href]) => (
          <Link key={t} href={href} className="megamenu-item">
            <div style={{ fontSize: 13, fontWeight: 600 }}>{t}</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{d}</div>
          </Link>
        ))}
      </div>
      <div style={{ background: 'var(--bg-2)', borderRadius: 8, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="eyebrow">Start here</div>
        <Box ratio="4/3" label="Consult Desk" />
        <div style={{ fontSize: 13, fontWeight: 600 }}>Consult Desk</div>
        <div style={{ fontSize: 12, color: 'var(--muted)' }}>Free AI assessment. Find the leak, then pick the stack.</div>
        <Link href="/consult" style={{ fontSize: 12, fontFamily: 'var(--font-mono)' }}>Get your free assessment →</Link>
      </div>
    </div>
  );
}

interface NavProps {
  dark?: boolean;
  cta?: string;
}

export function Nav({ dark, cta = 'Get a demo' }: NavProps) {
  const [openMenu, setOpenMenu] = useState<'products' | 'solutions' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (link: string) => {
    if (link === 'Products') return pathname.startsWith('/products');
    if (link === 'Solutions') return pathname.startsWith('/solutions');
    if (link === 'Pricing') return pathname === '/pricing';
    if (link === 'Customers') return pathname === '/customers';
    if (link === 'Blog') return pathname.startsWith('/blog');
    return false;
  };

  const linkHref = (link: string) => {
    const map: Record<string, string> = {
      Products: '/products',
      Solutions: '/solutions',
      Pricing: '/pricing',
      Customers: '/customers',
      Blog: '/blog',
      Docs: '#',
    };
    return map[link] || '#';
  };

  const toggleMenu = (link: string) => {
    if (link === 'Products') setOpenMenu(openMenu === 'products' ? null : 'products');
    else if (link === 'Solutions') setOpenMenu(openMenu === 'solutions' ? null : 'solutions');
    else setOpenMenu(null);
  };

  return (
    <>
      {openMenu && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 40 }}
          onClick={() => setOpenMenu(null)}
        />
      )}
      <nav
        className="wf-nav"
        style={dark ? { background: '#161616', color: '#e8e3d6', borderBottomColor: '#2a2a2a' } : {}}
      >
        <div className="nav-left">
          <Logo inverted={dark} />
          <div className="nav-links">
            {NAV_LINKS.map((link) => {
              const hasMega = link === 'Products' || link === 'Solutions';
              const menuKey = link.toLowerCase() as 'products' | 'solutions';
              const active = isActive(link);
              return hasMega ? (
                <button
                  key={link}
                  onClick={() => toggleMenu(link)}
                  style={{
                    background: 'none', border: 'none', padding: 0,
                    fontFamily: 'var(--font-sans)', fontSize: 13, cursor: 'pointer',
                    color: active ? 'var(--ink)' : dark ? '#c5c1b5' : 'var(--ink-2)',
                    fontWeight: active ? 600 : 400,
                    borderBottom: active ? '2px solid var(--accent)' : 'none',
                    paddingBottom: active ? 2 : 0,
                  }}
                >
                  {link} ▾
                </button>
              ) : (
                <Link
                  key={link}
                  href={linkHref(link)}
                  style={{
                    color: active ? 'var(--ink)' : dark ? '#c5c1b5' : 'var(--ink-2)',
                    fontWeight: active ? 600 : 400,
                    borderBottom: active ? '2px solid var(--accent)' : 'none',
                    paddingBottom: active ? 2 : 0,
                  }}
                >
                  {link}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="nav-right">
          <Link href="/contact" style={{ fontSize: 12, color: 'var(--muted)' }} className="hide-mobile">Sign in</Link>
          <Btn variant="accent" size="sm" href="/contact" arrow>{cta}</Btn>
          <button
            className="nav-burger"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span />
          </button>
        </div>
        {openMenu && <MegaMenu kind={openMenu} />}
        <div className={`nav-mobile-panel${mobileOpen ? ' open' : ''}`}>
          <Link href="/products" onClick={() => setMobileOpen(false)}>Products</Link>
          <Link href="/consult" onClick={() => setMobileOpen(false)}>Consult Desk</Link>
          <Link href="/solutions" onClick={() => setMobileOpen(false)}>Solutions</Link>
          <Link href="/pricing" onClick={() => setMobileOpen(false)}>Pricing</Link>
          <Link href="/customers" onClick={() => setMobileOpen(false)}>Customers</Link>
          <Link href="/blog" onClick={() => setMobileOpen(false)}>Blog</Link>
          <Link href="/manifesto" onClick={() => setMobileOpen(false)}>Manifesto</Link>
          <Link href="/about" onClick={() => setMobileOpen(false)}>About</Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)}>Contact</Link>
        </div>
      </nav>
    </>
  );
}
