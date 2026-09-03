import { notFound } from 'next/navigation'
import { db } from '@/db'
import { prospects, aiOutputs, prospectScorecards } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { ProspectDetail } from '@/components/prospects/ProspectDetail'

export const dynamic = 'force-dynamic'

export default async function ProspectDetailPage({
  params,
}: {
  // Next 16: params is async
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const [prospect] = await db
    .select()
    .from(prospects)
    .where(eq(prospects.id, id))
    .limit(1)

  if (!prospect) notFound()

  const [output] = await db
    .select()
    .from(aiOutputs)
    .where(eq(aiOutputs.prospectId, id))
    .limit(1)

  const [scorecard] = await db
    .select()
    .from(prospectScorecards)
    .where(eq(prospectScorecards.prospectId, id))
    .limit(1)

  return <ProspectDetail prospect={prospect} output={output ?? null} scorecard={scorecard ?? null} />
}
