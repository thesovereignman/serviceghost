'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { Footer } from '@/components/Footer';
import { Box } from '@/components/Box';
import { Btn } from '@/components/Btn';
import { Chip } from '@/components/Chip';
import { POSTS } from '@/components/data';

const FILTERS = ['All', 'Playbook', 'Teardown', 'Field notes', 'Opinion', 'Changelog'];

export default function BlogPage() {
  const [email, setEmail] = useState('');

  return (
    <div className="wf">
      <Nav />

      <section className="sec">
        <div className="wf-inner">
          <div className="eyebrow">Blog</div>
          <h1 className="h1" style={{ marginTop: 10, maxWidth: 720 }}>Field notes from inside the funnel.</h1>
          <p className="lead">Playbooks, teardowns and the occasional rant — from operators who run growth for 600+ SMBs every day.</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 26, flexWrap: 'wrap' }}>
            {FILTERS.map((t, i) => <Chip key={t} tone={i === 0 ? 'yellow' : ''}>{t}</Chip>)}
          </div>
        </div>
      </section>

      {/* Featured post */}
      <section style={{ padding: '0 0 56px' }}>
        <div className="wf-inner">
          <div className="card" style={{ padding: 0, display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: 0, overflow: 'hidden' }}>
            <Box ratio="4/3" label="cover image" style={{ borderRadius: 0, border: 'none' }} />
            <div style={{ padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <Chip tone="coral">Featured · Teardown</Chip>
              <div className="h2" style={{ fontSize: 32, marginTop: 14, lineHeight: 1.15 }}>The 90-day teardown: how we got a 12-table restaurant to a 6-week waitlist with $1,200 of ad spend.</div>
              <div className="body muted" style={{ marginTop: 14 }}>A full breakdown of what shipped, what flopped, and the three SMS flows that did most of the work.</div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 22 }}>
                <Box w={32} h={32} diag={false} style={{ borderRadius: '50%' }} />
                <span className="body">Wren Halevi · 14 min</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Posts grid */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="wf-inner">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22 }}>
            {POSTS.map((post) => (
              <article key={post.slug}>
                <Link href={`/blog/${post.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
                  <Box ratio="4/3" label="cover" />
                  <div className="mono muted" style={{ fontSize: 11, marginTop: 14, letterSpacing: '.08em', textTransform: 'uppercase' }}>{post.cat} · {post.time}</div>
                  <div className="h3" style={{ fontSize: 19, marginTop: 8, lineHeight: 1.25 }}>{post.title}</div>
                  <div className="body muted" style={{ marginTop: 10, fontSize: 13 }}>{post.author} · May 2026</div>
                </Link>
              </article>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 48 }}>
            <Btn variant="default" size="lg">Load more posts</Btn>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="sec" style={{ background: 'var(--ink)', color: '#e8e3d6', borderBottom: 'none' }}>
        <div className="wf-inner" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }}>
          <div>
            <h2 className="h2" style={{ color: '#fff' }}>The Friday Ghost</h2>
            <p className="body" style={{ color: '#bdb59d', marginTop: 10, maxWidth: 460 }}>One playbook, one teardown, one rant — every Friday. 12,400 SMBs read it.</p>
          </div>
          <form style={{ display: 'flex', gap: 8 }} onSubmit={(e) => e.preventDefault()}>
            <input
              placeholder="your@business.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ flex: 1, padding: '14px 16px', borderRadius: 4, border: 'none', fontFamily: 'var(--font-sans)', fontSize: 14 }}
            />
            <Btn variant="accent" size="lg" type="submit" arrow>Subscribe</Btn>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
