import type { Metadata } from 'next'
import Script from 'next/script'
import '@/app/daylight.css'
import { DaylightNav } from '@/components/daylight/nav'
import { DaylightFooter } from '@/components/daylight/footer'

export const metadata: Metadata = {
  title: { template: '%s — Service Ghost', default: 'Service Ghost' },
  description:
    'Ghost System for high-ticket trades: a website you own, a phone agent, and a Google profile that works. Live in 72 business hours. Across the US.',
}

/** Marketing shell — Paper Ghost Daylight. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="sg-daylight">
      {/* ELU Analytics — marketing routes only. React 19 hoists async scripts into <head>. */}
      <script async src="https://elu.dev/v1/elu_pk_live_JySz07751T7Qr7eyla4QlubIss.js"></script>
      <DaylightNav />
      {children}
      <DaylightFooter />
      <Script id="widgo-bootstrap" strategy="afterInteractive">
        {`
          window.widgoConfig = {
            orgId: "org_ddaf485d54d7486e",
            aiUrl: "https://ai.widgo.ai"
          };
          (function () {
            var script = document.createElement("script");
            script.async = true;
            script.src = "https://cdn.widgo.ai/widgo.js";
            document.body.appendChild(script);
          })();
        `}
      </Script>
    </div>
  )
}
