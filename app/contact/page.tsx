'use client';

import { useState } from 'react';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Btn } from '@/components/Btn';

export default function ContactPage() {
  const [spend, setSpend] = useState('$2–10k');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="wf">
      <Nav />

      <section className="sec" style={{ borderBottom: 'none' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'start' }}>
            {/* Left column */}
            <div>
              <div className="eyebrow">Contact</div>
              <h1 className="h1" style={{ marginTop: 10 }}>15 minutes. Your accounts open. No deck.</h1>
              <p className="lead">We&apos;ll show you exactly what we&apos;d change in week one. The audit is yours either way — take it to another agency if you want.</p>

              <div style={{ marginTop: 40, display: 'grid', gap: 18 }}>
                {[
                  ['Sales', 'hello@serviceghost.com', 'Demos, pricing, anything sales.'],
                  ['Support', 'help@serviceghost.com', 'Customers: open a ticket from your dashboard.'],
                  ['Press', 'press@serviceghost.com', 'Comments, quotes, interviews.'],
                  ['Partnerships', 'partners@serviceghost.com', 'Agencies, integrations, referrals.'],
                ].map(([n, e, d]) => (
                  <div key={n} style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
                    <div className="mono muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em' }}>{n}</div>
                    <div className="h4" style={{ marginTop: 4 }}>{e}</div>
                    <div className="body muted" style={{ marginTop: 4 }}>{d}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 32, padding: 22, background: 'var(--ink)', color: '#e8e3d6', borderRadius: 8 }}>
                <div className="eyebrow" style={{ color: 'var(--accent)' }}>Offices</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 12 }}>
                  <div>
                    <div style={{ fontWeight: 600, color: '#fff' }}>Austin, TX</div>
                    <div className="body" style={{ color: '#bdb59d', marginTop: 4 }}>2110 E 6th St<br />Suite 200<br />Austin, TX 78702</div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#fff' }}>Lisbon</div>
                    <div className="body" style={{ color: '#bdb59d', marginTop: 4 }}>Av. da Liberdade 18<br />4º andar<br />1250-145 Lisboa</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column — form */}
            <div style={{ background: '#fbf8ee', border: '1px solid var(--line)', borderRadius: 12, padding: 32 }}>
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ fontSize: 48 }}>👻</div>
                  <div className="h3" style={{ marginTop: 16 }}>We got it.</div>
                  <p className="body muted" style={{ marginTop: 8 }}>A real human will reply within 4 hours. Expect a calendar link, not a deck.</p>
                </div>
              ) : (
                <>
                  <div className="h3">Tell us about your business.</div>
                  <p className="body muted" style={{ marginTop: 6 }}>A real human reads every form. We reply within 4 hours during the week.</p>
                  <form style={{ display: 'grid', gap: 16, marginTop: 24 }} onSubmit={handleSubmit}>
                    {[
                      ['Your name', 'Mira Davies', 'text'],
                      ['Work email', 'mira@yourbusiness.com', 'email'],
                      ['Business name', 'Acme Plumbing', 'text'],
                      ['Website', 'acmeplumbing.com', 'url'],
                    ].map(([l, p, t]) => (
                      <label key={l} style={{ display: 'grid', gap: 6 }}>
                        <span className="mono muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em' }}>{l}</span>
                        <input
                          type={t}
                          placeholder={p}
                          style={{ padding: '12px 14px', border: '1px solid var(--line-2)', borderRadius: 4, background: 'var(--bg)', fontSize: 14, fontFamily: 'var(--font-sans)', outline: 'none' }}
                        />
                      </label>
                    ))}
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span className="mono muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em' }}>Monthly ad spend</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {['< $2k', '$2–10k', '$10–25k', '$25k+'].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setSpend(r)}
                            style={{
                              flex: 1, padding: '10px 4px',
                              border: '1px solid var(--line-2)',
                              background: spend === r ? 'var(--ink)' : 'var(--bg)',
                              color: spend === r ? 'var(--bg)' : 'var(--ink)',
                              borderRadius: 4, fontSize: 12, fontFamily: 'var(--font-mono)',
                              cursor: 'pointer',
                            }}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </label>
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span className="mono muted" style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em' }}>What are you trying to grow?</span>
                      <textarea
                        rows={4}
                        placeholder="More booked jobs in Q3. Currently spending $4k/mo on Meta, no Google yet. Cost-per-lead is $58, want to get to $30."
                        style={{ padding: '12px 14px', border: '1px solid var(--line-2)', borderRadius: 4, background: 'var(--bg)', fontSize: 14, fontFamily: 'var(--font-sans)', resize: 'vertical', outline: 'none' }}
                      />
                    </label>
                    <div style={{ marginTop: 8 }}>
                      <Btn variant="accent" size="lg" type="submit" arrow>Send — book a demo</Btn>
                    </div>
                    <div className="mono muted" style={{ fontSize: 11 }}>By submitting you agree to our Privacy Policy. We hate spam too.</div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
