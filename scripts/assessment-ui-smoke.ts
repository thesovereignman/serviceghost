/** Local, disposable browser verification. No customer database or provider credentials. */
import assert from 'node:assert/strict'
import { createHash, createHmac, randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { chromium, expect } from '@playwright/test'
import { scoreAssessment } from '../lib/assessment/rubric'
import { WEBSITE_CHECK_IDS, type AssessmentEvidence, type CheckObservation } from '../lib/assessment/types'

function testTotp(secret: string) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let bits = ''
  for (const character of secret.toUpperCase().replace(/=+$/, '')) bits += alphabet.indexOf(character).toString(2).padStart(5, '0')
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((value) => parseInt(value, 2)))
  const counter = Buffer.alloc(8)
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)))
  const digest = createHmac('sha1', bytes).update(counter).digest()
  const offset = digest[digest.length - 1] & 15
  return String((digest.readUInt32BE(offset) & 0x7fffffff) % 1000000).padStart(6, '0')
}

function fixture(): AssessmentEvidence {
  const text = 'Synthetic Service. Serving Example City. Contact us. Jane Customer recommends the work.'
  const now = new Date().toISOString()
  const observations: CheckObservation[] = WEBSITE_CHECK_IDS.map((checkId) => ({ id: `fixture-${checkId}`, checkId, result: 'pass', sourceUrl: 'https://example.com/', snippet: text, limitations: [], basis: checkId === 'mobile_performance' ? 'pagespeed' : ['mobile_layout', 'first_screen_action'].includes(checkId) ? 'rendered' : ['https', 'contact_destination'].includes(checkId) ? 'http' : 'html', ...(checkId === 'mobile_performance' ? { value: 100 } : {}) }))
  const identity = observations.find((item) => item.checkId === 'identity')!
  identity.snippet = 'Synthetic Service'; identity.relatedSourceUrls = ['https://example.com/', 'https://example.com/contact']
  return { version: '1', websiteUrl: 'https://example.com/', collectedAt: now, eligibility: 'eligible', limitations: [], observations, pages: [
    { url: 'https://example.com/', requestedUrl: 'https://example.com/', status: 200, collectedAt: now, text, title: 'Synthetic fixture', links: [], truncated: false, declaredBusinessNames: ['Synthetic Service'], rendered: { viewportWidth: 390, viewportHeight: 844, scrollWidth: 390, bodyFontSize: 16, visibleTextLength: text.length, firstScreenAction: 'Contact us', completedAt: now } },
    { url: 'https://example.com/contact', requestedUrl: 'https://example.com/contact', status: 200, collectedAt: now, text, title: 'Contact', links: [], truncated: false, declaredBusinessNames: ['Synthetic Service'] },
  ] }
}

