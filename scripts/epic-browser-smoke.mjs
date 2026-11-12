// Local-only browser checks. Every form request is intercepted; no lead is sent.
// Start the app with dummy config, then: node scripts/epic-browser-smoke.mjs
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'

const base = process.env.EPIC_LOCAL_URL || 'http://127.0.0.1:3017'
assert(['localhost', '127.0.0.1'].includes(new URL(base).hostname), 'Only a local server is allowed')
const output = process.env.EPIC_QA_OUTPUT || join(tmpdir(), 'epic-qa')
await mkdir(output, { recursive: true })
const browser = await chromium.launch({ headless: true })
const results = []
try {
  for (const [name, width, height] of [['mobile', 390, 844], ['tablet', 768, 1024], ['desktop', 1440, 900]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await context.route('**/*', route => new URL(route.request().url()).origin === base ? route.continue() : route.abort())
    for (const path of ['/epic', '/epic/thanks', '/epic/job-capture-kit']) {
      const response = await page.goto(base + path, { waitUntil: 'networkidle' })
      assert.equal(response.status(), 200, `${name} ${path}`)
      const decline = page.getByRole('button', { name: 'Decline', exact: true })
      if (await decline.count()) await decline.click()
      assert.equal(await page.locator('h1').count(), 1)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'No horizontal overflow')
      assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex, follow/)
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `https://serviceghost.ai${path}`)
      for (const image of await page.locator('main img').all()) {
        await image.scrollIntoViewIfNeeded()
        await image.evaluate(image => image.decode())
      }
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.screenshot({ path: join(output, `${name}-${path.slice(1).replaceAll('/', '-')}.png`), fullPage: true })
      results.push({ viewport: name, path, status: response.status() })
    }
    assert.deepEqual(errors, [], 'No browser runtime errors')
    await context.close()
  }

  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] })
  const page = await context.newPage()
  let requests = 0
  let mode = 'network-error'
  let release
  let pendingResponse
  await context.route('**/*', async route => {
    const request = route.request()
    if (new URL(request.url()).origin !== base) return route.abort()
    if (request.method() !== 'POST') return route.continue()
    assert(request.headers()['next-action'], 'Only a mocked server action may be submitted')
    requests++
    if (mode === 'network-error') return route.abort('failed')
    if (mode === 'server-error') return route.fulfill({ status: 200, contentType: 'text/x-component', body: '0:{"a":"$1","f":"","b":"development"}\n1:{"status":"error","error":"Please try again in a minute."}\n' })
    await pendingResponse
    return route.fulfill({ status: 200, contentType: 'text/x-component', body: '0:{"a":"$1","f":"","b":"development"}\n1:{"status":"success","bookUrl":"/epic/thanks","leadId":"11111111-1111-4111-8111-111111111111"}\n' })
  })
  await page.goto(base + '/epic?utm_source=listener_fixture&utm_medium=podcast&utm_campaign=fixture', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Decline', exact: true }).click()
  const submit = page.getByRole('button', { name: 'Get My Free Scorecard + Bonus Kit', exact: true })
  await submit.click()
  await page.locator('[aria-invalid="true"]').first().waitFor()
  assert.equal(requests, 0, 'Required fields fail before network')
  assert.equal(await page.locator(':focus').getAttribute('name'), 'website')
  await page.locator('[name="website"]').fill('fixture')
  await page.locator('[name="name"]').fill('Test Listener')
  await page.locator('[name="email"]').fill('invalid')
  await page.locator('[name="phone"]').fill('4155550123')
  await page.locator('[name="businessName"]').fill('Fixture Plumbing')
  await page.getByLabel('Trade', { exact: true }).selectOption('Plumbing')
  await submit.click()
  await page.waitForFunction(() => document.querySelector('form')?.getAttribute('aria-busy') === 'false')
  assert.equal(requests, 0, 'Invalid email and domain fail before network')
  assert.equal(await page.getByLabel('Trade', { exact: true }).inputValue(), 'Plumbing', 'Trade survives validation failure')
  await page.locator('[name="website"]').fill('example.com')
  await page.locator('[name="email"]').fill('listener@example.com')
  await submit.click()
  await page.getByRole('alert').filter({ hasText: 'We could not connect' }).waitFor({timeout: 5000}).catch(async error => { console.log({requests, alerts: await page.getByRole('alert').allTextContents(), invalid: await page.locator('[aria-invalid="true"]').evaluateAll(nodes => nodes.map(node => node.name)), busy: await page.locator('form').getAttribute('aria-busy')}); throw error })
  assert.equal(await page.locator('[name="website"]').inputValue(), 'example.com')
  assert.equal(await page.locator('[name="name"]').inputValue(), 'Test Listener')
  mode = 'server-error'
  await submit.click()
  await page.getByRole('alert').filter({ hasText: 'Please try again' }).waitFor()
  assert.equal(await page.locator('[name="email"]').inputValue(), 'listener@example.com')
  mode = 'success'
  pendingResponse = new Promise(resolve => { release = resolve })
  await submit.click()
  await page.waitForFunction(() => document.querySelector('form')?.getAttribute('aria-busy') === 'true')
  assert.equal(await page.locator('button[type="submit"]').isDisabled(), true)
  await page.locator('form').evaluate(form => { form.requestSubmit(); form.requestSubmit() })
  assert.equal(requests, 3, 'Repeated pending submits do not create another request')
  release()
  await page.waitForURL(base + '/epic/thanks')
  assert.equal(new URL(page.url()).search, '')
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(requests, 3, 'Refresh does not resubmit')
  await page.getByRole('link', { name: 'Open My Job Capture Kit' }).click()
  await page.waitForURL(base + '/epic/job-capture-kit')
  const copy = page.getByRole('button', { name: /Copy missed-call/ })
  await copy.click()
  await page.getByRole('status').filter({ hasText: 'Script copied' }).waitFor()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /sorry we missed your call/)
  await page.evaluate(() => { window.__printCalls = 0; window.print = () => { window.__printCalls++ } })
  await page.getByRole('button', { name: 'Print or save as PDF' }).click()
  assert.equal(await page.evaluate(() => window.__printCalls), 1)
  await page.emulateMedia({ media: 'print' })
  await page.pdf({ path: join(output, 'job-capture-kit-print.pdf'), format: 'Letter', printBackground: true })
  await page.emulateMedia({ media: 'screen' })
  await page.goto(base + '/epic/thanks')
  assert.equal(await page.getByRole('link', { name: /Book a call with Jason/ }).getAttribute('href'), '/book')
  for (const path of ['/', '/assessment', '/privacy', '/terms', '/book']) {
    const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' })
    assert.equal(response.status(), 200, `Existing route ${path}`)
  }
  results.push({ flow: 'validation, network and server retry, pending dedupe, clean success, refresh, reward copy, print, optional booking, existing routes', passed: true, mockedActionRequests: requests })
  await context.close()
  await writeFile(join(output, 'results.json'), JSON.stringify(results, null, 2))
  console.log(JSON.stringify({ passed: true, checks: results.length, output }, null, 2))
} finally {
  await browser.close()
}
