import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Geist, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { AnalyticsProviders } from "@/components/analytics/AnalyticsProviders";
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

/** Marketing eyebrows/UI mono — single weight to cut font preloads. */
const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s — ${SITE_NAME}`,
    default: `${SITE_NAME} — Job Capture for money trades`,
  },
  description:
    "Missed calls become booked jobs. Live lead-capture site in 72 business hours for roofing, HVAC, plumbing, and electrical — across the US.",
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
    url: SITE_URL,
    images: [...defaultOgImages],
  },
  twitter: {
    card: "summary_large_image",
    images: [absoluteUrl("/twitter-image")],
  },
  alternates: {
    canonical: SITE_URL,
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
        <script async src="https://elu.dev/v1/elu_pk_live_JySz07751T7Qr7eyla4QlubIss.js"></script>
      </head>
      <body className="min-h-full flex flex-col">
        <JsonLd data={rootJsonLd} />
        <AnalyticsProviders>{children}</AnalyticsProviders>
      </body>
    </html>
  );
}