async function main() {
  const socket = process.env.SG_TEST_PG_SOCKET
  if (!socket || !/^\/private\/tmp\/sg-platform-pg\.[A-Za-z0-9]+$/.test(socket)) throw new Error('Use a disposable sg-platform-pg Unix socket')
  const database = `sg_assessment_ui_${randomUUID().replaceAll('-', '')}`
  const origin = 'http://localhost:3107'
  try { await fetch(origin, { signal: AbortSignal.timeout(800) }); throw new Error('Port 3107 is occupied; stop the other preview first') } catch (error) { if (error instanceof Error && error.message.startsWith('Port')) throw error }
  const admin = postgres({ host: socket, port: 55439, database: 'postgres', max: 1 })
  await admin`create database ${admin(database)}`
  const sql = postgres({ host: socket, port: 55439, database, max: 2 })
  const tenantId = randomUUID(), caseId = randomUUID(), leadId = randomUUID()
  const tokenSecret = randomUUID() + randomUUID()
  const token = (purpose: string) => createHmac('sha256', tokenSecret).update(`assessment-v1:${purpose}:${caseId}`).digest('base64url')
  const hash = (value: string) => createHash('sha256').update(value).digest('hex')
  const evidence = fixture(), result = scoreAssessment(evidence)
  assert.equal(result.score, 100)
  let fixtureSaved = false
  let child: ReturnType<typeof spawn> | undefined
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await migrate(drizzle(sql), { migrationsFolder: './db/migrations' })
    await sql`insert into tenants (id, name, slug, status, report_visibility) values (${tenantId}, 'Synthetic assessment operator workspace', 'synthetic-assessment-ui', 'active', 'hidden')`
    await sql`insert into platform_users (id,name,email,email_verified) values ('ui-operator','Synthetic operator','operator@example.test',true)`
    await sql`insert into tenant_memberships (tenant_id,user_id,role) values (${tenantId},'ui-operator','sg_operator')`
    await sql`insert into leads (id,name,email,website_url,source) values (${leadId},'Synthetic owner','owner@example.test','https://example.com/','synthetic-ui-test')`
    await sql`insert into assessment_cases (id,request_key,lead_id,name,email,business_name,website_url,preview_token_hash,result_token_hash,consent_token_hash,unsubscribe_token_hash,token_expires_at,status,stage,public_result,evidence,questionnaire,booked_at) values (${caseId},${randomUUID()},${leadId},'Synthetic owner','owner@example.test','Synthetic Service — test fixture','https://example.com/',${hash(token('preview'))},${hash(token('result'))},${hash(token('consent'))},${hash(token('unsubscribe'))},now()+interval '1 day','ready','booked',${JSON.stringify(result)},${JSON.stringify(evidence)},${JSON.stringify({ priority: 'Improve enquiry response', inquirySource: 'Owner says referrals', inquiryVolume: 'Unknown', responseProcess: 'Owner answers enquiries', constraint: 'Limited time', decisionMaker: 'Owner' })},now())`
    const env: NodeJS.ProcessEnv = { PATH: process.env.PATH, HOME: process.env.HOME, TMPDIR: process.env.TMPDIR, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1', PGHOST: socket, PGPORT: '55439', DATABASE_URL: `postgres:///${database}`, DATABASE_URL_POOLED: '', NEXT_PUBLIC_APP_URL: origin, SG_PLATFORM_ENABLED: 'true', SG_PLATFORM_URL: origin, SG_AUTH_SECRET: randomUUID()+randomUUID(), SG_OPERATOR_TENANT_ID: tenantId, SG_ASSESSMENT_TOKEN_SECRET: tokenSecret, SG_ASSESSMENT_INTAKE_ENABLED: 'false', SG_ASSESSMENT_EMAIL_ENABLED: 'false', SG_ASSESSMENT_REMINDERS_ENABLED: 'false', ASSESSMENT_CALENDAR_VERIFIED: 'false', ASSESSMENT_CALENDAR_URL: '', NEXT_PUBLIC_POSTHOG_KEY: '', RESEND_API_KEY: '', ANTHROPIC_API_KEY: '', APIFY_TOKEN: '', GHL_PIT_TOKEN: '', GHL_LOCATION_ID: '', DATAFORSEO_LOGIN: '', DATAFORSEO_PASSWORD: '', AWS_PROFILE: 'synthetic-ui-no-provider', AWS_EC2_METADATA_DISABLED: 'true' }
    if (process.env.SG_UI_SEED_ONLY === 'true') {
      const fixturePath = `/private/tmp/${database}.json`
      await writeFile(fixturePath, JSON.stringify({ database, socket, env, previewPath: `/assessment/result/${token('preview')}`, ownerPath: `/assessment/result/${token('result')}`, caseId }, null, 2), { mode: 0o600, flag: 'wx' })
      fixtureSaved = true
      console.log(`Synthetic fixture saved: ${fixturePath}`)
      return
    }
    await rm('.next/dev', { recursive: true, force: true }) // clean dev cache: NEXT_PUBLIC_* from another run must not leak in
    child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', 'localhost', '--port', '3107'], { env, stdio: ['ignore', 'pipe', 'pipe'] })
    let serverLog = ''
    child.stdout?.on('data', (data) => { serverLog = (serverLog + String(data)).slice(-5000) })
    child.stderr?.on('data', (data) => { serverLog = (serverLog + String(data)).slice(-5000) })
    let started = false
    for (let i=0; i<90; i++) { if (child.exitCode !== null) throw new Error(`Preview failed: ${serverLog}`); try { const response = await fetch(`${origin}/portal/sign-in`, { signal: AbortSignal.timeout(1000) }); if(response.ok) { started=true; break } } catch {} await new Promise(resolve=>setTimeout(resolve,1000)) }
    if (!started) throw new Error(`Preview did not start: ${serverLog}`)
    browser = await chromium.launch({ headless: true })
    const context = await browser.newContext({ baseURL: origin, viewport: { width: 1440, height: 1000 } })
    const page = await context.newPage()
    const errors: string[] = []; page.on('pageerror', error=>errors.push(error.message))
    const dir = 'test-results/assessment-ui'; await mkdir(dir,{recursive:true}) // gitignored: captures are never committed
    const resultPath = `/assessment/result/${token('result')}`
    const previewPath = `/assessment/result/${token('preview')}`
    await page.goto(previewPath)
    await expect(page.getByRole('heading',{name:'Check your email for owner access.'})).toBeVisible()
    await expect(page.getByRole('heading',{name:'Tell us what the website cannot.'})).toHaveCount(0)
    await expect(page.getByText('Owner says referrals',{exact:false})).toHaveCount(0)
    const response = await page.goto(resultPath)
    assert.equal(response?.status(),200)
    const privateCache = response!.headers()['cache-control']
    assert.match(privateCache, /no-cache/) // Next dev overrides production's private/no-store header.
    assert.equal(response!.headers()['referrer-policy'], 'no-referrer')
    assert.match(response!.headers()['x-robots-tag'], /noindex/)
    await expect(page.getByText('100/100', { exact: true })).toBeVisible()
    await expect(page.getByText('No supported problem was identified', { exact: false })).toBeVisible()
    await expect(page.getByRole('heading',{name:'Tell us what the website cannot.'})).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path:`${dir}/healthy-result-desktop.png`,fullPage:true})
    await page.getByRole('textbox',{name:'What would you most like to improve in the next 30 days? (required)'}).fill('Synthetic owner confirms response is the priority')
    await page.getByRole('button',{name:'Save my answers'}).click()
    await expect(page.getByText('Your answers are saved.',{exact:false})).toBeVisible()
    const partialEvidence = fixture(); partialEvidence.observations=partialEvidence.observations.filter(item=>item.checkId!=='mobile_layout')
    const partial = scoreAssessment(partialEvidence)
    await sql`update assessment_cases set public_result=${JSON.stringify(partial)} where id=${caseId}`
    // D6: a partial result is scored over the assessed checks, never shown as /100.
    await page.reload(); await expect(page.getByText('90 of 90 points',{exact:true})).toBeVisible(); await expect(page.getByText('100/100',{exact:true})).toHaveCount(0)
    await page.setViewportSize({width:390,height:844}); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path:`${dir}/partial-result-mobile.png`,fullPage:true})
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth),false)
    await sql`update assessment_cases set public_result=${JSON.stringify(result)} where id=${caseId}`
    await page.setViewportSize({width:1440,height:1000})
    const signInToken=randomUUID()+randomUUID()
    await sql`insert into platform_verifications (id,identifier,value,expires_at) values (${randomUUID()},${createHash('sha256').update(signInToken).digest('base64url')},${JSON.stringify({email:'operator@example.test'})},now()+interval '5 minutes')`
    const signIn=await context.request.get(`/api/platform-auth/magic-link/verify?token=${encodeURIComponent(signInToken)}&callbackURL=%2Fportal`,{maxRedirects:0}); assert.equal(signIn.status(),302)
    await page.goto('/portal/assessments'); await expect(page.getByRole('heading',{name:'Assessment workspace unavailable.'})).toBeVisible()
    await page.goto('/portal/security'); await page.getByRole('button',{name:'Set up authenticator'}).click()
    const secret=await page.getByLabel('Manual setup secret').inputValue()
    await page.getByLabel('Six-digit authenticator code').fill(testTotp(secret)); await page.getByRole('checkbox').check(); await page.getByRole('button',{name:'Verify this session'}).click(); await expect(page.getByText('This session has verified MFA.')).toBeVisible()
    await page.goto('/portal/assessments'); await expect(page.getByRole('heading',{name:'From first look to useful work.'})).toBeVisible(); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path:`${dir}/operator-queue-desktop.png`,fullPage:true})
    await page.goto(`/portal/assessments/${caseId}`)
    await page.getByText('Record cash and costs',{exact:true}).click()
    await page.getByRole('spinbutton',{name:'Cash received (USD)'}).fill('4997'); await page.getByRole('textbox',{name:'Source and reason for this update'}).fill('Synthetic test payment; no real funds.'); await page.getByRole('button',{name:'Save cumulative totals'}).click(); await expect(page.getByText('Cumulative economics saved.',{exact:true})).toBeVisible()
    const planForm=page.locator('form').filter({has:page.getByRole('button',{name:'Save new draft version'})})
    for (const [field,value] of Object.entries({summary:'Synthetic reviewed plan: improve owner response.',title_0:'Assign and test one enquiry response owner',owner_0:'Business owner',successMeasure_0:'Five controlled enquiries each receive one recorded response',evidence_0:'Owner confirmed the response process during the test assessment',tradeoff_0:'Use current team time before adding a new channel',effortEstimate_0:'Owner: two hours. Estimate only.'})) await planForm.locator(`[name="${field}"]`).fill(value)
    await planForm.getByRole('button',{name:'Save new draft version'}).click(); await expect(page.getByRole('heading',{name:'Release saved version 1'})).toBeVisible()
    await page.getByRole('textbox',{name:'Review note',exact:true}).fill('Synthetic review: owner answers checked; no guaranteed financial claims.')
    await page.getByRole('checkbox',{name:'I reviewed the saved version',exact:false}).check(); await page.getByRole('button',{name:'Release saved version 1',exact:true}).click(); await expect(page.getByText('This version has already been released to the owner.')).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path:`${dir}/operator-case-desktop.png`,fullPage:true})
    await page.goto(resultPath); await expect(page.getByRole('heading',{name:'Your 30-day action plan'})).toBeVisible(); await expect(page.getByText('Estimated effort:',{exact:false})).toBeVisible(); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path:`${dir}/released-plan-desktop.png`,fullPage:true})
    await page.goto(previewPath); await expect(page.getByRole('heading',{name:'Your 30-day action plan'})).toHaveCount(0); await expect(page.getByText('Synthetic reviewed plan:',{exact:false})).toHaveCount(0)
    const outbox=await sql`select kind,state from assessment_outbox where case_id=${caseId}`; assert.deepEqual(outbox.map(row=>({kind:row.kind,state:row.state})),[{kind:'plan',state:'queued'}])
    assert.deepEqual(errors,[])
    const checks={previewHidesOwnerData:true,healthyScore:100,healthyFindings:0,partialScore:null,questionnaireSaved:true,operatorMfaRequired:true,realMfaEnrollment:true,cashRecorded:4997,reviewedPlanReleased:true,emailQueuedOnly:true,browserErrors:errors,privateCache}
    await writeFile(`${dir}/integrated-checks.json`,JSON.stringify(checks,null,2)+'\n'); console.log(JSON.stringify(checks,null,2))
  } finally {
    await browser?.close()
    if(child && child.exitCode===null) { child.kill('SIGTERM'); await Promise.race([new Promise(resolve=>child!.once('exit',resolve)),new Promise(resolve=>setTimeout(resolve,5000))]); if(child.exitCode===null) child.kill('SIGKILL') }
    await sql.end(); if (!fixtureSaved) await admin`drop database ${admin(database)} with (force)`; await admin.end()
  }
}
main().catch(error=>{console.error(error instanceof Error?error.stack:'Assessment UI verification failed');process.exitCode=1})
