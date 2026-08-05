'use client'

// The Dealone offer page, ported from its standalone Vite build.
//
// This is the client boundary for the whole offer: the reveal animation below
// needs an effect, so everything it renders ships to the browser. Next still
// server-renders the markup, and the social tags come from the server component
// in app/(marketing)/dealone/page.tsx, so crawlers and link unfurlers see a
// complete page.
//
// Everything visual is driven by dealone.css, which is scoped under .dealone —
// the wrapper below is what makes that scoping work, so don't remove it.
import { useEffect } from 'react'
import Nav from './Nav'
import Hero from './Hero'
import Problem from './Problem'
import HowItWorks from './HowItWorks'
import Demo from './Demo'
import Benefits from './Benefits'
import Pricing from './Pricing'
import Faq from './Faq'
import FinalCta from './FinalCta'
import Footer from './Footer'

export default function DealoneLanding() {
  // Entrance animation: elements enter from scale(0.95) + opacity 0, ease-out,
  // staggered via each element's --d delay. Respects prefers-reduced-motion.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach((el) => el.classList.add('in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="dealone" id="top">
      <Nav />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <Demo />
        <Benefits />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  )
}
