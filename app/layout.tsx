import type { Metadata } from "next";
import "./globals.css";
import { AnalyticsProviders } from "@/components/analytics/AnalyticsProviders";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://serviceghost.ai"
  ),
  title: "Service Ghost",
  description: "AI-powered marketing for SMBs. Done for you. Billed on outcomes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AnalyticsProviders>{children}</AnalyticsProviders>
      </body>
    </html>
  );
}
