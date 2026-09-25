import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { test } from 'node:test'

/**
 * CI gate for docs/email/SES-RULES.md F8 and §5 step 12: one send path.
 *
 * - SendEmailCommand, the SES clients and their packages may appear only in
 *   lib/email/ses.ts (the transport).
 * - Resend (api.resend.com or the SDK) may appear only in
 *   lib/email/staff-fallback.ts (exception K3-a, staff alerts only).
 * - No other email provider SDK may appear at all, whether imported,
 *   required or loaded with a dynamic import, and no code may call an SES
 *   endpoint directly.
 * - The transport itself (lib/email/ses.ts) may be imported for its values
 *   only by the guard and by Path A (lib/leads/notify.ts, founder decision
 *   2026-09-25). Anything else that imported sendEmail would skip consent,
 *   suppression and caps exactly the way Path A does. Type-only imports are
 *   fine. The tests listed below pass a fake SES client.
 *
 * It scans every source file of the app, including tests and scripts.
 */

const ROOT = process.cwd()
const SCANNED_DIRECTORIES = ['app', 'lib', 'components', 'db', 'scripts', 'hooks', 'types', 'infrastructure']
const SCANNED_ROOT_FILES = ['proxy.ts', 'next.config.ts', 'drizzle.config.ts', 'instrumentation.ts', 'middleware.ts']
const SOURCE = /\.(?:[cm]?[jt]sx?)$/
const SELF = 'lib/email/source-scan.test.ts'

/** The transport module however it is addressed: '@/lib/email/ses', '../email/ses', './ses' (inside lib/email). */
const SES_MODULE = String.raw`(?:@\/lib\/email\/ses|(?:\.\.?\/)+(?:[\w-]+\/)*email\/ses|\.\/ses)`
/**
 * A value import or re-export of the transport: static, dynamic or require.
 * `import type { … }` and `export type { … }` carry no code and pass.
 */
const TRANSPORT_IMPORT = new RegExp(
  String.raw`(?:^|[\s;])(?:import|export)\s+(?!type[\s{*])[^'";]*?['"]${SES_MODULE}['"]` +
  String.raw`|(?:import|require)\(\s*['"]${SES_MODULE}['"]\s*\)`,
  'm',
)

const RULES: { name: string; pattern: RegExp; allowed: string[] }[] = [
  {
    name: 'SES send command or client',
    pattern: /\bSendEmailCommand\b|\bSendRawEmailCommand\b|\bSendBulkEmailCommand\b|\bSESv2Client\b|\bSESClient\b|@aws-sdk\/client-sesv?2?\b|\bnodemailer-ses/,
    allowed: ['lib/email/ses.ts'],
  },
  {
    name: 'Resend',
    pattern: /api\.resend\.com|from\s+['"]resend['"]|require\(\s*['"]resend['"]\s*\)|import\(\s*['"]resend['"]\s*\)/,
    allowed: ['lib/email/staff-fallback.ts'],
  },
  {
    name: 'another email provider',
    pattern: /from\s+['"](?:nodemailer|@sendgrid\/mail|postmark|mailgun\.js|@mailchimp\/mailchimp_transactional|@react-email\/[\w-]+|loops|@loops-so\/[\w-]+)['"]|api\.sendgrid\.com|api\.postmarkapp\.com|api\.mailgun\.net|app\.loops\.so\/api/,
    allowed: [],
  },
  {
    name: 'another email provider (require/dynamic import) or a raw SES endpoint',
    pattern: /(?:require|import)\(\s*['"](?:nodemailer|resend|@sendgrid\/mail|postmark|mailgun\.js|@mailchimp\/mailchimp_transactional|loops|@loops-so\/[\w-]+|@aws-sdk\/client-sesv?2?)['"]\s*\)|\bemail(?:-smtp)?\.[a-z0-9-]+\.amazonaws\.com/,
    allowed: [],
  },
  {
    name: 'direct SES transport call outside the guard and Path A',
    pattern: TRANSPORT_IMPORT,
    allowed: [
      'lib/email/guard.ts',
      'lib/leads/notify.ts',
      'lib/email/ses.test.ts',
      'lib/email/guard.test.ts',
      'lib/email/templates.test.ts',
      'lib/email/store.integration.test.ts',
      'lib/assessment/mail.test.ts',
      'lib/assessment/infrastructure.test.ts',
    ],
  },
]

async function sourceFiles(directory: string): Promise<string[]> {
  let entries
  try { entries = await readdir(join(ROOT, directory), { withFileTypes: true }) } catch { return [] }
  const files: string[] = []
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await sourceFiles(path))
    else if (SOURCE.test(entry.name)) files.push(path.split(sep).join('/'))
  }
  return files
}

