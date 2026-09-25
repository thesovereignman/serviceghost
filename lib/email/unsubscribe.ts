/**
 * Unsubscribe request handling shared by every Service Ghost unsubscribe
 * endpoint (docs/email/SES-RULES.md U2, U4, U5; RFC 8058). Dependency-free so
 * it can be unit tested without the app.
 *
 * Two scopes:
 * - 'marketing': reminders and any other marketing (news stream) only. It
 *   never blocks mail the person asked for: the scorecard, the reviewed plan,
 *   a sign-in link (R1). An RFC 8058 one-click POST always means this scope,
 *   because the List-Unsubscribe header is only on news mail.
 * - 'all': stop all email from Service Ghost (the visible "stop all" link,
 *   U4). Hard bounces and complaints block everything too, but they come from
 *   SES events, never from this request.
 *
 * RFC 8058: the one-click POST carries `List-Unsubscribe=One-Click` as
 * application/x-www-form-urlencoded or multipart/form-data, with the opaque
 * token in the URI from the header. It needs no cookie or auth, and the
 * endpoint answers 200, never a redirect. A GET never unsubscribes.
 */

export type UnsubscribeScope = 'all' | 'marketing'

export interface UnsubscribePost {
  /** An RFC 8058 one-click POST from a mailbox provider. */
  oneClick: boolean
  token: string
  scope: UnsubscribeScope
}

export class UnsubscribeRequestError extends Error {
  constructor(message: string, readonly status: 400 | 413 | 415 = 400) {
    super(message)
    this.name = 'UnsubscribeRequestError'
  }
}

/** A generous ceiling for a one-click body or a preference-page post. */
export const UNSUBSCRIBE_MAX_BYTES = 8_192

async function limitedBody(request: Request, maximum: number): Promise<Uint8Array<ArrayBuffer>> {
  if (Number(request.headers.get('content-length') || 0) > maximum) throw new UnsubscribeRequestError('Request too large', 413)
  const reader = request.body?.getReader()
  if (!reader) return new Uint8Array()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const part = await reader.read()
      if (part.done) break
      size += part.value.byteLength
      if (size > maximum) throw new UnsubscribeRequestError('Request too large', 413)
      chunks.push(part.value)
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
  const body = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength }
  return body
}

function field(value: unknown): string | null {
  return typeof value === 'string' ? value.trim() : null
}

function parseScope(value: string | null): UnsubscribeScope {
  if (value === null || value === '' || value === 'all') return 'all'
  if (value === 'marketing' || value === 'reminders') return 'marketing'
  throw new UnsubscribeRequestError('Unknown unsubscribe scope')
}

/**
 * Parse an unsubscribe POST. Accepts:
 * - an RFC 8058 one-click body (`List-Unsubscribe=One-Click`), urlencoded or
 *   multipart, with the token in the `token` query parameter: scope marketing;
 * - a preference-page post (urlencoded, multipart or JSON) with `token` and
 *   `scope` ('all' when absent, 'marketing'/'reminders' for marketing only).
 * Throws UnsubscribeRequestError on anything else.
 */
export async function parseUnsubscribePost(request: Request, maximum = UNSUBSCRIBE_MAX_BYTES): Promise<UnsubscribePost> {
  const contentType = (request.headers.get('content-type') || '').toLowerCase()
  const body = await limitedBody(request, maximum)
  const query = new URL(request.url).searchParams
  let fields: Map<string, string | null>
  let form = false
  if (contentType.startsWith('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams(new TextDecoder().decode(body))
    fields = new Map([...params.keys()].map((key) => [key, params.get(key)]))
    form = true
  } else if (contentType.startsWith('multipart/form-data')) {
    let data: FormData
    try {
      // The Fetch body parser reads the boundary from the content type.
      data = await new Response(body, { headers: { 'content-type': request.headers.get('content-type')! } }).formData()
    } catch {
      throw new UnsubscribeRequestError('Malformed multipart body')
    }
    fields = new Map([...new Set(data.keys())].map((key) => [key, field(data.get(key))]))
    form = true
  } else if (contentType.startsWith('application/json')) {
    let parsed: unknown
    try { parsed = JSON.parse(new TextDecoder().decode(body)) } catch { throw new UnsubscribeRequestError('Malformed JSON body') }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new UnsubscribeRequestError('Malformed JSON body')
    fields = new Map(Object.entries(parsed as Record<string, unknown>).map(([key, value]) => [key, field(value)]))
  } else {
    throw new UnsubscribeRequestError('Unsupported content type', 415)
  }
  const oneClick = form && fields.get('List-Unsubscribe') === 'One-Click'
  const token = oneClick ? query.get('token') : fields.get('token') ?? query.get('token')
  if (!token) throw new UnsubscribeRequestError('Missing token')
  return { oneClick, token, scope: oneClick ? 'marketing' : parseScope(fields.get('scope') ?? null) }
}

/** The preference page for a GET: a GET never unsubscribes (RFC 8058 §3, U2). */
export function preferencePageRedirect(request: Request, pagePath: (token: string) => string, tokenPattern: RegExp): Response {
  const url = new URL(request.url)
  const token = url.searchParams.get('token') || ''
  if (!tokenPattern.test(token)) return new Response('This unsubscribe link is incomplete. Open the full link from the email.', { status: 400, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } })
  return new Response(null, { status: 303, headers: { location: new URL(pagePath(token), url.origin).toString(), 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' } })
}

/** A same-origin browser post from the preference page (the Origin header matches). */
export function isSameOriginPost(request: Request, allowedOrigins: string[]): boolean {
  const origin = request.headers.get('origin')
  return Boolean(origin && (origin === new URL(request.url).origin || allowedOrigins.includes(origin)))
}
