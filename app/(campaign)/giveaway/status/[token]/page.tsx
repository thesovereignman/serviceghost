import { notFound } from 'next/navigation'
import { receiptId } from '@/lib/giveaway/security'
import { campaign, entryById } from '@/lib/giveaway/store'
import { revokeAction, revokeAdminTextsAction } from '../../status-actions'
import { pageMetadata } from '@/lib/seo/metadata'

export const dynamic='force-dynamic'
export const metadata={...pageMetadata({title:'Private entry status',description:'Private Service Ghost Golden Ticket entry receipt and result.',path:'/giveaway/status',noIndex:true}),referrer:'no-referrer' as const}
export default async function StatusPage({params}:{params:Promise<{token:string}>}) {
  const {token}=await params, id=receiptId(token)
  if(!id) notFound()
  const [entry,c]=await Promise.all([entryById(id),campaign()])
  if(!entry) notFound()
  const result=c.phase==='published' ? (c.winner_id===entry.id ? 'Your entry was selected as the winner.' : `The published winner is ${c.public_winner}. Thank you for entering.`) : 'The drawing result has not been published.'
  return <main className="mx-auto min-h-[80vh] max-w-2xl px-6 py-24 text-[#073f35]">
    <p className="text-xs uppercase tracking-widest">Private entry receipt · Service Ghost</p>
    <h1 className="mt-8 font-serif text-5xl">Golden Ticket status</h1>
    <p className="mt-6">Entry reference: {id.slice(0,8).toUpperCase()}</p><p className="mt-2">Received: {entry.created_at.toISOString()}</p>
    <p className="mt-7 text-xl">{result}</p>
    <p className="mt-5 text-sm">Contest emails are separate from optional marketing. Changing these preferences does not affect your entry.</p>
    <p className="mt-5 text-sm">Marketing email: {entry.email_consent?'on':'off'} · Marketing texts: {entry.sms_consent?'on':'off'} · Contest texts: {entry.admin_sms_consent?'on':'off'}</p>
    <form action={revokeAction.bind(null,token)} className="mt-6"><button className="underline" type="submit">Unsubscribe from optional marketing</button></form>
    <form action={revokeAdminTextsAction.bind(null,token)} className="mt-4"><button className="underline" type="submit">Stop contest text messages</button></form>
    <p className="mt-4 text-xs">Contest emails will continue. This private link is for you. Do not share it. For help, contact {c.config?.supportEmail??'hello@serviceghost.co'}.</p>
  </main>
}
