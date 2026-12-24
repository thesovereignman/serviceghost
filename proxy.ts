import { NextResponse, type NextRequest } from 'next/server'
import {
  SESSION_COOKIE,
  SESSION_REFRESH_THRESHOLD_SECONDS,
  createSession,
  getSessionAgeSeconds,
  sessionCookieOptions,
} from '@/lib/auth/password'
import {
  acquisitionHomeUrl,
  shouldSkipAcquisitionRedirect,
} from '@/lib/acquisition-redirect'

/**
 * Next 16 file convention: `proxy.ts` (formerly `middleware.ts`).
 *
 * Two jobs, in order:
 *
 * 1. Wildcard tenant subdomains — `bowen.serviceghost.dev` rewrites to
 *    `/t/bowen` (same app, tenant resolved by slug in the page). The
 *    root domain comes from NEXT_PUBLIC_APP_URL; `sub.localhost` works
 *    in dev. Reserved subdomains (www, app, …) fall through to the
 *    main site. No DB access here — unknown slugs 404 in the page.
 *
 * 2. Single-user password gate with sliding session refresh for
 *    /dashboard, /api/jobs and /ops (lead triage shows lead PII)
 *    (production only):
 *      a. Verify the ph_session cookie HMAC + expiry. Invalid → /login.
 *      b. If valid AND older than SESSION_REFRESH_THRESHOLD, mint a
 *         fresh one — active users stay logged in indefinitely without
 *         us issuing immortal cookies.
 *
 * Public paths (Apify/CRM webhooks, health, cron, login, static assets)
 * bypass the auth gate via the needsAuth path check below.
 */

// Subdomains that are never tenants — they belong to the main app/infra.
// Mirrors RESERVED_SLUGS in lib/tenants/slug.ts (proxy must not import
// app modules that pull in db/env).
const RESERVED_SUBDOMAINS = new Set(['www', 'app', 'admin', 'api', 'staging', 'dev'])

function tenantSlugFromHost(host: string | null): string | null {
  if (!host) return null
  const hostname = host.split(':')[0].toLowerCase()

  // Dev convenience: bowen.localhost:3000 → slug 'bowen'
  let root = 'localhost'
  if (hostname !== 'localhost' && !hostname.endsWith('.localhost')) {
    try {
      root = new URL(process.env.NEXT_PUBLIC_APP_URL ?? '').hostname.replace(/^www\./, '')
    } catch {
      return null
    }
  }

  if (hostname === root || !hostname.endsWith(`.${root}`)) return null
  const sub = hostname.slice(0, -(root.length + 1))
  // Nested subdomains (a.b.root) and reserved names are not tenants.
  if (!sub || sub.includes('.') || RESERVED_SUBDOMAINS.has(sub)) return null
  return sub
}

export function proxy(request: NextRequest) {
  const isProduction = process.env.NODE_ENV === 'production'
  const { pathname } = request.nextUrl

  // --- 0. Acquisition: every public subpage 301s to the root landing page.
  const slug = tenantSlugFromHost(request.headers.get('host'))
  if (!slug && !shouldSkipAcquisitionRedirect(pathname)) {
    return NextResponse.redirect(acquisitionHomeUrl(request.nextUrl.search), 301)
  }

  // --- 1. Tenant subdomain rewrite --------------------------------------
  if (slug && !pathname.startsWith('/t/') && !pathname.startsWith('/api/')) {
    const url = request.nextUrl.clone()
    url.pathname = `/t/${slug}${pathname === '/' ? '' : pathname}`
    return NextResponse.rewrite(url)
  }

  // --- 2. Auth gate ------------------------------------------------------
  const needsAuth =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/api/jobs') ||
    pathname === '/ops' ||
    pathname.startsWith('/ops/')

  if (!needsAuth || !isProduction) {
    return NextResponse.next()
  }

  const cookie = request.cookies.get(SESSION_COOKIE)?.value
  const ageSeconds = getSessionAgeSeconds(cookie)

  if (ageSeconds === null) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    return NextResponse.redirect(url)
  }

  const response = NextResponse.next()

  if (ageSeconds > SESSION_REFRESH_THRESHOLD_SECONDS) {
    // Cookie is old but still valid — slide it forward. The
    // request is still authorized, the user just gets a fresh
    // cookie attached to this response.
    response.cookies.set(
      SESSION_COOKIE,
      createSession(),
      sessionCookieOptions(isProduction)
    )
  }

  return response
}

export const config = {
  // Everything except Next internals and static assets — the subdomain
  // rewrite must see every page request. The auth gate narrows itself
  // back down via the needsAuth check above.
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2|css|js|txt|xml)$).*)',
  ],
}
