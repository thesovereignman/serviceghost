import { safeSecretEqual } from '@/lib/giveaway/security'
import { dispatchOutbox } from '@/lib/giveaway/ghl'

export const dynamic='force-dynamic'
export const maxDuration=60
export async function GET(request: Request) {
  if (!safeSecretEqual(request.headers.get('authorization')?.replace(/^Bearer\s+/i,'' ) ?? null, process.env.CRON_SECRET)) return Response.json({error:'Unauthorized'},{status:401})
  try { return Response.json(await dispatchOutbox(2),{headers:{'Cache-Control':'no-store'}}) }
  catch { return Response.json({error:'Notification dispatcher is not configured.'},{status:503}) }
}
export const POST = GET
// Next otherwise implements HEAD by executing GET; probes must not dispatch messages.
export async function HEAD() { return new Response(null,{status:405,headers:{Allow:'GET, POST'}}) }
