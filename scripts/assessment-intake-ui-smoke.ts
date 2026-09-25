/**
 * Local browser check of the durable intake forms with the intake switched on.
 *
 * Uses Cloudflare's documented Turnstile TEST keys (always pass, no account):
 * https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 * No database, provider credential or real form submission is involved: it
 * renders `/` and `/assessment` and asserts that every durable form gets a
 * Turnstile token and that no page error fires (the root error page replaced
 * both pages when the widget called turnstile.ready() on the async script).
 * It also checks that /book loads the Launch Call widget once, with UTMs and
 * without a visitor id. Needs network access to challenges.cloudflare.com.
 */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { rm } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const PORT = 3108
const ORIGIN = `http://localhost:${PORT}`
const TEST_SITE_KEY = '1x00000000000000000000AA'
const TEST_SECRET_KEY = '1x0000000000000000000000000000000AA'

async function main() {
  try { await fetch(ORIGIN, { signal: AbortSignal.timeout(800) }); throw new Error(`Port ${PORT} is occupied; stop the other preview first`) } catch (error) { if (error instanceof Error && error.message.startsWith('Port')) throw error }
  const env: NodeJS.ProcessEnv = {
    PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR,
    NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1', SKIP_ENV_VALIDATION: '1',
    // Never connected to: rendering these pages does not query the database.
    DATABASE_URL: 'postgres://synthetic@127.0.0.1:1/none', DATABASE_URL_POOLED: '',
    NEXT_PUBLIC_APP_URL: ORIGIN, NEXT_PUBLIC_POSTHOG_KEY: '',
    SG_ASSESSMENT_INTAKE_ENABLED: 'true', SG_ASSESSMENT_EMAIL_ENABLED: 'false', SG_ASSESSMENT_REMINDERS_ENABLED: 'false',
    SG_ASSESSMENT_PUBLIC_ORIGIN: ORIGIN,
    NEXT_PUBLIC_ASSESSMENT_TURNSTILE_SITE_KEY: TEST_SITE_KEY, SG_ASSESSMENT_TURNSTILE_SECRET_KEY: TEST_SECRET_KEY,
    AWS_PROFILE: 'synthetic-ui-no-provider', AWS_EC2_METADATA_DISABLED: 'true',
  }
  // Start from a clean dev cache: NEXT_PUBLIC_* values (the Turnstile site key)
  // are inlined at compile time, and a cache left by a run with other values
  // leaks into the next dev session (it broke test:assessment:ui's locators).
  await rm('.next/dev', { recursive: true, force: true })
  const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', 'localhost', '--port', String(PORT)], { env, stdio: ['ignore', 'pipe', 'pipe'] })
  let serverLog = ''
  child.stdout?.on('data', (data) => { serverLog = (serverLog + String(data)).slice(-5000) })
  child.stderr?.on('data', (data) => { serverLog = (serverLog + String(data)).slice(-5000) })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    let started = false
    for (let i = 0; i < 120; i++) {
      if (child.exitCode !== null) throw new Error(`Preview failed: ${serverLog}`)
      try { if ((await fetch(`${ORIGIN}/assessment`, { signal: AbortSignal.timeout(60_000) })).ok) { started = true; break } } catch {}
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
    if (!started) throw new Error(`Preview did not start: ${serverLog}`)
    browser = await chromium.launch({ headless: true })
    const page = await (await browser.newContext({ baseURL: ORIGIN, viewport: { width: 1280, height: 900 } })).newPage()
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const results: Record<string, { forms: number; tokens: number }> = {}
    for (const [path, expected] of [['/', 2], ['/assessment', 1]] as const) {
      await page.goto(path, { waitUntil: 'load', timeout: 120_000 })
      // The hero form loads after first paint; scroll so lazy parts mount.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      const durable = page.locator('form:has(input[name="cf-turnstile-response"])')
      await page.waitForFunction((count) => {
        const fields = [...document.querySelectorAll<HTMLInputElement>('form input[name="cf-turnstile-response"]')]
        return fields.length === count && fields.every((field) => field.value.length > 0)
      }, expected, { timeout: 60_000 }).catch(() => {})
      const tokens = await page.locator('form input[name="cf-turnstile-response"]').evaluateAll((fields) => fields.filter((field) => (field as HTMLInputElement).value.length > 0).length)
      results[path] = { forms: await durable.count(), tokens }
      assert.equal(await page.getByText('Something went very wrong', { exact: false }).count(), 0, `${path} rendered the root error page`)
      assert.equal(results[path].forms, expected, `${path}: durable intake forms`)
      assert.equal(results[path].tokens, expected, `${path}: forms holding a Turnstile token`)
    }
    // /book is the Launch Call whatever the switches say (D3). Its GHL widget
    // must load exactly once, carry UTMs when present, and never a visitor id.
    const bookings: Record<string, string[]> = {}
    for (const path of ['/book', '/book?intent=job-capture&utm_source=smoke&utm_campaign=intake-ui']) {
      const requests: string[] = []
      const listener = (request: { url(): string }) => { if (request.url().includes('/widget/booking/')) requests.push(request.url()) }
      page.on('request', listener)
      await page.goto(path, { waitUntil: 'load', timeout: 120_000 })
      await page.locator('iframe[title="Launch Call calendar"]').scrollIntoViewIfNeeded()
      await page.waitForTimeout(3000)
      page.off('request', listener)
      bookings[path] = requests
      assert.equal(requests.length, 1, `${path}: Launch Call widget requests ${JSON.stringify(requests)}`)
      assert.match(requests[0], /\/widget\/booking\/eoNaOAb4piFQtpRhoXsi\?embed=true/)
      assert.doesNotMatch(requests[0], /client_reference_id/)
      if (path.includes('utm_source')) assert.match(requests[0], /utm_source=smoke/)
    }
    assert.deepEqual(errors, [])
    console.log(JSON.stringify({ intakeEnabled: true, results, bookings, browserErrors: errors }, null, 2))
  } finally {
    await browser?.close()
    if (child.exitCode === null) {
      child.kill('SIGTERM')
      await Promise.race([new Promise((resolve) => child.once('exit', resolve)), new Promise((resolve) => setTimeout(resolve, 5000))])
      if (child.exitCode === null) child.kill('SIGKILL')
    }
    // Do not leave the intake-on, test-key compile behind for the next dev session.
    await rm('.next/dev', { recursive: true, force: true })
  }
}

main().catch((error) => { console.error(error instanceof Error ? error.stack : 'Intake UI verification failed'); process.exitCode = 1 })
