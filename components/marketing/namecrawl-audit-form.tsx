'use client'

import { useActionState } from 'react'
import { submitNamecrawlAudit, type NamecrawlAuditState } from '@/app/(marketing)/namecrawl/actions'
import { NAMECRAWL } from '@/lib/commerce/namecrawl'

const initial: NamecrawlAuditState = null

export function NamecrawlAuditForm() {
  const [state, formAction, pending] = useActionState(submitNamecrawlAudit, initial)

  if (state?.status === 'success') {
    return (
      <div>
        <h2
          style={{
            fontFamily: 'var(--sg-font-serif)',
            fontSize: 'clamp(28px, 4vw, 36px)',
            lineHeight: 1.1,
            margin: '0 0 14px',
            maxWidth: '16ch',
          }}
        >
          We&apos;ll run the prompts a client actually types.
        </h2>
        <p style={{ margin: 0, color: 'var(--sg-muted)', maxWidth: '42ch', lineHeight: 1.55 }}>
          You&apos;ll get the current ChatGPT answer, the pages it cites, and the sentence your
          site is missing. No score. No dashboard.
        </p>
      </div>
    )
  }

  const fe = state?.status === 'error' ? state.fieldErrors : undefined

  return (
    <form action={formAction} style={{ display: 'grid', gap: 16 }}>
      <input
        type="text"
        name="company_website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        style={{ display: 'none' }}
      />
      <label style={{ display: 'grid', gap: 7 }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em', marginBottom: 0 }}>
          Full name
        </span>
        <input
          name="name"
          type="text"
          required
          placeholder="Your name as clients search it"
          className="sg-input sg-input-name"
          aria-invalid={Boolean(fe?.name)}
          disabled={pending}
        />
        <Helper>As a client would type it into ChatGPT.</Helper>
        {fe?.name?.[0] ? <FieldError>{fe.name[0]}</FieldError> : null}
      </label>
      <label style={{ display: 'grid', gap: 7 }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em', marginBottom: 0 }}>
          Category
        </span>
        <select
          name="category"
          required
          className="sg-input sg-input-name"
          defaultValue="ux"
          disabled={pending}
        >
          {NAMECRAWL.categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        {fe?.category?.[0] ? <FieldError>{fe.category[0]}</FieldError> : null}
      </label>
      <label style={{ display: 'grid', gap: 7 }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em', marginBottom: 0 }}>
          Email
        </span>
        <input
          name="email"
          type="email"
          required
          placeholder="you@studio.com"
          className="sg-input"
          aria-invalid={Boolean(fe?.email)}
          disabled={pending}
        />
        <Helper>We send the report here. No drip sequence.</Helper>
        {fe?.email?.[0] ? <FieldError>{fe.email[0]}</FieldError> : null}
      </label>
      <label style={{ display: 'grid', gap: 7 }}>
        <span className="sg-label" style={{ letterSpacing: '0.08em', marginBottom: 0 }}>
          Website <span style={{ textTransform: 'none', letterSpacing: 0 }}>(optional)</span>
        </span>
        <input
          name="website"
          type="text"
          inputMode="url"
          placeholder="yourname.com"
          className="sg-input"
          aria-invalid={Boolean(fe?.website)}
          disabled={pending}
        />
        {fe?.website?.[0] ? <FieldError>{fe.website[0]}</FieldError> : null}
      </label>
      {state?.status === 'error' ? (
        <p style={{ color: 'var(--sg-madder)', fontSize: 13, margin: 0 }}>{state.error}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="sg-btn sg-btn-primary"
        style={{ padding: 16 }}
      >
        {pending ? 'Sending…' : NAMECRAWL.cta}
      </button>
    </form>
  )
}

function Helper({ children }: { children: string }) {
  return (
    <span style={{ display: 'block', color: 'var(--sg-muted)', fontSize: 13, lineHeight: 1.4 }}>
      {children}
    </span>
  )
}

function FieldError({ children }: { children: string }) {
  return (
    <span style={{ display: 'block', color: 'var(--sg-madder)', fontSize: 13 }}>
      {children}
    </span>
  )
}
