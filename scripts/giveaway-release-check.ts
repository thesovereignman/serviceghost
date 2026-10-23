/** Run with CRON_SECRET provided through a secure env file, never command arguments. */
async function main() {
const origin = new URL(process.argv[2] ?? '')
if (origin.protocol !== 'https:' || !(origin.hostname === 'serviceghost.ai' || /^serviceghost-[a-z0-9-]+\.vercel\.app$/.test(origin.hostname))) throw new Error('Expected the Service Ghost production or deployment URL.')
const secret = process.env.CRON_SECRET
if (!secret || secret.includes('SENSITIVE') || secret.length < 16) throw new Error('A usable CRON_SECRET is required.')
const auth = { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' }
const checks: Record<string, unknown> = {}
if (process.argv.includes('--initialize')) {
  const response = await fetch(new URL('/api/giveaway/setup', origin), { method: 'POST', headers: auth, body: JSON.stringify({ action: 'initialize-golden-ticket-v1' }) })
  checks.initialization = { status: response.status, result: await response.json() }
  if (!response.ok) { console.log(JSON.stringify(checks, null, 2)); process.exit(1) }
}
for (const [flag,action,extra] of [
  ['--configure','configure-approved-golden-ticket-2026-10',{}],
  ['--test-email','test-owner-email',{kind:'receipt'}],
  ['--test-email','test-owner-email',{kind:'result'}],
  ['--activate','activate-approved-golden-ticket-2026-10',{deliveryVerified:true}],
] as const) {
  if (!process.argv.includes(flag)) continue
  const response = await fetch(new URL('/api/giveaway/setup',origin),{method:'POST',headers:auth,body:JSON.stringify({action,...extra})})
  const key = `${action}${'kind' in extra ? `-${extra.kind}` : ''}`
  checks[key] = {status:response.status,result:await response.json()}
  if (!response.ok) { console.log(JSON.stringify(checks,null,2)); process.exit(1) }
}
for (const path of ['/giveaway', '/dashboard/giveaway', '/api/giveaway/export', '/api/giveaway/notifications', '/api/giveaway/setup']) {
  const response = await fetch(new URL(path, origin), { redirect: 'manual' })
  checks[path] = { status: response.status, location: response.headers.get('location'), referrerPolicy: response.headers.get('referrer-policy') }
  const expected = path === '/giveaway' ? [200] : path.startsWith('/dashboard') ? [302,303,307,308] : [401]
  if (!expected.includes(response.status)) process.exitCode = 1
}
const response = await fetch(new URL('/api/giveaway/setup', origin), { headers: auth })
checks.runtime = { status: response.status, result: await response.json() }
console.log(JSON.stringify(checks, null, 2))
if (!response.ok) process.exitCode = 1
}
main().catch(() => { console.error('Release verification failed. Check deployment access and runtime logs.'); process.exitCode = 1 })
