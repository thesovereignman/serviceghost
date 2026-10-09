/**
 * Server gate. NEXT_PUBLIC_GASPAR_ENABLED is inlined at build time.
 * When it is not the exact string "true", this is a dead branch: no extra
 * DOM and the client widget is not imported.
 */
export async function GasparSlot() {
  if (process.env.NEXT_PUBLIC_GASPAR_ENABLED !== 'true') return null
  const { GasparWidget } = await import('./GasparWidget')
  return <GasparWidget />
}
