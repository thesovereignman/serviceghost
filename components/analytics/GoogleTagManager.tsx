import { GTM_BOOTSTRAP, GTM_CONTAINER_ID } from "@/lib/analytics/gtm";

/**
 * Official GTM container snippet. Render this inside `<head>`.
 * Next's `beforeInteractive` Script queues the code on `self.__next_s` and
 * replays it before hydration, so view-source would not show Google's install.
 */
export function GoogleTagManagerScript() {
  return (
    <script
      id="google-tag-manager"
      dangerouslySetInnerHTML={{ __html: GTM_BOOTSTRAP }}
    />
  );
}

/** Noscript iframe fallback. Render this as the first child of `<body>`. */
export function GoogleTagManagerNoScript() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
