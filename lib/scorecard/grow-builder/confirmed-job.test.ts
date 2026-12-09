import { describe, expect, it } from 'vitest'
import { readGrowJob } from './confirmed-job.mjs'

const event = {
  type: 'jason.report.grow.confirmed',
  job_id: '3580b72f-633f-4304-ad26-2b9f05e3b60b',
  website: 'https://shop.example.com',
}

describe('the confirmed Grok job', () => {
  it('reads the owner and job identifiers from the authenticated event', () => {
    expect(readGrowJob(event)).toEqual({expectedHost: 'shop.example.com', jobId: event.job_id})
  })

  it.each([
    { ...event, type: 'form-fill' }, { ...event, job_id: 'from-evidence' },
    { ...event, website: 'https://127.0.0.1' }, { ...event, website: 'https://shop.example.com/private' },
    { ...event, email: 'unused@example.org' }, { ...event, website: undefined },
  ])('rejects an event outside the confirmed Grow contract', invalid => {
    expect(() => readGrowJob(invalid)).toThrow('Expected a confirmed Grow job')
  })
})
