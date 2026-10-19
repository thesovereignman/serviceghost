'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import {
  INVALID_EMAIL,
  LeadSubmissionError,
  SIGNUP_FAILED,
  SIGNUP_SUCCESS,
  submitLead,
  type LeadSource,
  type PricingTier,
} from '@/lib/invoice-recovery/leads';

export interface LeadFormProps {
  source: LeadSource;
  tier?: PricingTier;
  id?: string;
  onSuccess?: () => void;
}

export function LeadForm({ source, tier, id, onSuccess }: LeadFormProps) {
  const generatedId = useId();
  const formId = id ?? `lead-${source}-${generatedId}`;
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState('');
  const inFlight = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || complete) return;
    inFlight.current = true;
    setSubmitting(true);
    setError('');
    try {
      const result = await submitLead({ email, source, tier, honeypot });
      setComplete(true);
      // Dropped bot submissions must not count as real conversions.
      if (result.status === 'saved') onSuccess?.();
    } catch (failure) {
      setError(failure instanceof LeadSubmissionError ? failure.message : SIGNUP_FAILED);
    } finally {
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <form
      id={formId}
      className={`lead-form lead-form--${source}`}
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
    >
      {complete ? (
        <p className="lead-form__success" role="status" aria-live="polite">{SIGNUP_SUCCESS}</p>
      ) : (
        <>
          {tier && <p className="lead-form__tier">Selected: {tier}</p>}
          <label className="lead-form__label" htmlFor={`${formId}-email`}>Email address</label>
          <div className="lead-form__fields">
            <input
              id={`${formId}-email`}
              className="lead-form__email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@yourrestaurantgroup.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={254}
              disabled={submitting}
              aria-invalid={error === INVALID_EMAIL}
              aria-describedby={`${formId}-privacy${error ? ` ${formId}-error` : ''}`}
            />
            <button className="button button-primary lead-form__submit" type="submit" disabled={submitting}>
              {submitting ? 'Saving your spot…' : 'Get my free 90-day lookback'}
            </button>
          </div>
          <div className="lead-form__honeypot" aria-hidden="true">
            <label htmlFor={`${formId}-website`}>Leave this field empty</label>
            <input
              id={`${formId}-website`}
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>
          <p className="lead-form__privacy" id={`${formId}-privacy`}>
            No spam, no sharing your email — one message when your lookback spot opens.
          </p>
          {error && <p className="lead-form__error" id={`${formId}-error`} role="alert">{error}</p>}
        </>
      )}
    </form>
  );
}

export default LeadForm;
