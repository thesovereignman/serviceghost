import {config,client,reconcile,verifyHostedForm,order,money} from './sandbox.mjs';
const css=":root{color-scheme:light;--bg:#f5f0e3;--paper:#fffdf8;--ink:#1a162e;--muted:#555a53;--border:#d9d9cd;--accent:#a8381e}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,sans-serif}header,footer{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:22px max(24px,calc((100vw - 1120px)/2));border-bottom:1px solid var(--border)}footer{border-top:1px solid var(--border);border-bottom:0;color:var(--muted);font-size:.86rem}nav{display:flex;gap:18px;flex-wrap:wrap}.brand{display:flex;align-items:center;gap:4px;font-weight:900;letter-spacing:-.05em;text-decoration:none;color:var(--ink)}.brand img{margin-right:4px;border-radius:8px}.brand span{font-weight:650}.stage,.eyebrow,.steps,small{font:700 .72rem/1.4 ui-monospace,monospace;letter-spacing:.12em}.stage{border:1px solid var(--border);padding:7px 10px;color:#6c3326}.stage i{display:inline-block;background:var(--accent);height:5px;width:5px;border-radius:50%;vertical-align:middle;margin:0 3px}main{max-width:1120px;margin:auto;min-height:75vh;padding:40px 24px 64px}.steps{display:flex;gap:22px;color:var(--muted);border-bottom:1px solid var(--border);padding-bottom:16px;margin-bottom:45px;flex-wrap:wrap}.steps b,.eyebrow{color:var(--accent)}.grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(290px,.92fr);gap:56px;align-items:start}h1{font-size:clamp(2.6rem,7vw,5.25rem);line-height:.98;letter-spacing:-.075em;margin:14px 0 23px;max-width:950px}h2{line-height:1.18;letter-spacing:-.03em}.intro{font-size:1.17rem;max-width:450px;color:var(--muted);margin:0 0 28px}.seller{display:flex;gap:14px;align-items:center;margin:30px 0 18px}.seller strong{display:block}.seller p,.line p{margin:0;color:var(--muted);font-size:.85rem}.monogram{display:grid;place-items:center;width:53px;height:53px;background:#ecd9cb;color:#662616;font-weight:900;border-radius:10px}aside,.status{background:var(--paper);border:1px solid var(--border);border-radius:18px;padding:30px;box-shadow:0 11px 30px #2521110c}.status{max-width:690px;margin:auto}.status h1{font-size:clamp(2.3rem,6vw,4.2rem)}.line,.total{display:flex;align-items:start;justify-content:space-between;gap:14px;padding:16px 0;border-bottom:1px solid var(--border)}.total{border:0;font-weight:800;align-items:center}.total small{display:block;color:var(--muted);margin-top:3px}.total b{font-size:2.05rem;letter-spacing:-.07em}button,.primary{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;padding:13px 16px;background:var(--accent);border:0;border-radius:9px;color:white;font:700 1rem/1.35 system-ui,sans-serif;text-decoration:none;cursor:pointer;text-align:left;margin-top:12px}button:hover,.primary:hover{background:#842c16}a{color:#8c2b16}a:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid #126b83;outline-offset:4px}.security,.notice,details{font-size:.88rem;color:var(--muted)}.security{margin-bottom:0}.notice{background:#f9e8d7;padding:7px 10px;border-radius:4px}details{border-top:1px solid var(--border);padding-top:12px}summary{cursor:pointer;font-weight:700}@media(max-width:720px){header,footer{padding:16px}main{padding:24px 16px 42px}.grid{grid-template-columns:1fr;gap:23px}.steps{gap:12px;margin-bottom:28px}.stage{font-size:.56rem;letter-spacing:.06em}aside,.status{padding:20px}footer{align-items:flex-start;flex-direction:column}}\n";
const svg='<img width="34" height="34" src="/brand/favicon.svg" alt="">';
const h=(s)=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const displayAmount=money(order.amount);
function shell(title,content,active='checkout'){
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+h(title)+' | Service Ghost</title><link rel="stylesheet" href="/checkout/finix/style.css"><body><header><a href="/checkout/finix" class="brand">'+svg+'SERVICE<span>GHOST</span></a><span class="stage">UNDERWRITING PREVIEW <i></i> TEST ONLY</span></header><main>'+content+'</main><footer><span>Service Ghost · Merchant Payments</span><nav aria-label="Preview pages"><a href="/checkout/finix" '+(active==='checkout'?'aria-current="page"':'')+'>Checkout</a><a href="/checkout/finix/merchant" '+(active==='merchant'?'aria-current="page"':'')+'>Merchant view</a><a href="/checkout/finix/terms">Sample terms</a></nav></footer></body></html>';
}
const overview=(mode,msg='')=>shell('Review your deposit','<div class="steps"><b>01 Review</b><span>02 Secure payment</span><span>03 Confirmation</span></div><div class="grid"><section><div class="eyebrow">PAYMENT REQUEST / '+order.number+'</div><h1>Review your<br>deposit.</h1><p class="intro">A one-time project deposit for your water heater installation. It’s credited toward the final invoice.</p><div class="seller"><div class="monogram">N</div><div><small>MERCHANT OF RECORD · SAMPLE</small><strong>'+order.merchant+'</strong><p>Residential plumbing · Austin, TX</p></div></div><details><summary>Deposit, cancellation and support</summary><p>Demo terms only. No work is booked and no funds move. Example policy and support are shown on the <a href="/checkout/finix/terms">sample terms page</a>.</p></details></section><aside><div class="eyebrow">ORDER SUMMARY</div><div class="line"><div><strong>Installation deposit</strong><p>Quote '+order.quote+'</p></div><b>'+displayAmount+'</b></div><div class="line"><span>Fees and tax on this deposit</span><b>$0.00</b></div><div class="total"><span>Due today <small>USD · ONE TIME</small></span><b>'+displayAmount+'</b></div>'+(msg?'<p class="notice" role="status">'+h(msg)+'</p>':'')+(mode?'<form action="/checkout/finix/start" method="post"><button>Continue to Finix sandbox <span>↗</span></button></form>':'<a class="primary" href="/checkout/finix/demo/payment">Preview checkout <span>→</span></a>')+'<p class="security"><b>🔒</b> '+(mode?'Card entry takes place on Finix. Use test details only.':'Local walkthrough. No card fields and no money moves.')+'</p></aside></div>');
const merchant=()=>shell('Merchant view','<div class="eyebrow">PLATFORM VIEW / SYNTHETIC DATA</div><h1>Merchant payments.</h1><p class="intro">A sample view of what Northline sees. It does not indicate merchant approval or account capabilities.</p><div class="grid"><aside><div class="eyebrow">MERCHANT</div><h2>'+order.merchant+'</h2><p>Fictional underwriting example. No live processing or payouts.</p><a class="primary" href="/checkout/finix">View buyer payment request <span>→</span></a></aside><aside><div class="eyebrow">PAYMENT REQUEST</div><div class="line"><span>'+order.number+' · '+order.item+'</span><b>'+displayAmount+'</b></div><div class="line"><span>Provider</span><b>Finix sandbox</b></div><div class="line"><span>Buyer confirmation</span><b>Requires provider verification</b></div></aside></div>','merchant');
const terms=()=>shell('Sample terms','<div class="eyebrow">PAYMENT POLICIES / EXAMPLE ONLY</div><h1>Sample terms.</h1><div class="grid"><aside><h2>Deposit & cancellation</h2><p>Example policy: the deposit is applied to the final bill. Ask the merchant about cancellation and refunds before the appointment. Replace this with your merchant’s approved policy before launch.</p><h2>Support & privacy</h2><p>Fictional contact: support@northline.example. Finix hosts card entry in the integrated flow. This Service Ghost preview does not collect or store card data.</p><a href="/checkout/finix">Back to order</a></aside></div>');
const result=(state,reference='')=>shell('Payment status','<div class="steps"><span>01 Review</span><span>02 Secure payment</span><b>03 Confirmation</b></div><div class="status"><div class="eyebrow">'+(state==='fixture'?'LOCAL SIMULATION · NO PAYMENT':'FINIX SANDBOX · TEST ONLY')+'</div><h1>'+({confirmed:'Test payment confirmed.',fixture:'Confirmation preview.',pending:'Payment pending.',unconfirmed:'Payment not confirmed.',unavailable:'Verification unavailable.'}[state])+'</h1><p>'+({confirmed:'Finix verified a matching test payment. No live funds moved.',fixture:'This is what the confirmation looks like after verification. No request was sent to Finix.',pending:'Finix has not finalized this test payment. Check again before trying another payment.',unconfirmed:'We haven’t verified a matching successful payment. A return from checkout is not a receipt.',unavailable:'We could not verify the payment. Do not pay again until the result is known.'}[state])+'</p><div class="line"><span>'+order.number+'</span><b>'+displayAmount+'</b></div>'+(reference?'<p>Finix reference ending <code>'+h(reference)+'</code></p>':'')+'<a class="primary" href="'+(['confirmed','fixture'].includes(state)?'/checkout/finix':'/checkout/finix/return')+'">'+(['confirmed','fixture'].includes(state)?'Back to order':'Check status again')+' <span>→</span></a></div>');
const demo=()=>shell('Hosted handoff preview','<div class="steps"><span>01 Review</span><b>02 Secure payment</b><span>03 Confirmation</span></div><div class="status"><div class="eyebrow">LOCAL SIMULATION · NOT THE FINIX HOSTED PAGE</div><h1>Hosted payment handoff.</h1><p>In sandbox mode, this step opens the Finix-hosted payment page. This local preview does not accept payment details.</p><div class="line"><span>'+order.merchant+' · '+order.number+'</span><b>'+displayAmount+'</b></div><a class="primary" href="/checkout/finix/demo/confirmation">View simulated confirmation <span>→</span></a></div>');

