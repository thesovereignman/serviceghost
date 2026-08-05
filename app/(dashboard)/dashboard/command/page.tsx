import { CommandCenterShell } from '@/components/command-center/CommandCenterShell'
import {
  SEED_METRICS,
  SEED_SIGNALS,
  SEED_PAIN_CLUSTERS,
  SEED_CAMPAIGN,
  SEED_GUARDRAILS,
  SEED_DRAFTS,
  SEED_REPORT,
  SEED_RECOMMENDATIONS,
} from '@/lib/command-center/seed'

export const metadata = { title: 'Command Center — ServiceGhost' }

export default function CommandPage() {
  return (
    <CommandCenterShell
      metrics={SEED_METRICS}
      signals={SEED_SIGNALS}
      painClusters={SEED_PAIN_CLUSTERS}
      campaign={SEED_CAMPAIGN}
      guardrails={SEED_GUARDRAILS}
      initialDrafts={SEED_DRAFTS}
      report={SEED_REPORT}
      recommendations={SEED_RECOMMENDATIONS}
    />
  )
}
