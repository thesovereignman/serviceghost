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
 * - No other email provider SDK may appear at all.
 *
 * It scans every source file of the app, including tests and scripts.
 */

const ROOT = process.cwd()
const SCANNED_DIRECTORIES = ['app', 'lib', 'components', 'db', 'scripts', 'hooks', 'types', 'infrastructure']
const SCANNED_ROOT_FILES = ['proxy.ts', 'next.config.ts', 'drizzle.config.ts', 'instrumentation.ts', 'middleware.ts']
const SOURCE = /\.(?:[cm]?[jt]sx?)$/
const SELF = 'lib/email/source-scan.test.ts'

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

test('the allowed modules are the ones the rules name', async () => {
  const transport = await readFile(join(ROOT, 'lib/email/ses.ts'), 'utf8')
  assert.match(transport, /\bSendEmailCommand\b/)
  assert.match(transport, /TenantName: SES_TENANT_NAME/)
  const fallback = await readFile(join(ROOT, 'lib/email/staff-fallback.ts'), 'utf8')
  assert.match(fallback, /api\.resend\.com/)
  assert.match(fallback, /isStaffAddress/)
})
