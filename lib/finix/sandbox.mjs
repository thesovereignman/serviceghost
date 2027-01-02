export const API='https://finix.sandbox-payments-api.com';
export const order=Object.freeze({number:'NL-1042',merchant:'Northline Plumbing Co.',item:'Water heater installation deposit',amount:25000,currency:'USD',quote:'Q-1042'});
export const money=(c)=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
export const formId=(id)=>typeof id==='string'&&/^checkout_form_[a-zA-Z0-9]{8,80}$/.test(id);
export const merchantId=(id)=>typeof id==='string'&&/^MU[a-zA-Z0-9]{8,80}$/.test(id);
export const transferId=(id)=>typeof id==='string'&&/^TR[a-zA-Z0-9]{8,80}$/.test(id);
export function checkoutUrl(value){
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password||u.port||!['link.sandbox-payment-form.com'].includes(u.hostname))throw Error('Unrecognized Finix sandbox checkout URL');
  return u.href;
}
export function config(env=process.env){
  const {SG_FINIX_SANDBOX_USERNAME:user,SG_FINIX_SANDBOX_PASSWORD:password,SG_FINIX_SANDBOX_MERCHANT:merchant,SG_FINIX_CHECKOUT_FORM_ID:id,SG_FINIX_CHECKOUT_URL:url}=env;
  if(![user,password,merchant,id,url].some(Boolean))return null;
  if(!user||!password||!merchantId(merchant)||!formId(id)||!url)throw Error('Incomplete Finix sandbox configuration');
  return {user,password,merchant,id,url:checkoutUrl(url)};
}
export function createPayload(merchant,origin){
  if(!merchantId(merchant))throw Error('Invalid sandbox merchant ID');
  const o=new URL(origin);
  if((o.protocol!=='https:'&&!(o.protocol==='http:'&&['localhost','127.0.0.1'].includes(o.hostname)))||o.username||o.password||o.pathname!=='/'||o.search||o.hash)throw Error('Set an HTTPS preview origin or use localhost');
  return {merchant_id:merchant,payment_frequency:'ONE_TIME',is_multiple_use:false,allowed_payment_methods:['PAYMENT_CARD'],nickname:'Northline demo '+order.number,
    items:[{description:order.item,price_details:{sale_amount:order.amount,currency:order.currency},quantity:'1'}],
    amount_details:{amount_type:'FIXED',total_amount:order.amount,currency:order.currency,amount_breakdown:{subtotal_amount:order.amount,shipping_amount:0,estimated_tax_amount:0}},
    additional_details:{collect_name:true,collect_email:false,collect_phone_number:false,collect_billing_address:true,collect_shipping_address:false,success_return_url:o.origin+'/checkout/finix/return',cart_return_url:o.origin+'/checkout/finix?return=cancelled',expired_session_url:o.origin+'/checkout/finix?return=expired',terms_of_service_url:o.origin+'/checkout/finix/terms',expiration_in_minutes:60},
    branding:{brand_color:'#fffdf8',accent_color:'#a8381e'}};
}
export function client({user,password},request=fetch) {
  return async function call(path,options={}){
    const result=await request(API+path,{...options,redirect:'error',signal:AbortSignal.timeout(6500),headers:{'Content-Type':'application/json','Finix-Version':'2022-02-01','Authorization':'Basic '+Buffer.from(user+':'+password).toString('base64')}});
    if(!result.ok){ const e=Error('Finix sandbox HTTP '+result.status);e.status=result.status;throw e; }
    return await result.json();
  };
}
export async function verifyHostedForm(call,cfg){
  const f=await call('/checkout_forms/'+encodeURIComponent(cfg.id));
  if(f.id!==cfg.id||f.merchant_id!==cfg.merchant||f.is_multiple_use!==false||f.payment_frequency!=='ONE_TIME'||f.amount_details?.amount_type!=='FIXED'||f.amount_details?.total_amount!==order.amount||f.amount_details?.currency!==order.currency||checkoutUrl(f.link_url)!==cfg.url)throw Error('Finix form did not match the configured order');
}
export async function reconcile(call,cfg){
  const page=await call('/transfer_attempts?entity_id='+encodeURIComponent(cfg.id)+'&entity_type=CHECKOUT_FORM&limit=25');
  const all=page?._embedded?.transfer_attempts;
  if(!Array.isArray(all))throw Error('Unexpected Finix attempts response');
  let pending=false;
  for(const a of all){
    if(a.entity_id!==cfg.id||a.entity_type!=='CHECKOUT_FORM'||a.merchant_id!==cfg.merchant||a.currency!==order.currency||a.amount!==order.amount||a.is_authorization!==false)continue;
    if(a.state==='PENDING'){ pending=true;continue; }
    if(a.state!=='SUCCEEDED'||!transferId(a.transfer_id))continue;
    const t=await call('/transfers/'+encodeURIComponent(a.transfer_id));
    if(t.id===a.transfer_id&&t.merchant===cfg.merchant&&t.amount===order.amount&&t.currency===order.currency&&t.type==='DEBIT'){
      if(t.state==='SUCCEEDED')return {state:'confirmed',reference:a.transfer_id.slice(-8)};
      if(t.state==='PENDING')pending=true;
    }
  }
  if(page?._links?.next?.href || Number(page?.page?.total ?? 0)>all.length)throw Error('Additional Finix attempts require review');
  return {state:pending?'pending':'unconfirmed'};
}
