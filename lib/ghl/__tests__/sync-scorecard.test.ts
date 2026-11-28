import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SCORECARD_NEXT_STEP, syncScorecardToGhl } from '../sync-scorecard'

const queue = vi.hoisted(() => vi.fn())
vi.mock('@/lib/ghl/forms-outbox', () => ({ queueScorecardStage: queue }))
const leadId = '11111111-1111-4111-8111-111111111111'

describe('scorecard lifecycle delivery', () => {
  beforeEach(() => {
    queue.mockReset()
  })

  it('enqueues the built stage under the website lead ID with location-independent field keys', async () => {
    await syncScorecardToGhl({
      leadId,
      stage: 'built',
      teaserUrl: 'https://serviceghost.ai/teaser',
      fullUrl: 'https://serviceghost.ai/report',
      score: 0,
      topLeak: 'Missed calls',
      trade: 'hvac',
      date: '2026-10-21T15:04:05Z',
      stripeLink: 'https://serviceghost.ai/unlock',
    })
    expect(queue).toHaveBeenCalledWith(
      leadId,
      'built',
      {
        'contact.scorecard_stage': 'built',
        'contact.scorecard_next_step': SCORECARD_NEXT_STEP.built,
        'contact.scorecard_url': 'https://serviceghost.ai/teaser',
        'contact.scorecard_full_report_url': 'https://serviceghost.ai/report',
        'contact.job_capture_score': 0,
        'contact.scorecard_biggest_leak': 'Missed calls',
        'contact.niche__trade': 'hvac',
        'contact.scorecard_date': '2026-10-21',
        'contact.scorecard_97_stripe_link': 'https://serviceghost.ai/unlock',
      },
      ['scorecard-built'],
    )
  })

  it('consolidates the confirmed teaser into one delivery, retaining fields and both tags', async () => {
    await syncScorecardToGhl({
      leadId,
      stage: 'sent',
      teaserUrl: 'https://serviceghost.ai/teaser',
      sentTeaser: {
        score: 41,
        grade: 'C',
        primaryLeak: 'x'.repeat(300),
        findings: ['One', '', 'Three', 'omit'],
        bookingUrl: 'https://serviceghost.ai/book',
      },
    })
    expect(queue).toHaveBeenCalledExactlyOnceWith(
      leadId,
      'sent',
      {
        'contact.scorecard_stage': 'sent',
        'contact.scorecard_next_step': SCORECARD_NEXT_STEP.sent,
        'contact.scorecard_url': 'https://serviceghost.ai/teaser',
        'contact.sg_scorecard_score': '41',
        'contact.sg_scorecard_grade': 'C',
        'contact.sg_scorecard_primary_leak': 'x'.repeat(255),
        'contact.sg_scorecard_finding_1': 'One',
        'contact.sg_scorecard_finding_3': 'Three',
        'contact.sg_booking_link': 'https://serviceghost.ai/book',
      },
      ['scorecard-sent', 'sg-scorecard-teaser-ready'],
    )
  })

  it('emits only the paid/delivered fields supplied for each stage', async () => {
    await syncScorecardToGhl({ leadId, stage: 'paid' })
    await syncScorecardToGhl({
      leadId,
      stage: 'delivered',
      score: 41,
      fullUrl: 'https://serviceghost.ai/report',
    })
    expect(queue).toHaveBeenNthCalledWith(
      1,
      leadId,
      'paid',
      {
        'contact.scorecard_stage': 'paid',
        'contact.scorecard_next_step': SCORECARD_NEXT_STEP.paid,
      },
      ['scorecard-unlocked'],
    )
    expect(queue).toHaveBeenNthCalledWith(
      2,
      leadId,
      'delivered',
      {
        'contact.scorecard_stage': 'delivered',
        'contact.scorecard_next_step': SCORECARD_NEXT_STEP.delivered,
        'contact.scorecard_full_report_url': 'https://serviceghost.ai/report',
        'contact.job_capture_score': 41,
      },
      ['scorecard-unlocked'],
    )
  })

  it('makes a failed durable enqueue visible to the caller', async () => {
    queue.mockRejectedValue(new Error('outbox unavailable'))
    await expect(syncScorecardToGhl({ leadId, stage: 'paid' })).rejects.toThrow('outbox unavailable')
  })
})
