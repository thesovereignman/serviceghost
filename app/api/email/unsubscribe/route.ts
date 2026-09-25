import { siteOrigin } from '@/lib/email/footer'
import { EMAIL_OPT_OUT_TOKEN, verifyEmailOptOutToken } from '@/lib/email/opt-out'
import { recordUnsubscribe } from '@/lib/email/store'
import { isSameOriginPost, parseUnsubscribePost, preferencePageRedirect, UnsubscribeRequestError } from '@/lib/email/unsubscribe'

/**
 * Brand-wide unsubscribe for mail without a case of its own (the legacy form
 * confirmation's "stop all" link; lib/email/opt-out.ts). Same contract as the
 * assessment endpoint (docs/email/SES-RULES.md U2; RFC 8058): a one-click POST
 * needs no cookie, auth or Origin and stops marketing only; the preference
 * page's same-origin post stops marketing or all email; success is 200, never
 * a redirect; a GET changes nothing and goes to the preference page.
 */

const noStore = { 'cache-control': 'no-store' }

export async function POST(request: Request) {
  let parsed
  try {
    parsed = await parseUnsubscribePost(request)
  } catch (error) {
    const status = error instanceof UnsubscribeRequestError ? error.status : 400
    return Response.json({ error: 'Unsubscribe request unreadable.' }, { status, headers: noStore })
  }
  if (!parsed.oneClick && !isSameOriginPost(request, [siteOrigin()])) return Response.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  const recipientHash = verifyEmailOptOutToken(parsed.token)
  if (!recipientHash) return Response.json({ error: 'Unsubscribe link unavailable.' }, { status: 400, headers: noStore })
  try {
    await recordUnsubscribe(recipientHash, parsed.scope, parsed.oneClick ? 'one_click' : 'unsubscribe_link')
    return Response.json({ ok: true, scope: parsed.scope }, { status: 200, headers: noStore })
  } catch {
    return Response.json({ error: 'Unsubscribe is temporarily unavailable. Please try again.' }, { status: 503, headers: noStore })
  }
}

export async function GET(request: Request) {
  return preferencePageRedirect(request, (token) => `/email/unsubscribe/${token}`, EMAIL_OPT_OUT_TOKEN)
}
