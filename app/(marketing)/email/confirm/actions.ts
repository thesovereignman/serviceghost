'use server'

import { redirect } from 'next/navigation'
import { completeScorecardOptIn } from '@/lib/email/opt-in'

export async function confirmEmailAction(formData: FormData) {
  const token = String(formData.get('token') ?? '')
  const result = await completeScorecardOptIn(token)
  redirect(`/email/confirmed?status=${result.status}${result.grow ? '&report=grow' : ''}${result.held ? '&queue=held' : ''}`)
}
