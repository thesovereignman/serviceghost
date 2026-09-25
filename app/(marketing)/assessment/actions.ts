'use server'

import { randomUUID } from 'node:crypto'
import { ZodError } from 'zod'
import { createAssessment } from '@/lib/assessment/repository'
import { ATTRIBUTION_FIELDS, pickAttributionFromRecord } from '@/lib/analytics/attribution'
import { isAssessmentIntakeReady, isLocalAssessmentChallengeBypass, verifyAssessmentChallenge } from '@/lib/assessment/abuse'

export type AssessmentState =
  | { status: 'success'; email: string; website: string; resultUrl: string }
  | { status: 'error'; error: string; fieldErrors?: Record<string, string[]> }
  | null

export async function submitAssessment(_prev: AssessmentState, formData: FormData): Promise<AssessmentState> {
  if (!isAssessmentIntakeReady()) return { status: 'error', error: 'Scorecard requests are temporarily unavailable while we finish setting up delivery. Please check back soon.' }
  if (formData.get('company_website')) return { status: 'success', email: 'ok', website: 'ok', resultUrl: '/assessment' }
  try {
    if (!isLocalAssessmentChallengeBypass()) {
      const challenge = await verifyAssessmentChallenge(formData.get('cf-turnstile-response'))
      if (!challenge.ok) return { status: 'error', error: 'Please complete the verification and try again. If it has expired, refresh the verification first.' }
    }
    const attribution = pickAttributionFromRecord(Object.fromEntries(ATTRIBUTION_FIELDS.map((key) => [key, formData.get(key)])))
    const result = await createAssessment({ requestKey: formData.get('requestKey') || randomUUID(),
      website: formData.get('website'), name: formData.get('name'), email: formData.get('email'),
      businessName: formData.get('businessName') || undefined,
      reminderConsent: ['on','true'].includes(String(formData.get('reminderConsent'))), attribution })
    return { status: 'success', email: result.email, website: result.website, resultUrl: result.resultUrl }
  } catch (error) {
    if (error instanceof ZodError) return { status: 'error', error: 'Check the fields below.', fieldErrors: Object.fromEntries(Object.entries(error.flatten().fieldErrors).filter((entry): entry is [string, string[]] => Boolean(entry[1]))) }
    const message = error instanceof Error ? error.message : ''
    return { status: 'error', error: message.startsWith('Please use') ? message : 'We could not queue your scorecard. Please check the website address and try again shortly.' }
  }
}

/** Compatibility for old callers; both forms use the durable intake. */
export async function submitHeroAssessment(prev: AssessmentState, formData: FormData): Promise<AssessmentState> {
  if (!formData.get('name')) formData.set('name', String(formData.get('email') || '').split('@')[0] || 'Owner')
  return submitAssessment(prev, formData)
}
