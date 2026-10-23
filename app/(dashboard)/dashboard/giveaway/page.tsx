import { isAuthenticated } from '@/lib/auth/password'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { approvalGaps } from '@/lib/giveaway/model'
import { dashboard } from '@/lib/giveaway/store'
import { launchDraft } from '@/lib/giveaway/launch-draft'
import { campaignControlAction, dispatchAction, publishAction, rejectPotentialWinnerAction, retryNotificationAction, reviewAction, saveCampaignAction } from './actions'

export const dynamic = 'force-dynamic'
const field = 'mt-1 block w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900'
const box = 'rounded border border-slate-200 bg-white p-5'
export default async function GiveawayAdmin({ searchParams }: { searchParams: Promise<Record<string,string|undefined>> }) {
  if (!await isAuthenticated()) redirect('/login')
  const data = await dashboard()
  const { campaign: c, entries, outbox, events } = data
  const p = await searchParams
  const config = c.config
  const defaults = config ?? launchDraft
  const openControl = <form action={campaignControlAction} className="flex flex-wrap gap-2">
    {c.phase === 'draft' || c.phase === 'paused' ? <button className="rounded bg-emerald-800 px-4 py-2 text-white" name="action" value="open">Open / Resume entry</button> : null}
    {c.phase === 'open' ? <button className="rounded bg-amber-700 px-4 py-2 text-white" name="action" value="pause">Pause entries</button> : null}
    {['open','paused'].includes(c.phase) && config ? <button className="rounded bg-slate-800 px-4 py-2 text-white" name="action" value="freeze">Freeze eligible pool (after close)</button> : null}
    {c.phase === 'frozen' ? <button className="rounded bg-slate-800 px-4 py-2 text-white" name="action" value="draw">Select potential winner</button> : null}
  </form>
  return <div className="mx-auto max-w-6xl space-y-7">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-widest text-slate-500">Service Ghost · Operations</p><h1 className="mt-1 text-3xl font-semibold">Golden Ticket campaign</h1><p className="mt-2">Campaign phase: <strong>{c.phase}</strong> · <Link className="underline" href="/giveaway">Public page</Link></p></div>{openControl}</header>
    {p.error && <p role="alert" className="rounded bg-red-50 p-3 text-red-800">{p.error}</p>}{p.updated && <p className="rounded bg-emerald-50 p-3 text-emerald-900">Saved.</p>}{p.published && <p className="rounded bg-emerald-50 p-3 text-emerald-900">Winner published; result notices queued.</p>}{p.dispatch && <p className="rounded bg-emerald-50 p-3 text-emerald-900">GHL accepted {p.dispatch} notification(s).</p>}{p.retry && <p className="rounded bg-amber-50 p-3 text-amber-900">Notification queued for a manual retry.</p>}{p.alternate && <p className="rounded bg-amber-50 p-3 text-amber-900">Decline recorded. {c.winner_id?'Alternate selected; verification notice queued.':'No alternate remains.'}</p>}
    <section className={box}><h2 className="text-xl font-semibold">Launch gates</h2>{approvalGaps(config).length || !process.env.GHL_PIT_TOKEN || !process.env.GHL_LOCATION_ID || !process.env.GIVEAWAY_TOKEN_SECRET ? <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{approvalGaps(config).map(x=><li key={x}>{x}</li>)}{!process.env.GHL_PIT_TOKEN && <li>Set GHL_PIT_TOKEN in the production runtime.</li>}{!process.env.GHL_LOCATION_ID && <li>Set GHL_LOCATION_ID to the Service Ghost sales location ID.</li>}{!process.env.GIVEAWAY_TOKEN_SECRET && <li>Set GIVEAWAY_TOKEN_SECRET (32+ random characters) and keep it stable.</li>}</ul> : <p className="mt-3 text-sm">Approval checkboxes are saved. Confirm production database, sender domain, GHL delivery and rules before opening.</p>}<p className="mt-3 text-xs text-slate-500">Official rules approval, prize fulfillment and a completed GHL delivery test must all be recorded before the entry control will open.</p></section>
    <section className={box}><h2 className="text-xl font-semibold">Contest details</h2><p className="mt-1 text-sm text-slate-600">Dates below are UTC. Published closing and drawing times are enforced by the server.</p>
      <form action={saveCampaignAction} className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="text-sm">Entry opens (UTC)<input className={field} type="datetime-local" name="startsAt" required defaultValue={defaults.startsAt.slice(0,16)}/></label>
        <label className="text-sm">Entry closes (UTC)<input className={field} type="datetime-local" name="endsAt" required defaultValue={defaults.endsAt.slice(0,16)}/></label>
        <label className="text-sm">Drawing time (UTC)<input className={field} type="datetime-local" name="drawAt" required defaultValue={defaults.drawAt.slice(0,16)}/></label>
        <label className="text-sm">Public time zone<input className={field} name="timezone" required defaultValue={defaults.timezone}/></label>
        <label className="text-sm md:col-span-2">Legal sponsor and mailing address<input className={field} name="sponsor" required maxLength={300} defaultValue={defaults.sponsor}/></label>
        <label className="text-sm">Support email<input className={field} name="supportEmail" type="email" required defaultValue={defaults.supportEmail}/></label>
        <label className="text-sm">Entry capacity<input className={field} type="number" name="capacity" min="1" max="10000" required defaultValue={config?.capacity ?? 50}/></label>
        <label className="text-sm">Rules version<input className={field} name="rulesVersion" required defaultValue={defaults.rulesVersion}/></label>
        <label className="text-sm">Eligibility and who may enter<textarea className={field} name="eligibility" minLength={20} maxLength={2000} required rows={3} defaultValue={defaults.eligibility}/></label>
        <label className="text-sm md:col-span-2">Prize scope, restrictions and any continuation charge<textarea className={field} name="prizeTerms" minLength={20} maxLength={4000} required rows={4} defaultValue={defaults.prizeTerms}/></label>
        <label className="text-sm md:col-span-2">Full official rules<textarea className={field} name="rulesText" minLength={200} maxLength={30000} required rows={12} defaultValue={defaults.rulesText}/></label>
        <label className="flex gap-2 text-sm"><input className="mt-1" type="checkbox" name="rulesApproved" defaultChecked={config?.rulesApproved}/> I reviewed and approve these final Official Rules.</label>
        <label className="flex gap-2 text-sm"><input className="mt-1" type="checkbox" name="fulfillmentApproved" defaultChecked={config?.fulfillmentApproved}/> I confirmed prize scope, cost and fulfillment capacity.</label>
        <label className="flex gap-2 text-sm"><input className="mt-1" type="checkbox" name="messagingTested" defaultChecked={config?.messagingTested}/> I verified receipt and result messages are enabled and tested.</label>
        <div className="md:col-span-2"><button className="rounded bg-slate-900 px-4 py-2 text-white" type="submit">Save details</button></div>
      </form>
      {c.phase === 'draft' && config && <p className="mt-3 text-xs text-amber-800">Once entry opens, dates and rules are locked so existing entrants remain governed by the version they accepted.</p>}
    </section>
    {c.phase === 'drawn' && <section className={box}>
      {c.winner_id ? <>
        <h2 className="text-xl font-semibold">Verify the potential winner</h2>
        <p className="mt-2 text-sm">Selected entry <code>{c.winner_id}</code> · draw position {(c.draw_order?.indexOf(c.winner_id) ?? 0)+1} · pool hash <code>{c.pool_hash}</code>. Confirm eligibility, contact and acceptance before making a name public.</p>
        <form action={publishAction} className="mt-4 grid gap-3 md:grid-cols-2">
          <input type="hidden" name="id" value={c.winner_id}/>
          <label className="text-sm">Public display name (approved by winner)<input className={field} name="display" required minLength={3} maxLength={160}/></label>
          <label className="text-sm">Verification and acceptance record<textarea className={field} name="evidence" required minLength={10} maxLength={2000}/></label>
          <button className="justify-self-start rounded bg-emerald-800 px-4 py-2 text-white">Publish winner; queue results</button>
        </form>
        <form action={rejectPotentialWinnerAction} className="mt-6 grid gap-2 border-t pt-4">
          <input type="hidden" name="id" value={c.winner_id}/>
          <label className="text-sm">Record why this entrant declined or is ineligible. The next alternate will be selected if one remains.<textarea className={field} name="reason" minLength={10} maxLength={2000} required/></label>
          <button className="justify-self-start rounded bg-amber-800 px-4 py-2 text-white">Record decline / ineligibility</button>
        </form>
      </> : <><h2 className="text-xl font-semibold">No alternate remains</h2><p className="mt-2 text-sm">All candidates declined or were ineligible. The draw and decline records are preserved. No winner can be published from this draw.</p></>}
    </section>}
    {c.phase === 'published' && <section className={box}><h2 className="text-xl font-semibold">Published result</h2><p className="mt-2">{c.public_winner} · one winner</p><p className="mt-1 text-sm">Entry reference: {c.winner_id?.slice(0,8).toUpperCase()}</p></section>}
    <section className={box}><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Entries</h2><p className="text-sm text-slate-600">{entries.length} total · {entries.filter(e=>e.review_state==='pending').length} pending review · {entries.filter(e=>e.review_state==='valid').length} eligible</p></div><a className="rounded border px-3 py-2 text-sm" href="/api/giveaway/export">Download CSV</a></div>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[1100px] border-collapse text-left text-sm"><thead><tr className="border-b text-slate-500"><th className="p-2">Received</th><th className="p-2">Entrant / business</th><th className="p-2">Contact and consent</th><th className="p-2">Fit answers</th><th className="p-2">Review</th></tr></thead><tbody>{entries.map(e=><tr className="border-b align-top" key={e.id}><td className="p-2">{e.created_at.toISOString()}</td><td className="p-2">{e.name}<br/>{e.business} · {e.business_type} · {e.trade} · {e.state}<br/><span className="text-xs text-slate-500">{e.id}</span></td><td className="p-2">{e.email}<br/>{e.phone || 'No phone'}<br/><span className="text-xs">Email marketing: {e.email_consent?'yes':'no'} · SMS marketing: {e.sms_consent?'yes':'no'} · Admin SMS: {e.admin_sms_consent?'yes':'no'}</span></td><td className="max-w-xs p-2">{e.track} · {e.inquiry_method}<br/>{e.challenge}<br/><span className="text-xs text-slate-500">{Object.entries(e.attribution??{}).map(([k,v])=>`${k}: ${v}`).join(' · ')}</span></td><td className="p-2"><strong>{e.review_state}</strong>{e.review_reason && <p>{e.review_reason}</p>}{['open','paused'].includes(c.phase) && e.review_state==='pending' && <form action={reviewAction} className="mt-2 flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={e.id}/><input className="rounded border px-2 py-1" name="reason" placeholder="Review reason" minLength={5} required/><button className="rounded bg-emerald-800 px-2 py-1 text-white" name="decision" value="valid">Eligible</button><button className="rounded bg-slate-600 px-2 py-1 text-white" name="decision" value="ineligible">Ineligible</button></form>}</td></tr>)}</tbody></table></div>
    </section>
    <section className={box}><div className="flex items-center justify-between"><div><h2 className="text-xl font-semibold">GoHighLevel notification queue</h2><p className="text-sm text-slate-600">Only contest administration messages. SMS is queued only when separately authorized.</p></div><form action={dispatchAction}><button className="rounded bg-slate-900 px-4 py-2 text-white">Send queued notifications</button></form></div><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b"><th className="p-2">Type</th><th className="p-2">Channel</th><th className="p-2">Recipient</th><th className="p-2">Status</th><th className="p-2">Attempts / detail</th></tr></thead><tbody>{outbox.map(o=><tr key={o.id} className="border-b align-top"><td className="p-2">{o.kind}</td><td className="p-2">{o.channel}</td><td className="p-2">{o.email}</td><td className="p-2">{o.state}</td><td className="p-2">{o.attempts} · {o.last_error || o.provider_id || '—'}{['uncertain','failed'].includes(o.state)&&<form action={retryNotificationAction} className="mt-2 grid gap-1"><input type="hidden" name="id" value={o.id}/><input className="rounded border px-2 py-1" name="reason" required minLength={10} placeholder="Confirm delivery was checked"/><button className="justify-self-start rounded bg-amber-800 px-2 py-1 text-white">Retry after reviewing GHL</button></form>}</td></tr>)}</tbody></table></div><p className="mt-3 text-xs text-amber-900">An uncertain send may already have reached the recipient. Check the GHL conversation before manually retrying to prevent duplicates.</p></section>
    <section className={box}><h2 className="text-xl font-semibold">Audit trail</h2><ul className="mt-3 space-y-2 text-sm">{events.map(e=><li key={e.id} className="border-b pb-2"><time>{new Date(e.created_at).toISOString()}</time> · {e.kind} · {e.entry_id || ''} · {JSON.stringify(e.detail)}</li>)}</ul></section>
  </div>
}
