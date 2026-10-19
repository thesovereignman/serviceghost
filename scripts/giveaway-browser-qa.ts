import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import postgres from 'postgres'
import { chromium } from 'playwright'
import { launchDraft } from '../lib/giveaway/launch-draft'

async function main() {
  const url = new URL(process.env.GIVEAWAY_TEST_DATABASE_URL ?? '')
  if (url.hostname !== '127.0.0.1' || url.port !== '55441' || url.pathname !== '/sg_giveaway_test_oct18_browserqa' || url.search) throw new Error('Disposable browserqa database required.')
  const db = postgres(url.href,{max:1})
  const browser = await chromium.launch({headless:true,channel:'chrome'})
  try {
    await db.unsafe(await readFile('db/migrations/manual_giveaway.sql','utf8'))
    const now = Date.now()
    const config = {...launchDraft,startsAt:new Date(now-60000).toISOString(),endsAt:new Date(now+600000).toISOString(),drawAt:new Date(now+1200000).toISOString(),rulesText:'TEST ONLY. This is a local browser QA fixture, with no real prize, entry or external notification. '.repeat(4),messagingTested:true}
    await db`update giveaway_campaigns set config=${db.json(config)},phase='open' where id='golden-ticket-v1'`
    const context = await browser.newContext({viewport:{width:1440,height:1000}})
    const page = await context.newPage()
    const errors:string[]=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('http://127.0.0.1:8878/giveaway?utm_source=browserqa&utm_campaign=golden-ticket',{waitUntil:'networkidle'})
    assert.equal(await page.locator('h1').textContent(),'Win a $4,997Business Upgrade.')
    assert.equal(await page.locator('script[src*="elu.dev"]').count(),0)
    assert.equal(await page.locator('input[name="adminSmsConsent"]').count(),0)
    assert.equal(await page.locator('input[name="utm_source"]').inputValue(),'browserqa')
    await mkdir('/private/tmp/sg-giveaway-launch.Y7SPFW/qa',{recursive:true})
    await page.screenshot({path:'/private/tmp/sg-giveaway-launch.Y7SPFW/qa/desktop.png',fullPage:true})
    for (const width of [390,320]) {
      await page.setViewportSize({width,height:844})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`No overflow at ${width}px`)
      await page.screenshot({path:`/private/tmp/sg-giveaway-launch.Y7SPFW/qa/mobile-${width}.png`,fullPage:true})
    }
    await page.getByRole('link',{name:/Enter to win/}).click()
    assert.ok(await page.locator('#entry-form').isVisible())
    await page.locator('[name="name"]').fill('Browser QA Test')
    await page.locator('[name="email"]').fill(`browser-${now}@example.test`)
    await page.locator('[name="business"]').fill(`QA Test Business ${now}`)
    await page.locator('[name="businessType"]').selectOption('field_service')
    await page.locator('[name="trade"]').fill('Cleaning')
    await page.locator('[name="state"]').fill('FL')
    await page.locator('[name="track"]').selectOption('jobs')
    await page.locator('[name="inquiryMethod"]').selectOption('phone')
    await page.locator('[name="challenge"]').fill('Local synthetic browser test of missed inquiry capture.')
    await page.locator('[name="eligible"]').check()
    await page.locator('[name="rulesAccepted"]').check()
    await page.getByRole('button',{name:'Enter to Win',exact:true}).click()
    await page.waitForURL('**/giveaway/entered',{timeout:30000})
    const [entry] = await db`select * from giveaway_entries where email=${`browser-${now}@example.test`}`
    assert.ok(entry)
    assert.equal(entry.email_consent,false)
    assert.equal(entry.admin_sms_consent,false)
    assert.equal(entry.attribution.utm_source,'browserqa')
    const receipt = page.locator('a[href^="/giveaway/status/"]')
    assert.equal(await receipt.count(),1)
    await receipt.click()
    await page.waitForURL('**/giveaway/status/**')
    assert.ok((await page.textContent('body'))?.includes(entry.id.slice(0,8).toUpperCase()))
    assert.equal(errors.length,0,errors.join('\n'))
    await page.screenshot({path:'/private/tmp/sg-giveaway-launch.Y7SPFW/qa/receipt.png',fullPage:true})
    await page.goto('http://127.0.0.1:8878/giveaway')
    const og = await page.locator('meta[property="og:image"]').getAttribute('content')
    assert.equal(og,'https://serviceghost.ai/giveaway/share')
    console.log(JSON.stringify({passed:true,entryPersisted:true,receiptRendered:true,consentOff:true,utmPersisted:true,mobileOverflow:false,ogImage:og,browserErrors:errors},null,2))
  } finally { await browser.close(); await db.end() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
