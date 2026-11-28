import { serviceGhostCampaignToken } from './campaign-sink'
import { safeSecretEqual } from '@/lib/giveaway/security'

export async function campaignCron(
  request: Request,
  name: string,
  run: () => Promise<Record<string, unknown>>,
) {
  const auth = request.headers.get('authorization')
  if (
    process.env.VERCEL_ENV !== 'production' ||
    !auth?.startsWith('Bearer ') ||
    !safeSecretEqual(auth.slice(7), process.env.CRON_SECRET)
  )
    return new Response(null, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  try {
    serviceGhostCampaignToken()
    const result = { ...(await run()), posthog_project: 105971 }
    const summary = Object.fromEntries(
      Object.entries(result).filter(([key]) =>
        [
          'posthog_project',
          'source',
          'company',
          'location',
          'calendars',
          'appointments',
          'non_appointment_rows',
          'movements',
          'emitted',
          'skipped',
          'deferred',
        ].includes(key),
      ),
    )
    console.info('[campaign-tracking]', name, JSON.stringify(summary))
    return Response.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    // Only explicit, allowlisted error codes can leave the server.
    const code =
      e instanceof Error && /^(?:GHL_[A-Z0-9_]+|POSTHOG_PROJECT_MISMATCH)$/.test(e.message)
        ? e.message
        : 'SYNC_FAILED'
    console.error('[campaign-tracking]', name, code)
    return Response.json({ error: code }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
