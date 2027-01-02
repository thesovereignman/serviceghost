import {client,createPayload,formId,checkoutUrl} from '../lib/finix/sandbox.mjs';
const {SG_FINIX_SANDBOX_USERNAME:user,SG_FINIX_SANDBOX_PASSWORD:password,SG_FINIX_SANDBOX_MERCHANT:merchant,SG_FINIX_PREVIEW_ORIGIN:origin}=process.env;
if(!user||!password||!merchant||!origin)throw Error('Set sandbox credentials, merchant ID and SG_FINIX_PREVIEW_ORIGIN; no live credentials.');
if(process.argv[2]!=='--create-one-test-form')throw Error('Use --create-one-test-form to create exactly one test form. Do not retry an ambiguous timeout: reconcile in Finix first.');
const payload=createPayload(merchant,origin);
const result=await client({user,password})('/checkout_forms',{method:'POST',body:JSON.stringify(payload)});
if(!formId(result.id)||typeof result.link_url!=='string')throw Error('Finix returned an unexpected form. Check the dashboard before retrying.');
const url=checkoutUrl(result.link_url);
console.log('SG_FINIX_CHECKOUT_FORM_ID='+result.id+'\nSG_FINIX_CHECKOUT_URL='+url);
