'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { isSafeThirdPartyUrl } from '@/lib/analytics/internal'

/** Preserve chat on ordinary marketing pages without loading it on prefill URLs. */
export function SafeWidgoWidget() {
  const pathname = usePathname()
  if (pathname === '/assessment'
    || typeof window === 'undefined'
    || !isSafeThirdPartyUrl(pathname || '/', window.location.search)) return null

  return (
    <Script id="widgo-bootstrap" strategy="afterInteractive">
      {`
        window.widgoConfig = { orgId: "org_ddaf485d54d7486e", aiUrl: "https://ai.widgo.ai" };
        (function () {
          var script = document.createElement("script");
          script.async = true;
          script.src = "https://cdn.widgo.ai/widgo.js";
          document.body.appendChild(script);
        })();
      `}
    </Script>
  )
}