const base='/checkout/finix';
const headers={
 'Cache-Control':'private, no-store',
 'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'self'; form-action 'self' https://link.sandbox-payment-form.com; base-uri 'none'; frame-ancestors 'none'",
 'X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer',
};
function response(body,status=200,type='text/html; charset=utf-8'){
 return new Response(body,{status,headers:{...headers,'Content-Type':type}});
}
export function reviewAllowed(env){
 if(env.VERCEL_ENV==='production'||env.VERCEL_TARGET_ENV==='production')return false;
 if(env.VERCEL==='1')return env.VERCEL_ENV==='preview'&&env.VERCEL_GIT_COMMIT_REF==='codex/finix-checkout-review';
 return !env.VERCEL_ENV&&env.NODE_ENV!=='production'&&env.SG_FINIX_LOCAL_REVIEW==='1';
}
export async function handleReview(request,env=process.env,createClient=client){
 if(!reviewAllowed(env))return response('Not found',404,'text/plain; charset=utf-8');
 const u=new URL(request.url);
 if(u.pathname!==base&&!u.pathname.startsWith(base+'/'))return response('Not found',404,'text/plain; charset=utf-8');
 const p=u.pathname.slice(base.length)||'/';
 const verb=request.method;
 if(verb==='GET'&&p==='/style.css')return response(css,200,'text/css; charset=utf-8');
 let cfg;
 try {cfg=config(env);} catch {return response(result('unavailable'),503);}
 const call=cfg?createClient(cfg):null;
 if(verb==='GET'){
  if(p==='/'){
   const returned=u.searchParams.get('return');
   return response(overview(!!cfg,returned==='cancelled'?'You left checkout. No payment is assumed.':returned==='expired'?'That checkout expired. Ask the merchant for a new payment link.':''));
  }
  if(p==='/terms')return response(terms());
  if(p==='/merchant')return response(merchant());
  if(p==='/demo/payment'&&!cfg)return response(demo());
  if(p==='/demo/confirmation'&&!cfg)return response(result('fixture'));
  if(p==='/return'){
   if(!cfg)return response(result('unavailable'),503);
   try { const r=await reconcile(call,cfg);return response(result(r.state,r.reference)); }
   catch {return response(result('unavailable'),503);}
  }
 }
 if(verb==='POST'&&p==='/start'){
  if(!cfg)return response(result('unavailable'),503);
  // Configured origin, not client-controlled host/redirect headers. The same origin is used at provisioning.
  try {
   const o=new URL(env.SG_FINIX_PREVIEW_ORIGIN??'');
   const allowed=o.protocol==='https:'||(env.VERCEL!=='1'&&o.protocol==='http:'&&['localhost','127.0.0.1'].includes(o.hostname));
   if(!allowed||o.username||o.password||o.href!==o.origin+'/'||u.origin!==o.origin||request.headers.get('origin')!==o.origin)return response('Forbidden',403,'text/plain; charset=utf-8');
  } catch {return response('Forbidden',403,'text/plain; charset=utf-8');}
  try {
   const status=await reconcile(call,cfg);
   if(status.state!=='unconfirmed')return response(result(status.state,status.reference));
   await verifyHostedForm(call,cfg);
   return new Response(null,{status:303,headers:{...headers,Location:cfg.url}});
  } catch {return response(result('unavailable'),503);}
 }
 return response('Not found',404,'text/plain; charset=utf-8');
}
