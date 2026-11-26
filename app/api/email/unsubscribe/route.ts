import { unsubscribeWithToken } from '@/lib/email/unsubscribe'

export const dynamic = 'force-dynamic'

function page(title: string, body: string, status: number) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${title}</title>
</head>
<body style="margin:0;background:#fafaf7;color:#16181d;font-family:system-ui,-apple-system,sans-serif">
  <main style="max-width:560px;margin:0 auto;padding:64px 20px">
    <p style="margin:0 0 12px;font-size:12px;letter-spacing:.08em;text-transform:uppercase">Service Ghost</p>
    <h1 style="margin:0 0 12px;font-size:36px;line-height:1.1">${title}</h1>
    <p style="margin:0;font-size:17px;line-height:1.5;color:#3f4450">${body}</p>
  </main>
</body>
</html>`
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
}

async function outcome(request: Request) {
  const token = new URL(request.url).searchParams.get('token') ?? ''
  if (!token) return page('That unsubscribe link is not valid.', 'Open the unsubscribe link from the email again.', 400)
  const result = await unsubscribeWithToken(token)
  if (result === 'ok') {
    return page(
      'You are unsubscribed.',
      'We will not send further scorecard or marketing email to this address.',
      200
    )
  }
  if (result === 'expired') {
    return page('That unsubscribe link expired.', 'Reply to the email and we will remove the address.', 400)
  }
  if (result === 'error') {
    return page('We could not unsubscribe that address.', 'Please try the link again in a minute.', 500)
  }
  return page('That unsubscribe link is not valid.', 'Open the unsubscribe link from the email again.', 400)
}

export async function GET(request: Request) {
  return outcome(request)
}

/** RFC 8058 one-click. Mail clients POST List-Unsubscribe=One-Click. */
export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get('token') ?? ''
  const result = token ? await unsubscribeWithToken(token) : 'invalid'
  if (result === 'ok') {
    return new Response('unsubscribed', {
      status: 200,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    })
  }
  return new Response('invalid', {
    status: result === 'error' ? 500 : 400,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  })
}
