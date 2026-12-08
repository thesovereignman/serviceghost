import { Barlow_Condensed } from 'next/font/google'

/**
 * Barlow Condensed 800: the display face for v2 trade pages and the dark trade-page
 * nav wordmark. Exposed as --tv2-display on the marketing shell.
 */
export const displayFont = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['800'],
  display: 'swap',
  variable: '--tv2-display',
})
