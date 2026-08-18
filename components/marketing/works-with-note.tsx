/** Consider / install stage only — do not put this on cold pages. */
export function WorksWithNote({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="sg-works-with">
        We integrate with GoHighLevel and ServiceTitan. You own the accounts.
      </p>
    )
  }

  return (
    <p className="sg-works-with">
      We integrate with <strong>GoHighLevel</strong> and <strong>ServiceTitan</strong> so capture and
      the Ghost land in the CRM and calendar you already run. You own those accounts — we do not
      resell your data.
    </p>
  )
}
