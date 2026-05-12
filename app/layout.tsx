import type { Metadata } from 'next';
import { Bricolage_Grotesque, Outfit, Fira_Code } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
  axes: ['opsz', 'wdth'],
});
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit', display: 'swap' });
const firaCode = Fira_Code({ subsets: ['latin'], variable: '--font-fira', display: 'swap' });

export const metadata: Metadata = {
  title: 'Service Ghost — AI Marketing for SMBs',
  description: 'AI-powered ad campaigns, SEO, lifecycle automation, and creative—done for you. Marketing that ships every Friday.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${outfit.variable} ${firaCode.variable}`}>
      <body>
        {children}
      </body>
    </html>
  );
}
