import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { eq } from 'drizzle-orm'
import { AUTOFLOW_FIXTURE_ID, POWER_ACCESS_CONTROL_ID, PROCEED_ACCESS_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderLockedV3Html, renderV3Html } from '@/lib/scorecard/autoflow/html'

const HTML_PATH = join(process.cwd(), 'content/scorecard-v3/proceed-access.html')
const POWER_ACCESS_HTML_PATH = join(process.cwd(), 'content/scorecard-v3/power-access-control.html')

// Static Advanced Prop Tech pages (Oct 15, 2026): teaser on the prospect id, paid full report on its own key.
const STATIC_V3_PAGES: Record<string, string> = {
  '51d29370-2667-4876-b062-d6fce081b48f': 'content/scorecard-v3/advanced-prop-tech-teaser.html',
  '3a6bc142-42f8-410e-836e-1f6306191df7': 'content/scorecard-v3/advanced-prop-tech-full.html',
  // Clean As New (Oct 18, 2026): teaser on the prospect id, paid full report on its own key.
  '4116f401-2738-4d10-85c0-6bd50363568e': 'content/scorecard-v3/clean-as-new-teaser.html',
  '48b57233-e408-47cb-bb45-4c3595d9fee5': 'content/scorecard-v3/clean-as-new-full.html',
  // Bayline Mobile Notary (Oct 20, 2026): teaser on the prospect id, paid full report on its own key.
  'e334a160-ca64-46e5-a369-7d1c90f9c533': 'content/scorecard-v3/bayline-mobile-notary-teaser.html',
  'b06f2649-755d-4e07-b76c-56dc09d0e69a': 'content/scorecard-v3/bayline-mobile-notary-full.html',
  // I Do Floors & Co (Oct 23, 2026): teaser on the prospect id, paid full report on its own key.
  '0c06b610-a619-412c-92de-b82d311fc655': 'content/scorecard-v3/i-do-floors-co-teaser.html',
  '41b7c335-ba17-4d56-87e8-eaea6bd11e2b': 'content/scorecard-v3/i-do-floors-co-full.html',
  // Marketing Partner LLC (Oct 24, 2026): teaser on the prospect id, paid full report on its own key.
  'd36c402c-056a-4fdf-b412-9ae4e609fb34': 'content/scorecard-v3/marketing-partner-llc-teaser.html',
  'eba7f07a-2742-4b9b-bcf5-0f25eaf24418': 'content/scorecard-v3/marketing-partner-llc-full.html',
  // Gridmark (Oct 24, 2026): teaser on the prospect id, paid full report on its own key.
  'bd2a2c30-4fa2-41d3-a479-6fdbdd25cd9a': 'content/scorecard-v3/gridmark-teaser.html',
  'a776fc01-b2a6-4d57-8abb-870dfeec9825': 'content/scorecard-v3/gridmark-full.html',
}

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
} as const

export async function GET(
  request: Request,
  context: { params: Promise<{ prospectId: string }> },
) {
  const { prospectId } = await context.params
  const url = new URL(request.url)
  const unlockedParam = url.searchParams.get('unlocked')

  if (prospectId === PROCEED_ACCESS_ID) {
    const body = await readFile(HTML_PATH)
    return new Response(body, { status: 200, headers: NOINDEX })
  }

  if (prospectId === POWER_ACCESS_CONTROL_ID) {
    const body = await readFile(POWER_ACCESS_HTML_PATH)
    return new Response(body, { status: 200, headers: NOINDEX })
  }

  const staticPage = STATIC_V3_PAGES[prospectId]
  if (staticPage) {
    const body = await readFile(join(process.cwd(), staticPage))
    return new Response(body, { status: 200, headers: NOINDEX })
  }

  if (prospectId === AUTOFLOW_FIXTURE_ID && isScorecardAutoflowFixture()) {
    const html = renderV3Html(fixtureV3Report(prospectId), { locked: false })
    return new Response(html, { status: 200, headers: NOINDEX })
  }

  try {
    const { db } = await import('@/db')
    const { scorecardV3Reports } = await import('@/db/schema')
    const [row] = await db
      .select({ 
        html: scorecardV3Reports.html,
        payload: scorecardV3Reports.payload,
        status: scorecardV3Reports.status,
        unlockedAt: scorecardV3Reports.unlockedAt 
      })
      .from(scorecardV3Reports)
      .where(eq(scorecardV3Reports.id, prospectId))
      .limit(1)
    if (row?.status === 'ready') {
      const isUnlocked = Boolean(row.unlockedAt)
      // Stored HTML is the complete report and must never reach unpaid readers.
      const body = isUnlocked ? row.html : renderLockedV3Html(row.payload, prospectId)
      if (!body) return new Response(null, { status: 404, headers: NOINDEX })
      const html = injectPaywall(body, prospectId, isUnlocked, isUnlocked && unlockedParam === 'true')
      return new Response(html, { status: 200, headers: NOINDEX })
    }
  } catch (err) {
    console.error('[scorecard-v3] lookup failed', {
      prospectId,
      error: err instanceof Error ? err.message : 'unknown',
    })
  }

  return new Response(null, { status: 404, headers: NOINDEX })
}

