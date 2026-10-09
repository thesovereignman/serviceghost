import { CLOSING_CTA_HEADLINE, CLOSING_FLAG_KEY, ctaSubline } from './copy'
import { CLOSING_VARIANT_FREE, CLOSING_VARIANT_PAID } from './copy'
import type { ClosingVariant } from './copy'

export function closingClientScript(input: {
  leadId: string
  prospectId: string
  defaultVariant: ClosingVariant
  qualifyUrl: string
}): string {
  return `<script data-sg-closing="1">
(function(){
  var leadId=${JSON.stringify(input.leadId)};
  var prospectId=${JSON.stringify(input.prospectId)};
  var variant=${JSON.stringify(input.defaultVariant)};
  var qualifyUrl=${JSON.stringify(input.qualifyUrl)};
  var headline=${JSON.stringify(CLOSING_CTA_HEADLINE)};
  var freeSub=${JSON.stringify(ctaSubline(CLOSING_VARIANT_FREE))};
  var paidSub=${JSON.stringify(ctaSubline(CLOSING_VARIANT_PAID))};

  function applyVariant(next){
    variant = next === ${JSON.stringify(CLOSING_VARIANT_PAID)} ? ${JSON.stringify(CLOSING_VARIANT_PAID)} : ${JSON.stringify(CLOSING_VARIANT_FREE)};
    document.querySelectorAll('[data-cta-sub]').forEach(function(el){
      el.textContent = variant === ${JSON.stringify(CLOSING_VARIANT_PAID)} ? paidSub : freeSub;
    });
  }

  function capture(name, placement){
    try{
      if(window.posthog && posthog.capture){
        posthog.capture(name,{
          variant:variant,
          lead_id:leadId,
          prospect_id:prospectId,
          placement:placement||'unknown'
        });
      }
    }catch(e){}
  }

  function readFlag(){
    try{
      if(!window.posthog || !posthog.getFeatureFlag) return;
      var v = posthog.getFeatureFlag(${JSON.stringify(CLOSING_FLAG_KEY)});
      applyVariant(v);
    }catch(e){}
  }

  if(window.posthog && posthog.onFeatureFlags){
    try{ posthog.onFeatureFlags(readFlag); }catch(e){}
  }
  setTimeout(readFlag, 400);

  document.querySelectorAll('[data-cta-view]').forEach(function(el){
    capture('cta_view', el.getAttribute('data-placement')||'unknown');
  });

  document.querySelectorAll('table').forEach(function(t){
    var hs=[].map.call(t.querySelectorAll('thead th'),function(th){return th.textContent.trim()});
    t.querySelectorAll('tbody tr').forEach(function(tr){
      [].forEach.call(tr.children,function(td,i){if(!td.hasAttribute('data-l')&&hs[i])td.setAttribute('data-l',hs[i])});
    });
  });

  function openTarget(id){
    var el=document.getElementById(id);
    if(el && el.tagName==='DETAILS') el.open=true;
    if(el){
      var parent=el.closest && el.closest('details.area');
      if(parent) parent.open=true;
    }
  }
  document.querySelectorAll('.chips a, a.seeall').forEach(function(a){
    a.addEventListener('click',function(){
      var href=a.getAttribute('href')||'';
      if(href.charAt(0)==='#') openTarget(href.slice(1));
    });
  });
  if(location.hash) openTarget(location.hash.slice(1));

  var prog=document.getElementById('prog');
  var dock=document.getElementById('dock');
  var chips=[].slice.call(document.querySelectorAll('.chips a'));
  var secs=chips.map(function(a){return document.getElementById((a.getAttribute('href')||'').slice(1))});
  var heroCta=document.querySelector('.hero-sum .btn, #summary .btn');
  var book=document.getElementById('book');
  function onScroll(){
    var d=document.documentElement,max=d.scrollHeight-innerHeight;
    if(prog) prog.style.width=(max>0?100*scrollY/max:0)+'%';
    var cur=0;
    secs.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<140)cur=i});
    chips.forEach(function(c,i){
      var on=i===cur;
      if(on&&!c.classList.contains('on')&&c.parentNode&&c.parentNode.scrollTo){
        c.parentNode.scrollTo({left:c.offsetLeft-16,behavior:'smooth'});
      }
      c.classList.toggle('on',on);
    });
    if(dock&&heroCta&&book){
      var past=heroCta.getBoundingClientRect().bottom<0;
      var atBook=book.getBoundingClientRect().top<innerHeight*0.6&&book.getBoundingClientRect().bottom>0;
      dock.classList.toggle('show',past&&!atBook);
    }
  }
  addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  var sheet=document.getElementById('qualify');
  var err=document.getElementById('qualify-err');
  var form=document.getElementById('qualify-form');
  function openQualify(placement){
    if(!sheet) return;
    sheet.classList.add('open');
    sheet.setAttribute('data-placement', placement||'unknown');
    sheet.removeAttribute('hidden');
  }
  function closeQualify(){
    if(!sheet) return;
    sheet.classList.remove('open');
  }
  document.querySelectorAll('.js-qualify').forEach(function(btn){
    btn.addEventListener('click',function(ev){
      ev.preventDefault();
      openQualify(btn.getAttribute('data-placement')||'unknown');
    });
  });
  var cancel=document.getElementById('qualify-cancel');
  if(cancel) cancel.addEventListener('click',function(ev){ev.preventDefault();closeQualify()});
  if(sheet) sheet.addEventListener('click',function(ev){if(ev.target===sheet) closeQualify()});

  document.querySelectorAll('[data-unlock]').forEach(function(a){
    a.addEventListener('click',function(){
      capture('unlock_click', a.getAttribute('data-placement')||'summary');
    });
  });

  if(form){
    form.addEventListener('submit',async function(ev){
      ev.preventDefault();
      if(err) err.style.display='none';
      var fd=new FormData(form);
      var placement=sheet && sheet.getAttribute('data-placement') || 'qualify';
      var body={
        leadId:leadId,
        prospectId:prospectId,
        trade:fd.get('trade'),
        monthlyInboundCalls:fd.get('monthlyInboundCalls'),
        monthlyLeadSpend:fd.get('monthlyLeadSpend'),
        closingVariant:variant,
        firstName:form.getAttribute('data-first-name')||'',
        email:form.getAttribute('data-email')||'',
        phone:form.getAttribute('data-phone')||'',
        scorecardUrl:location.href.split('?')[0],
        utm:{}
      };
      try{
        var params=new URLSearchParams(location.search);
        ['utm_source','utm_medium','utm_campaign','utm_content','utm_term'].forEach(function(k){
          if(params.get(k)) body.utm[k]=params.get(k);
        });
      }catch(e){}
      capture('qualify_submit', placement);
      try{
        var res=await fetch(qualifyUrl,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
        if(res.status===404){ if(err){err.textContent='This booking step is off.';err.style.display='block';} return; }
        var data=await res.json();
        if(data && data.bookingUrl){
          capture('booking_click', placement);
          location.href=data.bookingUrl;
          return;
        }
        if(err){err.textContent='Could not start booking. Call or text Jason.';err.style.display='block';}
      }catch(e){
        if(err){err.textContent='Could not start booking. Call or text Jason.';err.style.display='block';}
      }
    });
  }
})();
</script>`
}
