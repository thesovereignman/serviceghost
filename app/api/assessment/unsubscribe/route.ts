import { assessmentOrigin } from '@/lib/assessment/access'
import { unsubscribeAssessment } from '@/lib/assessment/repository'
import { isSameOriginPost, parseUnsubscribePost, preferencePageRedirect, UnsubscribeRequestError } from '@/lib/email/unsubscribe'

/**
 * Assessment unsubscribe (docs/email/SES-RULES.md U2; RFC 8058).
 *
 * POST: the one-click POST from a mailbox provider (List-Unsubscribe=One-Click,
 * urlencoded or multipart, token in the query; no cookie, no auth, no Origin
 * check) stops reminders only. The preference page's same-origin post stops
 * reminders ('marketing') or all email ('all'). Always 200 on success, never
 * a redirect.
 *
 * GET never changes anything: it sends the browser to the preference page,
 * whose buttons POST here.
 */

const TOKEN = /^[A-Za-z0-9_-]{43}$/
const noStore = { 'cache-control': 'no-store' }

export async function POST(request: Request) {
  let parsed
  try {
    parsed = await parseUnsubscribePost(request)
  } catch (error) {
    const status = error instanceof UnsubscribeRequestError ? error.status : 400
    return Response.json({ error: 'Unsubscribe request unreadable.' }, { status, headers: noStore })
  }
  let origin: string[] = []
  try { origin = [assessmentOrigin()] } catch { origin = [] }
  if (!parsed.oneClick && !isSameOriginPost(request, origin)) return Response.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  try {
    await unsubscribeAssessment(parsed.token, parsed.scope === 'all' ? 'all' : 'reminders', parsed.oneClick ? 'one_click' : 'unsubscribe_link')
    return Response.json({ ok: true, scope: parsed.scope }, { status: 200, headers: noStore })
  } catch {
    return Response.json({ error: 'Unsubscribe link unavailable.' }, { status: 400, headers: noStore })
  }
}

export async function GET(request: Request) {
  return preferencePageRedirect(request, (token) => `/assessment/unsubscribe/${token}`, TOKEN)
}
