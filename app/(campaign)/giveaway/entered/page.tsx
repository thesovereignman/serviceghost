import { cookies } from 'next/headers'
import Link from 'next/link'
import { receiptId } from '@/lib/giveaway/security'
import { entryById } from '@/lib/giveaway/store'
import { pageMetadata } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'
export const metadata = { ...pageMetadata({ title: 'Entry received', description: 'Your Service Ghost Golden Ticket giveaway entry status.', path: '/giveaway/entered', noIndex: true }), referrer: 'no-referrer' as const }
export default async function EnteredPage({ searchParams }: { searchParams: Promise<{ duplicate?: string }> }) {
  const query = await searchParams
  const token = (await cookies()).get('sg_giveaway_receipt')?.value
  const id = token ? receiptId(token) : null
  const entry = id ? await entryById(id) : null
  return <main className="mx-auto min-h-[80vh] max-w-2xl px-6 py-24 text-center text-[#073f35]">
    <p className="uppercase tracking-[.18em]">The Golden Ticket · Service Ghost</p>
    <h1 className="mt-8 font-serif text-5xl">{query.duplicate ? 'Check your inbox.' : entry ? 'Your entry is recorded.' : 'Entry status'}</h1>
    <p className="mx-auto mt-6 max-w-lg leading-7">{query.duplicate ? 'If you already entered with this email, your original entry remains on file. We do not create another entry or change your preferences.' : entry ? 'We saved your entry. A confirmation will be sent by email. Marketing is optional; your choices do not affect your entry or odds.' : 'Your private receipt is available in the browser where you entered. Check your email for the entry confirmation.'}</p>
    {entry && <p className="mt-6 text-sm">Entry reference: {entry.id.slice(0, 8).toUpperCase()} · Received {entry.created_at.toISOString()}</p>}
    {entry && token && <p className="mt-6"><Link className="inline-block rounded bg-[#073f35] px-5 py-3 text-white" href={`/giveaway/status/${token}`} rel="noreferrer">View your private entry status</Link></p>}
    <Link className="mt-8 inline-block underline" href="/giveaway">Return to the giveaway</Link>
  </main>
}
