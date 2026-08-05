import type { Metadata } from 'next'
import ReactDOM from 'react-dom'
import DealoneLanding from '@/components/dealone/DealoneLanding'
import './dealone.css'

const TITLE = 'Get your first paying customer — or pay nothing'
const DESCRIPTION =
  'For bootstrapped founders: Dealone finds your three likeliest buyers, writes the outreach in your voice, and you pay only after your first sale closes.'
const PATH = '/dealone'

// Link unfurlers need absolute URLs, and Next only builds those from a
// metadataBase — without one the og:image resolves against localhost. Previews get
// their own origin so a shared preview link shows its own card.
const ORIGIN = process.env.VERCEL_ENV === 'production'
  ? 'https://serviceghost.ai'
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : 'http://localhost:3000'

// This page keeps its own title rather than the "%s — Service Ghost" template the
// marketing group applies: the headline is the offer, and a suffix would push the
// promise out of a search result and a link preview.
export const metadata: Metadata = {
  metadataBase: new URL(ORIGIN),
  title: { absolute: `${TITLE} | Dealone` },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: 'website',
    siteName: 'Dealone',
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    images: [{ url: `${PATH}/og.jpg`, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: [`${PATH}/og.jpg`],
  },
}

export default function DealonePage() {
  // The standalone build preloaded both faces from its <head>. The headline is the
  // LCP element, so without this it renders in the fallback face and reflows.
  for (const font of ['sora', 'inter']) {
    ReactDOM.preload(`/dealone/fonts/${font}.woff2`, {
      as: 'font',
      type: 'font/woff2',
      crossOrigin: 'anonymous',
    })
  }

  return <DealoneLanding />
}
