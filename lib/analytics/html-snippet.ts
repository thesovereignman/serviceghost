export const POSTHOG_UI_HOST = 'https://us.posthog.com'
export const DEFAULT_POSTHOG_API_HOST = 'https://us.i.posthog.com'
export const SNIPPET_MARKER = 'data-sg-ph="1"'

const LEADCONNECTOR_HOSTS = [
  'api.leadconnectorhq.com',
  'services.leadconnectorhq.com',
  'link.msgsndr.com',
  'msgsndr.com',
]

export function isLeadConnectorOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname.toLowerCase()
    return LEADCONNECTOR_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`))
  } catch {
    return false
  }
}

export function parseBookingCompleteMessage(
  data: unknown
): { calendar_id?: string } | null {
  if (Array.isArray(data) && data[0] === 'msgsndr-booking-complete') {
    const payload = data[1]
    const calendarId =
      payload && typeof payload === 'object' && 'calendarId' in payload
        ? String((payload as { calendarId?: unknown }).calendarId ?? '')
        : undefined
    return { calendar_id: calendarId || undefined }
  }
  if (data && typeof data === 'object') {
    const rec = data as Record<string, unknown>
    const type = rec.type ?? rec.event ?? rec.name
    if (type === 'msgsndr-booking-complete') {
      const calendarId = rec.calendarId ?? rec.calendar_id
      return { calendar_id: calendarId ? String(calendarId) : undefined }
    }
  }
  return null
}

function safeJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

export function buildPosthogHtmlSnippet(input: {
  apiKey: string
  apiHost?: string
  distinctId: string
  event: 'teaser_viewed' | 'report_viewed'
  properties: Record<string, string | number | boolean | null | undefined>
  listenForBooking?: boolean
}): string {
  const apiHost = input.apiHost || DEFAULT_POSTHOG_API_HOST
  const propsJson = safeJson(input.properties)
  const distinctId = safeJson(input.distinctId)
  const eventName = safeJson(input.event)
  const booking = input.listenForBooking
    ? `window.addEventListener('message',function(ev){
  try {
    var host = new URL(ev.origin).hostname.toLowerCase();
    var ok = host==='api.leadconnectorhq.com'||host==='services.leadconnectorhq.com'||host==='link.msgsndr.com'||host==='msgsndr.com'||host.endsWith('.leadconnectorhq.com')||host.endsWith('.msgsndr.com');
    if(!ok) return;
    var data = ev.data;
    var cal;
    if(Array.isArray(data)&&data[0]==='msgsndr-booking-complete'){
      cal = data[1] && data[1].calendarId;
    } else if(data && (data.type==='msgsndr-booking-complete'||data.event==='msgsndr-booking-complete')){
      cal = data.calendarId || data.calendar_id;
    } else { return; }
    posthog.capture('call_booking_widget_completed', { calendar_id: cal || undefined, lead_id: ${safeJson(input.properties.lead_id ?? null)} });
  } catch (e) {}
});`
    : ''

  return `<script ${SNIPPET_MARKER}>
!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(/\\/?$/,"")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
posthog.init(${safeJson(input.apiKey)},{
  api_host:${safeJson(apiHost)},
  ui_host:${safeJson(POSTHOG_UI_HOST)},
  person_profiles:'identified_only',
  capture_pageview:true,
  capture_pageleave:true,
  persistence:'localStorage+cookie',
  disable_session_recording:true,
  enable_heatmaps:false,
  bootstrap:{distinctID:${distinctId}},
  loaded:function(ph){
    var props=${propsJson};
    try{
      var params=new URLSearchParams(location.search);
      if(params.get('utm_medium')) props.utm_medium=params.get('utm_medium');
    }catch(e){}
    ph.capture(${eventName},props);
  }
});
document.addEventListener('click',function(ev){
  var a=ev.target && ev.target.closest && ev.target.closest('[data-cta-id]');
  if(!a) return;
  posthog.capture('cta_clicked',{
    cta_id:a.getAttribute('data-cta-id'),
    cta_text:(a.textContent||'').trim(),
    page:location.pathname,
    destination:a.getAttribute('href')||''
  });
});
${booking}
</script>`
}

export function injectPosthogSnippet(
  html: string,
  input: {
    apiKey?: string | null
    apiHost?: string
    distinctId: string
    event: 'teaser_viewed' | 'report_viewed'
    properties: Record<string, string | number | boolean | null | undefined>
    listenForBooking?: boolean
  }
): string {
  if (!html || !input.apiKey) return html
  if (html.includes(SNIPPET_MARKER)) return html
  const snippet = buildPosthogHtmlSnippet({
    apiKey: input.apiKey,
    apiHost: input.apiHost,
    distinctId: input.distinctId,
    event: input.event,
    properties: input.properties,
    listenForBooking: input.listenForBooking,
  })
  if (html.includes('</head>')) return html.replace('</head>', `${snippet}\n</head>`)
  if (html.includes('</body>')) return html.replace('</body>', `${snippet}\n</body>`)
  return html + snippet
}

export function scorecardSnippetOptions(input: {
  leadId: string
  event: 'teaser_viewed' | 'report_viewed'
  properties: Record<string, string | number | boolean | null | undefined>
}): {
  apiKey: string | undefined
  apiHost: string
  distinctId: string
  event: 'teaser_viewed' | 'report_viewed'
  properties: Record<string, string | number | boolean | null | undefined>
  listenForBooking: boolean
} {
  return {
    apiKey: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    apiHost: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? DEFAULT_POSTHOG_API_HOST,
    distinctId: `lead_${input.leadId}`,
    event: input.event,
    properties: input.properties,
    listenForBooking: true,
  }
}
