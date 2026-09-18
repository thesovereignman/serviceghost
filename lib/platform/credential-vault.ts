import 'server-only'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { z } from 'zod'

const keyId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/)
const envelopeSchema = z.object({ version: z.literal(1), keyId, nonce: z.string(), tag: z.string(), ciphertext: z.string() }).strict()
const scopeSchema = z.object({ tenantId: z.string().uuid(), provider: z.literal('ghl'), locationId: z.string().regex(/^[A-Za-z0-9_-]{1,200}$/) }).strict()
export type CredentialScope = z.infer<typeof scopeSchema>
export type CredentialKeys = { activeKeyId: string; keys: Record<string, string> }

function keyFor(config: CredentialKeys, id: string) {
  keyId.parse(id)
  const encoded = config.keys[id]
  if (!encoded || !/^[A-Za-z0-9+/]{43}=$/.test(encoded)) throw new Error('Credential encryption key unavailable')
  const key = Buffer.from(encoded, 'base64')
  if (key.length !== 32 || key.toString('base64') !== encoded) throw new Error('Credential encryption key unavailable')
  return key
}

/** Provision keys in the deployment secret manager, never in client env or DB.
 * Keep old key IDs during rotation until all envelopes have been re-encrypted.
 */
export function credentialKeysFromEnvironment(): CredentialKeys {
  try {
    return z.object({ activeKeyId: keyId, keys: z.record(z.string()) }).strict().parse(JSON.parse(process.env.SG_CREDENTIAL_KEYS ?? ''))
  } catch { throw new Error('Customer credential vault is not configured') }
}

function aad(scope: CredentialScope) {
  const parsed = scopeSchema.parse(scope)
  return Buffer.from(JSON.stringify(['sg-customer-credential', 1, parsed.tenantId, parsed.provider, parsed.locationId]))
}

export function sealCustomerToken(token: string, scope: CredentialScope, config = credentialKeysFromEnvironment()): string {
  const secret = z.string().min(1).max(10000).parse(token)
  const nonce = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', keyFor(config, config.activeKeyId), nonce)
  cipher.setAAD(aad(scope))
  const ciphertext = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()])
  return JSON.stringify({ version: 1, keyId: config.activeKeyId, nonce: nonce.toString('base64'), tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64') })
}

export function openCustomerToken(envelope: string, scope: CredentialScope, config = credentialKeysFromEnvironment()): string {
  try {
    if (envelope.length > 20000) throw new Error('Invalid envelope')
    const parsed = envelopeSchema.parse(JSON.parse(envelope))
    const nonce = Buffer.from(parsed.nonce, 'base64')
    const tag = Buffer.from(parsed.tag, 'base64')
    if (nonce.length !== 12 || tag.length !== 16) throw new Error('Invalid envelope')
    const decipher = createDecipheriv('aes-256-gcm', keyFor(config, parsed.keyId), nonce)
    decipher.setAAD(aad(scope)); decipher.setAuthTag(tag)
    const plaintext = Buffer.concat([decipher.update(Buffer.from(parsed.ciphertext, 'base64')), decipher.final()]).toString('utf8')
    return z.string().min(1).max(10000).parse(plaintext)
  } catch { throw new Error('Customer credential could not be authenticated') }
}
