import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { eq } from 'drizzle-orm'
import { AUTOFLOW_FIXTURE_ID, POWER_ACCESS_CONTROL_ID, PROCEED_ACCESS_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderLockedV3Html, renderV3Html } from '@/lib/scorecard/autoflow/html'
import { REPORT_CONTENT_SECURITY_POLICY, scorecardV3ContentSecurityPolicy, stripLegacyReportAnalytics } from '@/lib/scorecard/autoflow/report-security'
import { injectScorecardAnalytics, scorecardMetaFromPath, type ScorecardAnalyticsOptions } from '@/lib/scorecard/autoflow/report-analytics'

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
  // Pamba (Oct 27, 2026): teaser on its own id, paid full report on its own key.
  'daf11a04-c03c-4ec7-87da-435cfac322da': 'content/scorecard-v3/pamba-teaser.html',
  '3f8e62cf-3e06-4be3-b5e6-01fcdbab5e9f': 'content/scorecard-v3/pamba-full.html',
  // LunaLeila (Oct 29, 2026): teaser on its own id, paid full report on its own key.
  '11f68e59-dfd6-4385-a7a6-3a25617fc7e4': 'content/scorecard-v3/lunaleila-teaser.html',
  '5669657b-6b4f-40d5-846a-aaf109e89f7b': 'content/scorecard-v3/lunaleila-full.html',
  // Sebring International Golf Resort (Oct 30, 2026): open full report, no paywall.
  '5df12ac9-687c-414d-a61e-f7f5c27398c2': 'content/scorecard-v3/siresort-full.html',
  // FINREIT (Oct 31, 2026): open full report, no paywall.
  '294d918a-a374-4d05-859f-a51cb7b7e864': 'content/scorecard-v3/finreit-full.html',
  // Afirma Builders & Developers (Nov 4, 2026): teaser on its own id, paid full report on its own key.
  '12bfea1c-86a5-4297-8490-121f13545816': 'content/scorecard-v3/afirma-teaser.html',
  '160de311-36cd-4d93-9858-c1afdd0329c0': 'content/scorecard-v3/afirma-full.html',
  // Ensolar USA (Nov 5, 2026): open full report, no paywall.
  '327de5e0-82af-4910-9cc2-c830304d709a': 'content/scorecard-v3/ensolar-full.html',
  // Alyeska Builders (Nov 9, 2026): teaser on its own id, paid full report on its own key.
  '3db4533e-51fa-4690-ace7-5372e52aee07': 'content/scorecard-v3/alyeska-teaser.html',
  '4f764938-13e9-4477-b11d-03257355cfb6': 'content/scorecard-v3/alyeska-full.html',
  // HYPH MIND (Nov 12, 2026): open full report, no paywall.
  'aeb1056f-f6f7-4fd4-8dc2-a92454ced8d2': 'content/scorecard-v3/hyphmind-full.html',
}

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': REPORT_CONTENT_SECURITY_POLICY,
} as const

/** Successful v3 pages carry PostHog (approved Nov 4, 2026; GPC honored), so their CSP opens to PostHog only. */
function trackedResponse(html: string, analytics: ScorecardAnalyticsOptions): Response {
  return new Response(injectScorecardAnalytics(html, analytics), {
    status: 200,
    headers: { ...NOINDEX, 'Content-Security-Policy': scorecardV3ContentSecurityPolicy() },
  })
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ prospectId: string }> },
) {
  const { prospectId } = await context.params
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(prospectId)) {
    return new Response(null, { status: 404, headers: NOINDEX })
  }

  if (prospectId === PROCEED_ACCESS_ID) {
    const body = await readFile(HTML_PATH, 'utf8')
    return trackedResponse(stripLegacyReportAnalytics(body), { scorecardId: prospectId, prospect: 'proceed-access', pageType: 'full' })
  }

  if (prospectId === POWER_ACCESS_CONTROL_ID) {
    const body = await readFile(POWER_ACCESS_HTML_PATH, 'utf8')
    return trackedResponse(stripLegacyReportAnalytics(body), { scorecardId: prospectId, prospect: 'power-access-control', pageType: 'full' })
  }

  const staticPage = STATIC_V3_PAGES[prospectId]
  if (staticPage) {
    const body = await readFile(join(process.cwd(), staticPage), 'utf8')
    return trackedResponse(stripLegacyReportAnalytics(body), { scorecardId: prospectId, ...scorecardMetaFromPath(staticPage) })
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
      const html = injectPaywall(stripLegacyReportAnalytics(body), prospectId, isUnlocked)
      const businessName = (row.payload as { businessName?: unknown } | null)?.businessName
      return trackedResponse(html, {
        scorecardId: prospectId,
        prospect: typeof businessName === 'string' ? businessName.slice(0, 120) : prospectId,
        pageType: isUnlocked ? 'full' : 'teaser',
      })
    }
  } catch {
    console.error('[scorecard-v3] lookup failed', {
      prospectId,
    })
  }

  return new Response(null, { status: 404, headers: NOINDEX })
}

function injectPaywall(html: string, scorecardId: string, unlocked: boolean): string {
  // Add locked class to body if not unlocked
  const bodyClass = unlocked ? '' : ' scorecard-locked'
  html = html.replace('<body class="va">', `<body class="va${bodyClass}">`)
  
  // The preview renderer places its sentinel after the three public findings.
  
  // If unlocked, inject booking sections
  if (unlocked) {
    // Inject slim thank-you banner after header
    const thankYouBanner = `
<div class="unlock-banner" style="background:#D84315;color:white;padding:16px 24px;text-align:center;font-size:15px;line-height:1.5;">
  <strong>✓ Report unlocked!</strong> Your $97 will be credited toward Ghost System within 30 days. <a href="https://serviceghost.ai/book" style="color:white;text-decoration:underline;font-weight:600;">Book a call with Jason</a> to get started.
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
    <a href="https://serviceghost.ai/book" class="btn" style="background:#D84315;color:white;border:none;padding:16px 48px;font-size:18px;font-weight:600;border-radius:8px;text-decoration:none;display:inline-block;transition:background 0.2s;">Fix My Leaks</a>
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

  useEffect(() => {
    if (props.unlocked) return;
    const sentinel = document.getElementById('leak3-sentinel');
    if (sentinel) {
      sentinelRef.current = sentinel;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
          if (!hasScrolledPast) {
            setHasScrolledPast(true);
          }
          if (!showCard) {
            setShowCard(true);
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
    window.location.href = '/api/scorecard/unlock?id=' + props.scorecardId;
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
          target: '_blank',
          rel: 'noopener noreferrer',
          key: 's'
        }, 'Fix My Leaks: 15 min, no obligation')
      ])
    ])
  ]);
}`
