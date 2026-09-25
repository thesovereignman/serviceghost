/**
 * Paths that carry a private capability token or operator data: client
 * analytics (PostHog, attribution capture) never load there, so no token
 * reaches a URL property. Kept dependency-free for client analytics.
 *
 * - /email/unsubscribe/<token> and /api/email/*: the brand-wide "stop all"
 *   link, whose token is a working opt-out and names the recipient hash.
 * - /scorecard/<prospectId>: the private link Path A emails to a prospect
 *   (the public /scorecard/demo stays measured).
 */
export function isPrivatePlatformPath(pathname: string) {
  return pathname === '/portal' || pathname.startsWith('/portal/') ||
    pathname === '/api/platform-auth' || pathname.startsWith('/api/platform-auth/') ||
    /^\/assessment\/(result|confirm|unsubscribe)(\/|$)/.test(pathname) ||
    pathname === '/api/assessment' || pathname.startsWith('/api/assessment/') ||
    /^\/email\/unsubscribe(\/|$)/.test(pathname) ||
    pathname === '/api/email' || pathname.startsWith('/api/email/') ||
    /^\/scorecard\/(?!demo(?:\/|$))[^/]+/.test(pathname)
}
