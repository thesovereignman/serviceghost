import { notFound } from 'next/navigation'
import { publicCampaign } from '@/lib/giveaway/store'
import { pageMetadata } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'
export const metadata = pageMetadata({ title: 'Official Rules', description: 'Official rules for the Service Ghost Golden Ticket giveaway.', path: '/giveaway/rules', noIndex: true })
export default async function RulesPage() {
  const campaign = await publicCampaign()
  if (!campaign?.config?.rulesApproved || !campaign.config.rulesText) notFound()
  return <main className="mx-auto max-w-3xl px-6 py-16 text-slate-900"><p className="text-sm uppercase tracking-widest">Service Ghost · Official Rules</p><h1 className="mt-4 font-serif text-5xl">Golden Ticket Giveaway</h1><p className="mt-3">Rules version {campaign.config.rulesVersion}</p><article className="mt-10 whitespace-pre-wrap leading-8">{campaign.config.rulesText}</article></main>
}
