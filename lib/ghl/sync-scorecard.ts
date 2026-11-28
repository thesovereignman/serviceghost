import { queueScorecardStage } from '@/lib/ghl/forms-outbox'

export type ScorecardSyncStage = 'built' | 'sent' | 'opened' | 'paid' | 'delivered'

export type ScorecardSync = {
  leadId: string
  stage: ScorecardSyncStage
  teaserUrl?: string
  fullUrl?: string
  score?: number
  topLeak?: string
  trade?: string
  date?: string
  stripeLink?: string
  nextStep?: string
  sentTeaser?: {
    score: number
    grade: string
    primaryLeak: string
    findings: string[]
    bookingUrl: string
  }
}

export const SCORECARD_NEXT_STEP: Record<ScorecardSyncStage, string> = {
  built: 'Send teaser',
  sent: 'Follow up on teaser; offer 15-min fix call',
  opened: '',
  paid: 'Jason verifies full report, then deliver',
  delivered: 'Book fix call / Ghost Care offer',
}

const stageTags: Record<ScorecardSyncStage, string[]> = {
  built: ['scorecard-built'],
  sent: ['scorecard-sent'],
  opened: [],
  paid: ['scorecard-unlocked'],
  delivered: ['scorecard-unlocked'],
}

/** The outbox resolves location-local field IDs and the confirmed lead at delivery. */
export async function syncScorecardToGhl(s: ScorecardSync): Promise<void> {
  const tags = [...stageTags[s.stage]]
  const values: Record<string, string | number | undefined> = {
    'contact.scorecard_stage': s.stage,
    'contact.scorecard_next_step': s.nextStep ?? SCORECARD_NEXT_STEP[s.stage],
    'contact.scorecard_url': s.teaserUrl,
    'contact.scorecard_full_report_url': s.fullUrl,
    'contact.job_capture_score': s.score,
    'contact.scorecard_biggest_leak': s.topLeak,
    'contact.niche__trade': s.trade,
    'contact.scorecard_date': s.date?.split('T', 1)[0],
    'contact.scorecard_97_stripe_link': s.stripeLink,
  }
  if (s.stage === 'sent' && s.sentTeaser) {
    const teaser = s.sentTeaser
    values['contact.sg_scorecard_score'] = String(teaser.score)
    values['contact.sg_scorecard_grade'] = teaser.grade
    values['contact.sg_scorecard_primary_leak'] = teaser.primaryLeak.slice(0, 255)
    values['contact.sg_booking_link'] = teaser.bookingUrl
    teaser.findings.slice(0, 3).forEach((title, index) => {
      values['contact.sg_scorecard_finding_' + (index + 1)] = title
    })
    tags.push('sg-scorecard-teaser-ready')
  }
  const fields = Object.fromEntries(
    Object.entries(values).filter((entry): entry is [string, string | number] => {
      const value = entry[1]
      return typeof value === 'number' ? Number.isFinite(value) : Boolean(value?.trim())
    }),
  )
  await queueScorecardStage(s.leadId, s.stage, fields, tags)
}
