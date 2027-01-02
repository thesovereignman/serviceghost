import test from 'node:test';
import assert from 'node:assert/strict';
import {handleReview,reviewAllowed} from '../lib/finix/review.mjs';
import {createPayload,checkoutUrl,reconcile} from '../lib/finix/sandbox.mjs';
const origin='https://preview.example';
const path='/checkout/finix';
const preview={NODE_ENV:'production',VERCEL:'1',VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'codex/finix-checkout-review'};
const cfg={...preview,SG_FINIX_SANDBOX_USERNAME:'test',SG_FINIX_SANDBOX_PASSWORD:'test',SG_FINIX_SANDBOX_MERCHANT:'MUabcdefghijk',SG_FINIX_CHECKOUT_FORM_ID:'checkout_form_abcdefghijk',SG_FINIX_CHECKOUT_URL:'https://link.sandbox-payment-form.com/demo',SG_FINIX_PREVIEW_ORIGIN:origin};
const request=(route='',options)=>new Request(origin+path+route,options);
const attempt={entity_id:cfg.SG_FINIX_CHECKOUT_FORM_ID,entity_type:'CHECKOUT_FORM',merchant_id:cfg.SG_FINIX_SANDBOX_MERCHANT,amount:25000,currency:'USD',state:'SUCCEEDED',is_authorization:false,transfer_id:'TRabcdefghijk'};
const transfer={id:attempt.transfer_id,merchant:attempt.merchant_id,amount:25000,currency:'USD',type:'DEBIT',state:'SUCCEEDED'};
const form={id:attempt.entity_id,merchant_id:attempt.merchant_id,link_url:cfg.SG_FINIX_CHECKOUT_URL,is_multiple_use:false,payment_frequency:'ONE_TIME',amount_details:{amount_type:'FIXED',total_amount:25000,currency:'USD'}};
const fake=(items=[],t=transfer,f=form)=>()=>async p=>p.startsWith('/transfer_attempts?')?{_embedded:{transfer_attempts:items}}:p.startsWith('/transfers/')?t:f;
const post=(value=origin)=>({method:'POST',headers:{Origin:value}});
test('production, other branches, and production-built non-Vercel are locked out',async()=>{
 for(const env of [{...cfg,VERCEL_ENV:'production'}, {...cfg,VERCEL_TARGET_ENV:'production'},{...cfg,VERCEL_GIT_COMMIT_REF:'main'},{NODE_ENV:'production',SG_FINIX_LOCAL_REVIEW:'1'},{}]){
  assert.equal(reviewAllowed(env),false);
  for(const p of ['', '/style.css','/start','/return','/demo/confirmation'])assert.equal((await handleReview(request(p,p==='/start'?post():undefined),env,()=>{assert.fail('provider accessed')})).status,404);
 }
});
test('local preview explicitly enabled; review branch works with no sandbox credentials',async()=>{
 assert.equal(reviewAllowed({NODE_ENV:'development',SG_FINIX_LOCAL_REVIEW:'1'}),true);
 for(const [p,copy] of [['','Review your'],['/terms','Example policy'],['/merchant','SYNTHETIC DATA'],['/demo/payment','NOT THE FINIX HOSTED PAGE'],['/demo/confirmation','No request was sent to Finix']]){
  const r=await handleReview(request(p),preview,()=>{assert.fail('provider accessed')});
  assert.equal(r.status,200);assert.match(await r.text(),new RegExp(copy));assert.equal(r.headers.get('X-Robots-Tag'),'noindex, nofollow');assert.equal(r.headers.get('Cache-Control'),'private, no-store');
 }
 const review=await(await handleReview(request(),preview)).text();
 for(const link of ['/brand/favicon.svg','/checkout/finix/style.css','/checkout/finix/merchant','/checkout/finix/demo/payment'])assert.ok(review.includes(link));
 assert.equal((await handleReview(request('/style.css'),preview)).headers.get('Content-Type'),'text/css; charset=utf-8');
});
test('sandbox creation uses fixed, one-time merchant-bound checkout and same-app return links',()=>{
 const x=createPayload(attempt.merchant_id,origin);
 assert.equal(x.amount_details.total_amount,25000);assert.equal(x.is_multiple_use,false);assert.equal(x.payment_frequency,'ONE_TIME');
 assert.equal(x.additional_details.success_return_url,origin+path+'/return');assert.equal(x.additional_details.terms_of_service_url,origin+path+'/terms');
 assert.throws(()=>checkoutUrl('https://link.sandbox-payment-form.com.evil.example/checkout'));
});
test('sandbox handoff permits only its configured origin and verified single-use hosted form',async()=>{
 for(const req of [request('/start',post('https://other.example')),new Request('https://other.example'+path+'/start',post())])assert.equal((await handleReview(req,cfg,fake())).status,403);
 const r=await handleReview(request('/start?redirect=https://other.example',post()),cfg,fake()); assert.equal(r.status,303);assert.equal(r.headers.get('Location'),cfg.SG_FINIX_CHECKOUT_URL);
 const bad=await handleReview(request('/start',post()),cfg,fake([],transfer,{...form,is_multiple_use:true}));assert.equal(bad.status,503);
});
test('only server-matched successful debit shows confirmed; forged query and wrong merchant do not',async()=>{
 const req=request('/return?paid=true&amount=1&transferId=ignored');
 for(const provider of [fake(),fake([attempt],{...transfer,merchant:'another'}),fake([{...attempt,amount:1}]),fake([{...attempt,is_authorization:true}])])assert.match(await(await handleReview(req,cfg,provider)).text(),/Payment not confirmed/);
 const html=await(await handleReview(req,cfg,fake([attempt]))).text();
 assert.match(html,/Test payment confirmed/);assert.doesNotMatch(html,/ignored|TRabcdefghijk/);
 assert.equal((await handleReview(request('/demo/confirmation'),cfg,fake())).status,404);
});
test('pending and already successful orders do not redirect to pay again',async()=>{
 for(const rows of [[attempt],[{...attempt,state:'PENDING'}]]){
  const r=await handleReview(request('/start',post()),cfg,fake(rows));assert.equal(r.status,200);assert.equal(r.headers.get('location'),null);
 }
});
test('provider errors, partial configuration and incomplete result sets fail closed',async()=>{
 assert.equal((await handleReview(request('/return'),{...cfg,SG_FINIX_SANDBOX_PASSWORD:''})).status,503);
 assert.equal((await handleReview(request('/return'),cfg,()=>async()=>{throw Error('private')})).status,503);
 await assert.rejects(reconcile(async()=>({_embedded:{transfer_attempts:[]},_links:{next:{href:'next'}}}),{id:attempt.entity_id}));
});
