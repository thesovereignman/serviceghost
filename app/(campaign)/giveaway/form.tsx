'use client'

import { useActionState } from 'react'
import { enterGiveaway, type FormState } from './actions'
import { EMAIL_CONSENT, SMS_CONSENT } from '@/lib/giveaway/model'
import styles from './giveaway.module.css'
import { SpamGateFields } from '@/components/marketing/spam-gate-fields'

const initial: FormState = {}
export function GiveawayForm({ rulesVersion, smsEnabled = false, attribution = {} }: { rulesVersion: string; smsEnabled?: boolean; attribution?: Record<string,string> }) {
  const [state, action, pending] = useActionState(enterGiveaway, initial)
  return <form action={action} className={styles.entryForm} aria-label="Golden Ticket giveaway entry">
    <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
    <label>Business email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>Phone <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" placeholder="+1 813 555 0123" maxLength={20} aria-describedby={smsEnabled ? 'sms-consent-copy' : undefined}/></label>
    <label>Business name<input name="business" autoComplete="organization" required maxLength={160}/></label>
    <label>Business category<select name="businessType" required defaultValue=""><option value="" disabled>Select one</option><option value="contractor">Contractor</option><option value="field_service">Adjacent field service</option><option value="appointments">Appointment based</option><option value="consultations">Consultation based</option><option value="other_local_service">Other local service business</option></select></label>
    <label>What type of work do you do?<input name="trade" required minLength={2} maxLength={100} placeholder="Roofing, restoration, dental, design…"/></label>
    <label>Business state / territory<input name="state" autoComplete="address-level1" required maxLength={80}/></label>
    <label>Website <span>(optional)</span><input name="website" type="url" autoComplete="url" placeholder="https://" maxLength={250}/></label>
    <label>What does your business want more of?<select name="track" required defaultValue=""><option value="" disabled>Select one</option><option value="jobs">Qualified job inquiries</option><option value="appointments">Appointments</option><option value="consultations">Consultations</option></select></label>
    <label>How do customers usually reach you?<select name="inquiryMethod" required defaultValue=""><option value="" disabled>Select one</option><option value="phone">Phone calls</option><option value="website">Website forms</option><option value="booking">Online bookings</option><option value="mixed">A mix of these</option><option value="other">Other</option></select></label>
    <label>What is the biggest challenge you face turning inquiries into booked work?<textarea name="challenge" required minLength={10} maxLength={1200} rows={3}/></label>
    <SpamGateFields />
    <input type="hidden" name="rulesVersion" value={rulesVersion}/>
    <input type="hidden" name="source" value="website"/>
    {Object.entries(attribution).map(([key,value])=><input key={key} type="hidden" name={key} value={value}/>)}
    <label className={styles.consent}><input type="checkbox" name="eligible" required/><span>I meet the eligibility requirements in the <a href="/giveaway/rules" target="_blank" rel="noreferrer">Official Rules</a> and certify my business information is accurate.</span></label>
    <label className={styles.consent}><input type="checkbox" name="rulesAccepted" required/><span>I have read and agree to the <a href="/giveaway/rules" target="_blank" rel="noreferrer">Official Rules</a>. No purchase necessary. Contest administration email about this entry and result is separate from marketing.</span></label>
    <label className={styles.consent}><input type="checkbox" name="emailConsent"/><span>{EMAIL_CONSENT}</span></label>
    {smsEnabled && <><label className={styles.consent}><input type="checkbox" name="smsConsent"/><span id="sms-consent-copy">{SMS_CONSENT}</span></label>
    <label className={styles.consent}><input type="checkbox" name="adminSmsConsent"/><span>Optional: text me entry confirmation and contest result updates. These are contest administration messages, separate from marketing. Message and data rates may apply. Reply STOP to stop texts.</span></label></>}
    {!smsEnabled && <p className={styles.smallPrint}>Entry confirmation and contest results are sent by email. Text notifications are not enabled.</p>}
    <label className={styles.trap} aria-hidden="true">Leave blank<input name="websiteConfirm" tabIndex={-1} autoComplete="off"/></label>
    {state.error && <p role="alert" className={styles.formError}>{state.error}</p>}
    <button className={styles.formSubmit} type="submit" disabled={pending}>{pending ? 'Submitting…' : 'Enter to Win'}</button>
    <p className={styles.smallPrint}>One entry per eligible business. Marketing choices are optional and do not affect entry or odds.</p>
  </form>
}
