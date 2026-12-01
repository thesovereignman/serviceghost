'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { entrySchema, CampaignError } from '@/lib/giveaway/model'
import { verifiedLeadEmail } from '@/lib/email/guard'
import { rateLimit, submitEntry } from '@/lib/giveaway/store'
import { rateKey, receiptToken } from '@/lib/giveaway/security'
import { evaluateEarlyGate, evaluateEmailRateLimit, scoreLeadContent } from '@/lib/leads/spam-gate'

export type FormState = { error?: string }
export async function enterGiveaway(_state: FormState, form: FormData): Promise<FormState> {
  const early = await evaluateEarlyGate(form)
  if (early.decision === 'drop') redirect('/giveaway/entered')
  if (early.decision === 'retry') return { error: early.error }

  const parsed = entrySchema.safeParse({
    name: form.get('name'), email: form.get('email'), phone: form.get('phone'), business: form.get('business'),
    businessType:form.get('businessType'),trade:form.get('trade'), state: form.get('state'), website: form.get('website'), track: form.get('track'),
    challenge:form.get('challenge'),inquiryMethod:form.get('inquiryMethod'),
    attribution:Object.fromEntries(['utm_source','utm_medium','utm_campaign','utm_content','utm_term','partner_id'].map(key=>[key,form.get(key)]).filter(([,v])=>typeof v==='string'&&v.length>0)),
    emailConsent: form.get('emailConsent') === 'on', smsConsent: form.get('smsConsent') === 'on', adminSmsConsent: form.get('adminSmsConsent') === 'on',
    eligible: form.get('eligible') === 'on' ? true : false, rulesAccepted: form.get('rulesAccepted') === 'on' ? true : false,
    rulesVersion: form.get('rulesVersion'), websiteConfirm: form.get('websiteConfirm') ?? '', source: form.get('source') ?? '',
  })
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Review the form and try again.' }
  const verified = await verifiedLeadEmail(parsed.data.email)
  if (!verified.ok) return { error: verified.fieldErrors.email[0] ?? verified.error }
  parsed.data.email = verified.email
  const emailGate = await evaluateEmailRateLimit(verified.email)
  if (emailGate.decision === 'drop') redirect('/giveaway/entered')
  const content = scoreLeadContent({
    name: parsed.data.name,
    company: parsed.data.business,
    message: parsed.data.challenge,
  })
  if (content.status === 'spam') redirect('/giveaway/entered')
  if (process.env.GIVEAWAY_SMS_ENABLED !== 'true' && (parsed.data.smsConsent || parsed.data.adminSmsConsent)) return { error: 'Text notifications are not enabled. Please enter using email notifications.' }
  try {
    const requestHeaders = await headers()
    const forwarded = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
    await rateLimit(rateKey(forwarded))
    // Allowlisted landing attribution is carried in bounded form fields: campaign
    // pages intentionally send no Referer, protecting private receipt URLs.
    const id = await submitEntry(parsed.data)
    if (!id) redirect('/giveaway/entered?duplicate=1')
    const token = receiptToken(id)
    const cookieStore = await cookies()
    cookieStore.set('sg_giveaway_receipt', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/giveaway', maxAge: 60 * 60 * 24 * 180 })
    redirect('/giveaway/entered')
  } catch (error) {
    if (error && typeof error === 'object' && 'digest' in error && String(error.digest).startsWith('NEXT_REDIRECT')) throw error
    return { error: error instanceof CampaignError ? error.message : 'We could not save your entry. Please try again.' }
  }
}
