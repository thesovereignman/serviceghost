import { useRef, useState, type FormEvent } from 'react'
import { submitLead } from '@/lib/dealone/leads'
import { IconCheckCircle } from './Icons'

type Props = {
  /** Which CTA on the page this form is — stored with every lead. */
  source: string
  /** Pricing tier name, when the form was opened from a tier button. */
  tier?: string
  /** Anchor id for the wrapper (used by nav / final CTA links). */
  id?: string
  /** id for the email input so CTAs elsewhere can focus it. */
  inputId?: string
  center?: boolean
  stacked?: boolean
  autoFocus?: boolean
}

export default function CaptureForm({ source, tier, id, inputId, center, stacked, autoFocus }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const emailRef = useRef<HTMLInputElement>(null)
  const hpRef = useRef<HTMLInputElement>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    const ok = await submitLead({
      email: emailRef.current?.value ?? '',
      source,
      tier,
      honeypot: hpRef.current?.value ?? '',
    })
    setState(ok ? 'done' : 'error')
  }

  const classes = ['capture', center && 'capture--center', stacked && 'capture--stacked']
    .filter(Boolean)
    .join(' ')

  if (state === 'done') {
    return (
      <div className={classes} id={id}>
        <div className="capture-success" role="status">
          <IconCheckCircle />
          <p>
            You&rsquo;re on the founding list. We onboard in small batches, in signup order — you&rsquo;ll get
            one email when your batch opens with a link to run your free Buyer Scan. Nothing else
            lands in your inbox before that.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={classes} id={id}>
      <form onSubmit={onSubmit}>
        <input
          ref={emailRef}
          id={inputId}
          type="email"
          required
          placeholder="you@yourstartup.com"
          aria-label="Your email address"
          autoComplete="email"
          autoFocus={autoFocus}
        />
        {/* Honeypot: invisible to people, tempting to bots. Filled ⇒ silently dropped. */}
        <div className="visually-hidden" aria-hidden="true">
          <label>
            Leave this field empty
            <input ref={hpRef} type="text" name="company_website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'Adding you…' : 'Get my free buyer scan'}
        </button>
      </form>
      {state === 'error' && (
        <p className="capture-error">Something went wrong on our end — please try again.</p>
      )}
      <p className="capture-note">No spam. One email when your scan opens — that&rsquo;s it.</p>
    </div>
  )
}
