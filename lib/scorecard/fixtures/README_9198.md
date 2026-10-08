# Advanced Prop Tech: website + job-capture fixtures (recorded 2026-10-07 PT)

- crawl-advanced-prop-tech.json: sourced job-capture/website facts (URL + evidence per fact)
- crawl/: raw HTML for all 6 sitemap pages + 4 probe 404s, headers, TLS cert, crt.sh log, rendered DOM/screenshots (headless Chrome), wp-json pages/posts, sales-sheet PDF
- pagespeed-{mobile,desktop}-advanced-prop-tech.json: raw Google PSI v5 response (see status in psi-attempts log)
- dfs-lighthouse-{mobile,desktop}-advanced-prop-tech.json: DataForSEO hosted Lighthouse. Fails with INSECURE_DOCUMENT_REQUEST (expired cert), cost $0
- lighthouse-local-{mobile,desktop}-advanced-prop-tech.json: Lighthouse 12 run on the box with --ignore-certificate-errors.
  FALLBACK ONLY: real visitors and Google's hosted tools can't load the page over https. Use it for directional speed numbers, not as "Google PageSpeed".

KEY FACT: the TLS certificate expired 2026-08-31 09:12 PT and has not been renewed (crt.sh). Browsers show "Your connection is not private".

PSI status: keyless calls returned HTTP 429 (shared keyless daily quota exhausted) at 23:24 PT and again after the midnight-PT reset (00:02 PT).
Raw 429 bodies are saved as pagespeed-*-advanced-prop-tech.429-error.json. No PAGESPEED_API_KEY on the box.
Even with a key, PSI would almost certainly return INSECURE_DOCUMENT_REQUEST (DataForSEO's hosted Lighthouse did), because the cert expired.
