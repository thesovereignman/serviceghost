/** Tenant membership roles on the private platform. Checked by a DB constraint. */
export type TenantRole = 'owner' | 'member' | 'sg_operator'

/**
 * Access and state errors raised by the private platform. Pages translate
 * `forbidden` into a sign-in redirect and `not_found` into a 404; the message
 * is safe to show to the signed-in user.
 */
export class PlatformError extends Error {
  constructor(
    public readonly code: 'forbidden' | 'conflict' | 'invalid' | 'not_found',
    message: string,
  ) {
    super(message)
    this.name = 'PlatformError'
  }
}
