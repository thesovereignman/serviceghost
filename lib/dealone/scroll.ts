// Send any "Get my free buyer scan" CTA that isn't itself a form to the
// hero capture form, and put the cursor in the email field.
export function goToHeroCapture(e: { preventDefault(): void }) {
  e.preventDefault()
  const target = document.getElementById('get-scan')
  const input = document.getElementById('hero-email') as HTMLInputElement | null
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  input?.focus({ preventScroll: true })
}
