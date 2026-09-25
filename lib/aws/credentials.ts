/**
 * AWS credentials for the app's SES and SQS clients (rule K2).
 *
 * - AWS_ROLE_ARN set: temporary credentials from Vercel OIDC federation. The
 *   OIDC token comes from the current request (header x-vercel-oidc-token,
 *   exposed through Vercel's request context) or VERCEL_OIDC_TOKEN, and is
 *   exchanged for role credentials with STS AssumeRoleWithWebIdentity. This
 *   is what `awsCredentialsProvider` in @vercel/functions/oidc does; that
 *   package is not installed here, so the same two steps are inlined.
 * - AWS_ROLE_ARN unset: `undefined`, so the SDK uses its default provider
 *   chain (for example the static AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY
 *   that production has today).
 *
 * Either way a missing credential fails the call closed; nothing is logged.
 */

export const AWS_APP_REGION = 'us-west-2'

type AwsCredentials = { accessKeyId: string; secretAccessKey: string; sessionToken?: string; expiration?: Date }
export type AwsCredentialsProvider = () => Promise<AwsCredentials>

const REQUEST_CONTEXT = Symbol.for('@vercel/request-context')
const ROLE_ARN = /^arn:aws:iam::\d{12}:role\/[\w+=,.@/-]{1,512}$/

function credentialsError(message: string) {
  // The SDK treats this name as "no credentials from this provider".
  return Object.assign(new Error(message), { name: 'CredentialsProviderError' })
}

/** The Vercel OIDC token for this invocation, or null when none is available. */
export function vercelOidcToken(env: NodeJS.ProcessEnv = process.env): string | null {
  const context = (globalThis as Record<symbol, unknown>)[REQUEST_CONTEXT] as
    | { get?: () => { headers?: Record<string, string | string[] | undefined> } | undefined }
    | undefined
  const header = context?.get?.()?.headers?.['x-vercel-oidc-token']
  const token = (Array.isArray(header) ? header[0] : header) || env.VERCEL_OIDC_TOKEN
  return token || null
}

/**
 * Credentials for an AWS client in this app. Returns undefined to use the
 * SDK's default chain when no role is configured.
 */
export function appAwsCredentials(env: NodeJS.ProcessEnv = process.env): AwsCredentialsProvider | undefined {
  const roleArn = env.AWS_ROLE_ARN
  if (!roleArn) return undefined
  if (!ROLE_ARN.test(roleArn)) return async () => { throw credentialsError('AWS_ROLE_ARN is not an IAM role ARN') }
  return async () => {
    const token = vercelOidcToken(env)
    if (!token) throw credentialsError('AWS_ROLE_ARN is set but no Vercel OIDC token is available; enable OIDC federation on the Vercel project')
    const { fromWebToken } = await import('@aws-sdk/credential-provider-web-identity')
    return fromWebToken({
      roleArn,
      webIdentityToken: token,
      roleSessionName: 'service-ghost-app',
      clientConfig: { region: AWS_APP_REGION },
    })()
  }
}
