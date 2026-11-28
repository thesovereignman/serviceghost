import { safeSecretEqual } from '@/lib/giveaway/security'

export async function campaignCron(request: Request, name: string, run: () => Promise<unknown>) {
  const auth = request.headers.get('authorization')
  if (
    process.env.VERCEL_ENV !== 'production' ||
    !auth?.startsWith('Bearer ') ||
    !safeSecretEqual(auth.slice(7), process.env.CRON_SECRET)
  )
    return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  try {
    const result = await run()
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    // Only explicit, allowlisted error codes can leave the server.
    const code = e instanceof Error && /^GHL_[A-Z0-9_]+$/.test(e.message) ? e.message : 'SYNC_FAILED'
    console.error('[campaign-tracking]', name, code)
    return Response.json({ error: code }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
