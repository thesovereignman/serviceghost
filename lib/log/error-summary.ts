/**
 * What a server log may say about an error from a form action: its class name
 * and, for a database error, the SQLSTATE code. Never the message, which for a
 * failed insert repeats the query parameters (drizzle's DrizzleQueryError:
 * "Failed query: … params: <name>, <email>, …"), and never the error object.
 */
export function errorSummary(error: unknown): string {
  if (!(error instanceof Error)) return 'error'
  const causeCode = (error as { cause?: { code?: unknown } }).cause?.code
  const ownCode = (error as { code?: unknown }).code
  const code = [causeCode, ownCode].find((value): value is string => typeof value === 'string' && /^[A-Z0-9_]{1,16}$/i.test(value))
  return code ? `${error.name} ${code}` : error.name
}
