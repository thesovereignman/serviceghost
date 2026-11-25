import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Geist, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AnalyticsProviders } from "@/components/analytics/AnalyticsProviders";
import { GoogleTagManagerNoScript, GoogleTagManagerScript } from "@/components/analytics/GoogleTagManager";
import { WhopPixel } from "@/components/analytics/WhopPixel";
import { TrackingConsentBanner } from "@/components/analytics/TrackingConsent";
import { JsonLd } from "@/components/seo/JsonLd";
import { graphSchema, organizationSchema, personSchema, websiteSchema } from "@/lib/seo/jsonld";
import { defaultOgImages } from "@/lib/seo/metadata";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo/site";

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

/** Marketing eyebrows (400) + Daylight UI labels (500). */
const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

// Meta asset 1378059630526716: last checked 2026-10-25. Recheck in Business
// Settings before release; this tag alone does not activate tracking.
const metaDomainVerification = process.env.SG_META_DOMAIN_VERIFICATION
  || "ek0509uoicl4h2swqklh5vxj8ck5kp";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s — ${SITE_NAME}`,
    default: `${SITE_NAME} — Ghost System for high-ticket trades`,
  },
  description:
    "Missed and after-hours calls get answered and handed off to your lead manager. Live lead-capture site in 72 business hours for high-ticket trades — across the US.",
  // Brand ghost mark — SVG + generated app/icon.png (file convention). No blank default .ico.
  icons: {
    icon: [
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/icon.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/brand/favicon.svg",
  },
  // Outward Set.dc.html §2a — explicit images so page-level openGraph never drops the card
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: `${SITE_URL}/`,
    images: [...defaultOgImages],
  },
  twitter: {
    card: "summary_large_image",
    images: [absoluteUrl("/twitter-image")],
  },
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  verification: {
    other: { "facebook-domain-verification": metaDomainVerification },
  },
};

/** Wool paper chrome — Logo Assets.dc.html */
export const viewport: Viewport = {
  themeColor: "#F5F0E3",
};

const rootJsonLd = graphSchema(organizationSchema(), websiteSchema(), personSchema());

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${instrumentSerif.variable} ${geistSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        <GoogleTagManagerScript />
      </head>
      <body className="min-h-full flex flex-col">
        <GoogleTagManagerNoScript />
        <JsonLd data={rootJsonLd} />
        <WhopPixel />
        <AnalyticsProviders>{children}</AnalyticsProviders>
        <TrackingConsentBanner />
      </body>
    </html>
  );
}
