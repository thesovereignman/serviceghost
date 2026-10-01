/**
 * Operator Desk shell — same Paper Ghost chrome as (marketing), kept in its
 * own route group so /ops (lead PII) does not load marketing analytics tags.
 */
export default function OpsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="marketing">
      <div className="sg-wool" aria-hidden="true" />
      {children}
    </div>
  )
}