test('SendEmailCommand lives only in the transport, and Resend only in the K3-a fallback', async () => {
  const files = [...(await Promise.all(SCANNED_DIRECTORIES.map(sourceFiles))).flat(), ...SCANNED_ROOT_FILES]
  const violations: string[] = []
  let scanned = 0
  for (const file of files) {
    if (file === SELF) continue
    let text: string
    try { text = await readFile(join(ROOT, file), 'utf8') } catch { continue }
    scanned++
    for (const rule of RULES) {
      if (rule.pattern.test(text) && !rule.allowed.includes(file)) violations.push(`${relative(ROOT, join(ROOT, file))}: ${rule.name}`)
    }
  }
  assert.ok(scanned > 100, `scanned ${scanned} files; the scan must cover the app`)
  assert.deepEqual(violations, [], 'Every send goes through lib/email/guard.ts → lib/email/ses.ts (docs/email/SES-RULES.md F8)')
})

test('the rules catch every known way around the guard, and pass type-only imports', () => {
  const caught = (source: string) => RULES.filter((rule) => rule.pattern.test(source)).map((rule) => rule.name)
  const violations: Record<string, string> = {
    'SendEmailCommand': "const c = new SendEmailCommand({})",
    'fetch to Resend': "await fetch('https://api.resend.com/emails', {})",
    'Resend SDK': "import { Resend } from 'resend'",
    'Resend namespace': "import * as r from 'resend'",
    'SESv2 client': "import { SESv2 } from '@aws-sdk/client-sesv2'",
    'SendGrid': "import sg from '@sendgrid/mail'",
    'nodemailer': "import nodemailer from 'nodemailer'",
    'dynamic nodemailer': "const m = await import('nodemailer')",
    'required nodemailer': "const m = require('nodemailer')",
    'dynamic SES SDK': "const s = await import('@aws-sdk/client-sesv2')",
    'raw SES endpoint': "await fetch('https://email.us-west-2.amazonaws.com/v2/email/outbound-emails')",
    'raw SES SMTP endpoint': "const host = 'email-smtp.us-west-2.amazonaws.com'",
    'transport import': "import { sendEmail } from '@/lib/email/ses'\nawait sendEmail(message)",
    'transport import, multi-line': "import {\n  sesSendingDisabled,\n  sendEmail,\n} from '@/lib/email/ses'",
    'transport namespace import': "import * as ses from '@/lib/email/ses'",
    'transport re-export': "export { sendEmail as deliver } from '@/lib/email/ses'",
    'transport star re-export': "export * from '../email/ses'",
    'transport dynamic import': "const { sendEmail } = await import('@/lib/email/ses')",
    'transport relative import': "import { sendEmail } from './ses'",
    'transport require': "const { sendEmail } = require('../../lib/email/ses')",
  }
  for (const [label, source] of Object.entries(violations)) assert.ok(caught(source).length > 0, `${label} must be caught`)
  for (const clean of [
    "import type { SesSender } from './ses'",
    "import type { TransportMessage } from '@/lib/email/ses'",
    "export type { SesStream } from '@/lib/email/ses'",
    "import { sendGuardedEmail } from '@/lib/email/guard'",
    "import { sessionCookie } from '@/lib/email/session'",
  ]) assert.deepEqual(caught(clean), [], clean)
})

test('the allowed modules are the ones the rules name', async () => {
  const transport = await readFile(join(ROOT, 'lib/email/ses.ts'), 'utf8')
  assert.match(transport, /\bSendEmailCommand\b/)
  assert.match(transport, /TenantName: SES_TENANT_NAME/)
  const fallback = await readFile(join(ROOT, 'lib/email/staff-fallback.ts'), 'utf8')
  assert.match(fallback, /api\.resend\.com/)
  assert.match(fallback, /isStaffAddress/)
})
