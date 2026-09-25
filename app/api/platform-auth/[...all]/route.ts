import { platformAuth, platformEnabled } from '@/lib/platform/auth'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function handle(request: Request) {
  if (!platformEnabled()) return Response.json({ error: 'Not available' }, { status: 404 })
  try {
    // Require exact origin on every browser mutation, including unauthenticated
    // link requests. Do not rely on cookie-dependent library CSRF checks.
    if (request.method !== 'GET' && request.headers.get('origin') !== new URL(process.env.SG_PLATFORM_URL!).origin) {
      return Response.json({ error: 'Origin not allowed' }, { status: 403, headers: { 'Cache-Control': 'no-store' } })
    }
    const response = await platformAuth().handler(request)
    response.headers.set('Cache-Control', 'no-store')
    response.headers.set('Referrer-Policy', 'no-referrer')
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return response
  } catch {
    return Response.json({ error: 'Sign-in is temporarily unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
export const GET = handle
export const POST = handle
