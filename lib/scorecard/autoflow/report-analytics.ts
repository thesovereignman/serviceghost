import { scorecardPostHogHost } from '@/lib/scorecard/autoflow/report-security'

export type ScorecardPageType = 'teaser' | 'full'

export interface ScorecardAnalyticsOptions {
  scorecardId: string
  prospect: string
  pageType: ScorecardPageType
}

/** `content/scorecard-v3/afirma-teaser.html` -> { prospect: 'afirma', pageType: 'teaser' } */
export function scorecardMetaFromPath(path: string): { prospect: string; pageType: ScorecardPageType } {
  const file = path.split('/').pop()?.replace(/\.html$/, '') ?? ''
  const match = /^(.*)-(teaser|full)$/.exec(file)
  if (match) return { prospect: match[1], pageType: match[2] as ScorecardPageType }
  return { prospect: file, pageType: 'full' }
}

function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
}

/**
 * PostHog for v3 scorecard pages (approved Nov 4, 2026, no consent prompt, GPC honored).
 * Skips init for GPC, webdriver/HeadlessChrome, and browsers marked with ?internal=1.
 * Returns '' when no project key is configured.
 */
export function scorecardAnalyticsScript(options: ScorecardAnalyticsOptions): string {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return ''
  const config = {
    key,
    host: scorecardPostHogHost(),
    props: { scorecard_id: options.scorecardId, prospect: options.prospect, page_type: options.pageType },
  }
  return `<script data-sg-scorecard-analytics>
(function(){try{
var C=${jsonForScript(config)};
var LS='sg_internal';
try{var q=new URLSearchParams(location.search).get('internal');if(q==='1')localStorage.setItem(LS,'1');if(q==='0')localStorage.removeItem(LS);}catch(e){}
var internal=false;try{internal=localStorage.getItem(LS)==='1';}catch(e){}
var n=navigator||{};
if(n.globalPrivacyControl===true||n.webdriver===true||/HeadlessChrome/i.test(n.userAgent||'')||internal)return;
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled getFeatureFlag identify alias set_config startSessionRecording stopSessionRecording".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
var ph=window.posthog;
ph.init(C.key,{api_host:C.host,ui_host:'https://us.posthog.com',person_profiles:'identified_only',autocapture:true,capture_pageview:true,capture_pageleave:true,disable_session_recording:false,enable_heatmaps:true,session_recording:{maskAllInputs:true}});
ph.register(C.props);
function cap(name,extra){try{ph.capture(name,extra||{});}catch(e){}}
document.addEventListener('click',function(ev){try{
var el=ev.target&&ev.target.closest?ev.target:null;if(!el)return;
var a=el.closest('a[href]');var href=a?a.getAttribute('href')||'':'';
var text=((a||el).textContent||'').replace(/\\s+/g,' ').trim().slice(0,80);
if(a&&/buy\\.stripe\\.com/i.test(href)){cap('scorecard_unlock_click',{href:href,link_text:text});return;}
if(a&&/^(tel|sms):/i.test(href)){cap('scorecard_phone_click',{scheme:href.split(':')[0].toLowerCase(),link_text:text});return;}
if((a&&(/serviceghost\\.ai\\/book/i.test(href)||/^#book/i.test(href)||/\\/book(\\b|$)/.test(href)))||/fix my leaks/i.test(text)){cap('scorecard_fix_my_leaks_click',{href:href,link_text:text});return;}
var locked=el.closest('.locked,.blur,.blurred,[data-locked],.lock,.paywalled');
if(!locked){var cur=el;for(var i=0;cur&&i<6;i++,cur=cur.parentElement){var f=getComputedStyle(cur).filter||'';if(/blur\\(/.test(f)){locked=cur;break;}}}
if(locked)cap('scorecard_locked_section_click',{section:(locked.id||locked.className||'').toString().slice(0,80)});
}catch(e){}},true);
var marks=[25,50,75,100],hit={};
function onScroll(){try{var d=document.documentElement;var max=d.scrollHeight-window.innerHeight;var pct=max<=0?100:Math.round((window.scrollY||d.scrollTop)/max*100);
for(var i=0;i<marks.length;i++){var m=marks[i];if(pct>=m&&!hit[m]){hit[m]=1;cap('scorecard_scroll_'+m,{percent:m});}}
if(hit[100])window.removeEventListener('scroll',onScroll);}catch(e){}}
window.addEventListener('scroll',onScroll,{passive:true});
function watchVideo(){try{if(!('IntersectionObserver' in window))return;var fr=document.querySelectorAll('iframe[src*="cap.so"]');if(!fr.length)return;var seen=false;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!seen){seen=true;cap('scorecard_recap_video_view',{src:e.target.getAttribute('src')||''});io.disconnect();}});},{threshold:0.5});
fr.forEach(function(f){io.observe(f);});}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watchVideo);else watchVideo();
}catch(e){}})();
</script>`
}

export function injectScorecardAnalytics(html: string, options: ScorecardAnalyticsOptions): string {
  const script = scorecardAnalyticsScript(options)
  if (!script) return html
  const at = html.search(/<\/head\s*>/i)
  if (at === -1) return script + html
  return html.slice(0, at) + script + html.slice(at)
}
