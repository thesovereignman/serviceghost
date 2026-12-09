import { completeScorecardOptIn } from '@/lib/email/opt-in'

/** A plain form works in mail browsers and without JavaScript. With
 * no-referrer, native browser form POSTs can send the literal Origin: null.
 * The signed token identifies the request; no ambient cookie authorizes it. */
export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (request.headers.get('sec-fetch-site') === 'cross-site'
      || (origin && origin !== 'null' && origin !== new URL(request.url).origin)) {
    return new Response(null, { status: 403 })
  }
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return new Response(null, { status: 415 })
  }
  if (Number(request.headers.get('content-length')) > 8192) return new Response(null, { status: 413 })
  const token = (await request.formData()).get('token')
  const result = await completeScorecardOptIn(typeof token === 'string' && token.length <= 4096 ? token : '')
  const query = new URLSearchParams({ status: result.status })
  if (result.grow) query.set('report', 'grow')
  if (result.held) query.set('queue', 'held')
  return new Response(null, { status: 303, headers: {
    Location: '/email/confirmed?' + query, 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer',
  } })
}
