/** Raw report HTML has no consent UI, so optional analytics must stay absent. */
export const REPORT_CONTENT_SECURITY_POLICY =
  "script-src 'self' 'unsafe-inline' https://unpkg.com; connect-src 'self'"

/** Older saved reports may contain the former inline PostHog bootstrap. */
export function stripLegacyReportAnalytics(html: string): string {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, (script) => {
    return /\b(?:window\.)?posthog\b/i.test(script)
      || /(?:us\.i\.posthog\.com|eu\.i\.posthog\.com)\//i.test(script)
      ? ''
      : script
  })
}
