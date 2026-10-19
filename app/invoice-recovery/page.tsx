import type { Metadata } from 'next';
import InvoiceRecovery from './InvoiceRecovery';

const title = 'Invoice Recovery for Restaurants | Service Ghost';
const description =
  'Service Ghost Invoice Recovery checks restaurant invoices against signed contracts and tracks credits. Register for a free 90-day lookback of one distributor.';
const url = 'https://serviceghost.ai/invoice-recovery';
const image = {
  url: 'https://serviceghost.ai/invoice-recovery/hero.webp',
  width: 1120,
  height: 1400,
  alt: 'Restaurant distributor invoice on a clipboard with line items marked for review.',
};

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  // Early-access preview: enable indexing only after the Firestore capture is verified.
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
  openGraph: {
    title,
    description,
    url,
    siteName: 'Service Ghost',
    type: 'website',
    locale: 'en_US',
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image.url],
  },
};

export default function InvoiceRecoveryPage() {
  return <InvoiceRecovery />;
}