function injectPaywall(html: string, scorecardId: string, unlocked: boolean, justUnlocked: boolean): string {
  // Add locked class to body if not unlocked
  const bodyClass = unlocked ? '' : ' scorecard-locked'
  html = html.replace('<body class="va">', `<body class="va${bodyClass}">`)
  
  // The preview renderer places its sentinel after the three public findings.
  
  // If unlocked, inject booking sections
  if (unlocked) {
    // Inject slim thank-you banner after header
    const thankYouBanner = `
<div class="unlock-banner" style="background:#D84315;color:white;padding:16px 24px;text-align:center;font-size:15px;line-height:1.5;">
  <strong>✓ Report unlocked!</strong> Your $97 will be credited toward Ghost System within 30 days. <a href="https://serviceghost.ai/book" onclick="if(typeof window.posthog!=='undefined'){window.posthog.capture('unlocked_book_clicked',{scorecard_id:'${scorecardId}',location:'banner'})}" style="color:white;text-decoration:underline;font-weight:600;">Book a call with Jason</a> to get started.
</div>`
    html = html.replace('</header>', `</header>${thankYouBanner}`)
    
    // Inject full booking CTA before footer
    const bookingBlock = `
<section class="card unlock-booking" style="margin-top:48px;">
  <div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:24px;padding:48px 24px;">
    <div class="headshot" style="width:80px;height:80px;border-radius:50%;background:#E7E6E1;display:grid;place-items:center;color:#6B7180;font-weight:600;font-size:28px;">
      <img src="/images/jason-headshot.jpg" alt="Jason" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" onerror="this.style.display='none';this.parentElement.textContent='JU';">
    </div>
    <div>
      <h2 style="margin:0 0 12px 0;font-size:28px;font-weight:600;color:#16181D;">Ready to fix these? Book a call with Jason to get started.</h2>
      <p style="margin:0;font-size:17px;color:#3F4450;line-height:1.6;">15 minutes to walk through your scorecard and map out the fix plan. No pitch deck, no obligation. Your $97 will be credited toward the Ghost System ($4,997) within 30 days of purchase.</p>
    </div>
    <a href="https://serviceghost.ai/book" onclick="if(typeof window.posthog!=='undefined'){window.posthog.capture('unlocked_book_clicked',{scorecard_id:'${scorecardId}',location:'bottom_cta'})}" class="btn" style="background:#D84315;color:white;border:none;padding:16px 48px;font-size:18px;font-weight:600;border-radius:8px;text-decoration:none;display:inline-block;transition:background 0.2s;">Fix My Leaks</a>
  </div>
</section>`
    html = html.replace('<footer class="foot">', `${bookingBlock}<footer class="foot">`)
  }
  
  // Inject paywall component before </body>
  const paywallScript = `
<div id="paywall-root"></div>
<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
<script>
(function() {
  const ScorecardV3Paywall = ${paywallComponent};
  const container = document.getElementById('paywall-root');
  const root = ReactDOM.createRoot(container);
  root.render(React.createElement(ScorecardV3Paywall, { 
    scorecardId: '${scorecardId}', 
    unlocked: ${unlocked}
  }));
  ${justUnlocked ? `
  if (typeof window !== 'undefined' && window.posthog) {
    window.posthog.capture('unlock_success_viewed', { scorecard_id: '${scorecardId}' });
  }
  ` : ''}
})();
</script>`
  
  html = html.replace('</body>', `${paywallScript}</body>`)
  
  return html
}

