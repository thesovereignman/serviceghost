/** Live container for serviceghost.ai. */
export const GTM_CONTAINER_ID = 'GTM-KFQ9MKGD'

/**
 * Google's container snippet: create dataLayer, push gtm.start, load gtm.js.
 * `gtag` stays on `window` so tags and page code can push into the same dataLayer.
 * https://developers.google.com/tag-platform/tag-manager/web
 */
export const GTM_BOOTSTRAP = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`

export function googleTagManagerHeadMarkup(): string {
  return `<script id="google-tag-manager">${GTM_BOOTSTRAP}</script>`
}

export function googleTagManagerNoScriptMarkup(): string {
  return `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
}

/** Insert the standard install into a standalone HTML document (route handlers that skip the root layout). */
export function injectGoogleTagManager(html: string): string {
  if (html.includes(`id=${GTM_CONTAINER_ID}`) || html.includes('id="google-tag-manager"')) return html

  const script = googleTagManagerHeadMarkup()
  const noscript = googleTagManagerNoScriptMarkup()
  const head = html.search(/<\/head\s*>/i)
  const withHead = head === -1 ? script + html : html.slice(0, head) + script + html.slice(head)
  const body = withHead.match(/<body\b[^>]*>/i)
  if (!body || body.index === undefined) return withHead + noscript
  const at = body.index + body[0].length
  return withHead.slice(0, at) + noscript + withHead.slice(at)
}
