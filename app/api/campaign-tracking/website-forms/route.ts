import { safeSecretEqual } from '@/lib/giveaway/security'
import { drainWebsiteForms } from '@/lib/ghl/forms-outbox'
import { safeFormsError } from '@/lib/ghl/forms-client'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

export async function GET(request: Request) {
  const auth = request.headers.get('authorization')
  const headers = { 'Cache-Control': 'no-store' }
  if (
    process.env.VERCEL_ENV !== 'production' ||
    !auth?.startsWith('Bearer ') ||
    !safeSecretEqual(auth.slice(7), process.env.CRON_SECRET)
  )
    return new Response(null, { status: 401, headers })
  try {
    const summary = await drainWebsiteForms()
    console.info('[growthos-website-forms]', JSON.stringify(summary))
    return Response.json(summary, { status: summary.failed ? 503 : 200, headers })
  } catch (error) {
    const reason = safeFormsError(error)
    console.error('[growthos-website-forms]', reason)
    return Response.json({ error: reason }, { status: 503, headers })
  }
}
