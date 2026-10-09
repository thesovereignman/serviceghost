/**
 * Gaspar voice widget + write gates.
 * Read process.env at call time so tests can flip flags without reloading modules.
 *
 * NEXT_PUBLIC_GASPAR_ENABLED must be the exact string "true" or the widget
 * is not mounted (unset / "TRUE" / "false" → off). Preview/prod stay
 * byte-identical to pre-Gaspar HTML while the flag is off.
 */

export function isGasparEnabled(): boolean {
  return process.env.NEXT_PUBLIC_GASPAR_ENABLED === 'true'
}

/** Live DB / SES / GHL writes. Anything other than "true" is dry-run. */
export function isGasparLiveWrites(): boolean {
  return process.env.GASPAR_LIVE_WRITES === 'true'
}

export function gasparBotUrl(): string | undefined {
  const raw = process.env.GASPAR_BOT_URL?.trim()
  return raw ? raw.replace(/\/$/, '') : undefined
}

export function gasparInternalSecret(): string | undefined {
  const dedicated = process.env.GASPAR_INTERNAL_SECRET?.trim()
  if (dedicated) return dedicated
  const session = process.env.SESSION_SECRET?.trim()
  return session && session.length >= 32 ? session : undefined
}
