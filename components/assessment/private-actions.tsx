'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { OFFER } from '@/lib/commerce/offer'

export function RefreshResult() {
  const router = useRouter()
  return <button type="button" className="sg-btn sg-btn-ghost" style={{ padding: '14px 20px', minHeight: 44 }} onClick={() => router.refresh()}>Check status</button>
}

/**
 * Help text for a failed private-link action. It mentions replying only when
 * a Reply-To mailbox that receives mail is configured (SES_REPLY_TO;
 * docs/email/SES-RULES.md F4); the server page passes that in.
 */
function helpLine(replyHelp: boolean, email: string) {
  return replyHelp ? `Try again, or reply to your ${email} for help.` : 'Try again in a few minutes.'
}

export function EmailPreferenceAction({ token, replyHelp = false }: { token: string; replyHelp?: boolean }) {
  const [state, setState] = useState<'idle' | 'pending' | 'complete' | 'stopped' | 'error'>('idle')
  async function submit() {
    setState('pending')
    try {
      const response = await fetch('/api/assessment/consent', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) })
      const data = await response.json()
      if (!response.ok) throw new Error('Unavailable')
      setState(data.confirmed === false ? 'stopped' : 'complete')
    } catch { setState('error') }
  }
  if (state === 'complete') return <p role="status" style={{ fontSize: 18, lineHeight: 1.7 }}>{`Confirmed. You can receive up to two reminders to book your ${OFFER.scorecard.explanatoryName}.`}</p>
  if (state === 'stopped') return <p role="status" style={{ lineHeight: 1.7 }}>No reminders have been added. This sequence has already ended, for example because you booked or asked us to stop.</p>
  return <><button type="button" disabled={state === 'pending'} className="sg-btn sg-btn-primary" style={{ padding: '14px 20px', minHeight: 44 }} onClick={submit}>{state === 'pending' ? 'Saving…' : 'Confirm my two booking reminders'}</button>{state === 'error' && <p role="alert" style={{ color: 'var(--sg-madder)', lineHeight: 1.7 }}>This link could not be processed. It may be unavailable or expired. {helpLine(replyHelp, 'scorecard email')}</p>}</>
}

/**
 * The two unsubscribe scopes (lib/email/unsubscribe.ts): stop all email from
 * Service Ghost, or only reminders and other marketing, which leaves the mail
 * the person asked for (R1). Each button POSTs; opening the page changes
 * nothing (RFC 8058, docs/email/SES-RULES.md U2).
 */
export function UnsubscribeChoices({ token, endpoint, marketingLabel, marketingDone, replyHelp = false }: {
  token: string
  endpoint: '/api/assessment/unsubscribe' | '/api/email/unsubscribe'
  /** What the marketing-only button stops, e.g. "booking reminders". */
  marketingLabel: string
  /** The confirmation after a marketing-only opt-out. */
  marketingDone: string
  replyHelp?: boolean
}) {
  const [state, setState] = useState<'idle' | 'pending' | 'all' | 'marketing' | 'error'>('idle')
  async function submit(scope: 'all' | 'marketing') {
    setState('pending')
    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, scope }) })
      if (!response.ok) throw new Error('Unavailable')
      setState(scope)
    } catch { setState('error') }
  }
  if (state === 'all') return <p role="status" style={{ fontSize: 18, lineHeight: 1.7 }}>Done. Service Ghost will not email this address again.</p>
  if (state === 'marketing') return <p role="status" style={{ fontSize: 18, lineHeight: 1.7 }}>{marketingDone}</p>
  return <>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      <button type="button" disabled={state === 'pending'} className="sg-btn sg-btn-primary" style={{ padding: '14px 20px', minHeight: 44 }} onClick={() => submit('all')}>{state === 'pending' ? 'Saving…' : 'Stop all email from Service Ghost'}</button>
      <button type="button" disabled={state === 'pending'} className="sg-btn sg-btn-ghost" style={{ padding: '14px 20px', minHeight: 44 }} onClick={() => submit('marketing')}>{`Only stop ${marketingLabel}`}</button>
    </div>
    {state === 'error' && <p role="alert" style={{ color: 'var(--sg-madder)', lineHeight: 1.7 }}>This link could not be processed. It may be unavailable or expired. {helpLine(replyHelp, 'email')}</p>}
  </>
}

const questions = [
  ['priority', 'What would you most like to improve in the next 30 days?', 'One goal is enough. Include the service or customer you want to focus on.'],
  ['inquirySource', 'Where do your best enquiries come from?', 'For example: referrals, search, repeat customers, social, or ads.'],
  ['inquiryVolume', 'Roughly how many enquiries do you receive?', 'Give a weekly or monthly estimate, or say you do not know.'],
  ['responseProcess', 'What happens after someone contacts you?', 'Who replies, how quickly, and how do you follow up?'],
  ['constraint', 'What limits growth or capacity today?', 'Consider team capacity, time, budget, delivery, and repeat business.'],
  ['decisionMaker', 'Who decides which changes to make?', 'Include other people who should join the assessment.'],
] as const

export function AssessmentQuestionnaire({ token, initial, replyHelp = false }: { token: string; initial?: Record<string, unknown> | null; replyHelp?: boolean }) {
  const [state, setState] = useState<'idle' | 'pending' | 'saved' | 'error'>('idle')
  async function submit(form: FormData) {
    setState('pending')
    const answers = Object.fromEntries(questions.map(([key]) => [key, String(form.get(key) ?? '')]))
    try {
      const response = await fetch('/api/assessment/questionnaire', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, answers }) })
      if (!response.ok) throw new Error('Unavailable')
      setState('saved')
    } catch { setState('error') }
  }
  return <form action={submit}>
    <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--sg-muted)' }}>About five minutes. Start with your priority. Leave other answers blank if you are unsure; we can cover them on the call.</p>
    {questions.map(([key, label, hint]) => <label key={key} style={{ display: 'block', margin: '24px 0', fontSize: 15, lineHeight: 1.6 }}><span style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>{label}{key === 'priority' ? ' (required)' : ''}</span><span style={{ display: 'block', fontSize: 13, color: 'var(--sg-muted)', marginBottom: 10 }}>{hint}</span><textarea className="sg-input" name={key} defaultValue={typeof initial?.[key] === 'string' ? initial[key] as string : ''} rows={3} maxLength={2000} required={key === 'priority'} style={{ minHeight: 100, width: '100%' }} /></label>)}
    <button type="submit" disabled={state === 'pending'} className="sg-btn sg-btn-primary" style={{ padding: '14px 20px', minHeight: 44 }}>{state === 'pending' ? 'Saving…' : 'Save my answers'}</button>
    {state === 'saved' && <p role="status" style={{ lineHeight: 1.7 }}>Your answers are saved. You can update them before the call.</p>}
    {state === 'error' && <p role="alert" style={{ color: 'var(--sg-madder)', lineHeight: 1.7 }}>We could not save your answers. Please try again.{replyHelp ? ' If this link has expired, reply to your scorecard email.' : ''}</p>}
  </form>
}