// Minified paywall component as string for injection
const paywallComponent = `function(props) {
  const { useState, useEffect, useRef } = React;
  const [showCard, setShowCard] = useState(false);
  const [hasScrolledPast, setHasScrolledPast] = useState(false);
  const sentinelRef = useRef(null);
  const cardShownRef = useRef(false);
  const teaserViewedRef = useRef(false);

  useEffect(() => {
    if (props.unlocked) return;
    if (!teaserViewedRef.current && typeof window.posthog !== 'undefined') {
      window.posthog.capture('teaser_viewed', { scorecard_id: props.scorecardId });
      teaserViewedRef.current = true;
    }
    const sentinel = document.getElementById('leak3-sentinel');
    if (sentinel) {
      sentinelRef.current = sentinel;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          if (!hasScrolledPast) {
            setHasScrolledPast(true);
            if (typeof window.posthog !== 'undefined') {
              window.posthog.capture('leaks_scrolled_past', { scorecard_id: props.scorecardId });
            }
          }
          if (!showCard) {
            setShowCard(true);
            if (!cardShownRef.current && typeof window.posthog !== 'undefined') {
              window.posthog.capture('paywall_card_shown', { scorecard_id: props.scorecardId });
              cardShownRef.current = true;
            }
          }
        }
      });
    }, { threshold: 0, rootMargin: '0px' });
    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }
    const stickyBar = document.querySelector('.mobile-sticky-bar');
    if (stickyBar) {
      if (showCard) {
        stickyBar.classList.add('hide');
      } else {
        stickyBar.classList.remove('hide');
      }
    }
    return () => {
      if (sentinelRef.current) {
        observer.unobserve(sentinelRef.current);
      }
    };
  }, [props.scorecardId, props.unlocked, hasScrolledPast, showCard]);

  if (props.unlocked) return null;

  const handleUnlockClick = () => {
    if (typeof window.posthog !== 'undefined') {
      window.posthog.capture('unlock_clicked', { scorecard_id: props.scorecardId });
    }
    window.location.href = '/api/scorecard/unlock?id=' + props.scorecardId;
  };

  const handleCallClick = () => {
    if (typeof window.posthog !== 'undefined') {
      window.posthog.capture('call_clicked', { scorecard_id: props.scorecardId });
    }
  };

  return React.createElement('div', null, [
    React.createElement('style', { key: 'sticky-style' }, '.mobile-sticky-bar.hide{display:none!important}'),
    showCard && React.createElement('div', {
      key: 'card',
      style: {
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: 'white',
        borderTop: '1px solid #e0e0e0',
        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
        animation: 'slideUp 0.3s ease-out'
      }
    }, [
      React.createElement('style', { key: 's' }, '@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}.paywall-card{max-width:960px;margin:0 auto;padding:14px;padding-bottom:max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:9px;max-height:70vh;overflow-y:auto}.paywall-content{display:flex;flex-direction:column;align-items:center;text-align:center;gap:9px}.headshot{width:42px;height:42px;border-radius:50%;background:#E7E6E1;display:grid;place-items:center;color:#6B7180;font-weight:600;font-size:16px;flex-shrink:0}.headshot img{width:100%;height:100%;border-radius:50%;object-fit:cover}.paywall-text h2{margin:0 0 3px 0;font-size:15.5px;font-weight:600;color:#16181D;line-height:1.2}.paywall-text p{margin:0;font-size:11.5px;color:#3F4450;line-height:1.3}.cta-buttons{display:flex;flex-direction:column;gap:9px;width:100%;max-width:400px}.btn-primary{background:#D84315;color:white;border:none;padding:10px 16px;min-height:44px;font-size:13.5px;font-weight:600;border-radius:6px;cursor:pointer;transition:background 0.2s;text-align:center;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center}.btn-primary:hover{background:#C23B10}.btn-secondary{background:transparent;color:#3F4450;border:1px solid #D9D8D2;padding:8px 16px;min-height:44px;font-size:12.5px;font-weight:600;border-radius:6px;cursor:pointer;transition:all 0.2s;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center}.btn-secondary:hover{background:#FAFAF7}.credit-note{font-size:9.5px;color:rgba(255,255,255,0.85);margin-top:2px;font-weight:400;line-height:1.15}'),
      React.createElement('div', { className: 'paywall-card' }, [
        React.createElement('div', { className: 'paywall-content', key: 'c' }, [
          React.createElement('div', { className: 'headshot', key: 'h' }, 
            React.createElement('img', { 
              src: '/images/jason-headshot.jpg', 
              alt: 'Jason',
              onError: (e) => {
                e.currentTarget.style.display = 'none';
                if (e.currentTarget.parentElement) {
                  e.currentTarget.parentElement.textContent = 'JU';
                }
              }
            })
          ),
          React.createElement('div', { className: 'paywall-text', key: 't' }, [
            React.createElement('h2', { key: 'h' }, 'See every question where AI recommends your competitors'),
            React.createElement('p', { key: 'p' }, 'Your full report shows which ChatGPT, Gemini, Perplexity, and Google AI questions name other companies instead of you — plus what to fix so AI search starts recommending you.')
          ])
        ]),
        React.createElement('div', { className: 'cta-buttons', key: 'b' }, [
          React.createElement('button', { className: 'btn-primary', onClick: handleUnlockClick, key: 'u' }, [
            'Unlock the full report: $97',
            React.createElement('div', { className: 'credit-note', key: 'n' }, 'Credited toward Ghost System within 30 days')
          ]),
          React.createElement('a', {
            href: 'https://serviceghost.ai/book',
            className: 'btn-secondary',
            onClick: handleCallClick,
            target: '_blank',
            rel: 'noopener noreferrer',
            key: 'c'
          }, 'Fix My Leaks: 15 minutes, no obligation')
        ])
      ])
    ]),
    React.createElement('div', {
      key: 'mobile',
      className: 'mobile-sticky-bar',
      style: {
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 99,
        background: 'white',
        borderTop: '1px solid #e0e0e0',
        padding: '12px 16px',
        display: 'none',
        boxShadow: '0 -2px 10px rgba(0,0,0,0.1)'
      }
    }, [
      React.createElement('style', { key: 's' }, '@media (max-width:390px){.mobile-sticky-bar{display:block!important}}.mobile-sticky-bar{padding:10px 14px;padding-bottom:max(10px,env(safe-area-inset-bottom))}.mobile-sticky-bar.hide{opacity:0;pointer-events:none}.mobile-actions{display:flex;flex-direction:column;gap:6px}.mobile-btn-primary{background:#D84315;color:white;border:none;padding:11px 18px;min-height:44px;font-size:14px;font-weight:600;border-radius:6px;cursor:pointer;text-align:center;text-decoration:none;display:flex;align-items:center;justify-content:center}.mobile-btn-secondary{background:transparent;color:#3F4450;border:none;padding:8px 18px;min-height:44px;font-size:13px;font-weight:600;text-align:center;text-decoration:underline;cursor:pointer;display:flex;align-items:center;justify-content:center}'),
      React.createElement('div', { className: 'mobile-actions' }, [
        React.createElement('button', { className: 'mobile-btn-primary', onClick: handleUnlockClick, key: 'p' }, 'Unlock full report: $97'),
        React.createElement('a', {
          href: 'https://serviceghost.ai/book',
          className: 'mobile-btn-secondary',
          onClick: handleCallClick,
          target: '_blank',
          rel: 'noopener noreferrer',
          key: 's'
        }, 'Fix My Leaks: 15 min, no obligation')
      ])
    ])
  ]);
}`
