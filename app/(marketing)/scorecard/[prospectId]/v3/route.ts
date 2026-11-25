import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { eq } from 'drizzle-orm'
import { AUTOFLOW_FIXTURE_ID, POWER_ACCESS_CONTROL_ID, PROCEED_ACCESS_ID } from '@/lib/scorecard/autoflow/constants'
import { isScorecardAutoflowFixture } from '@/lib/scorecard/autoflow/enabled'
import { fixtureV3Report } from '@/lib/scorecard/autoflow/fixture-report'
import { renderLockedV3Html, renderV3Html } from '@/lib/scorecard/autoflow/html'
import { REPORT_CONTENT_SECURITY_POLICY, scorecardV3ContentSecurityPolicy, stripLegacyReportAnalytics } from '@/lib/scorecard/autoflow/report-security'
import { injectScorecardAnalytics, scorecardMetaFromPath, type ScorecardAnalyticsOptions } from '@/lib/scorecard/autoflow/report-analytics'
import { injectGoogleTagManager } from '@/lib/analytics/gtm'
import { STATIC_V3_PAGES } from '@/lib/scorecard/static-v3-pages'
import { applyScorecardCanonical, scorecardCanonicalUrlForProspectId } from '@/lib/scorecard-slugs'

const HTML_PATH = join(process.cwd(), 'content/scorecard-v3/proceed-access.html')
const POWER_ACCESS_HTML_PATH = join(process.cwd(), 'content/scorecard-v3/power-access-control.html')

export const runtime = 'nodejs'

const NOINDEX = {
  'Content-Type': 'text/html; charset=utf-8',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': REPORT_CONTENT_SECURITY_POLICY,
} as const

/** Successful v3 pages carry PostHog (approved Nov 4, 2026; GPC honored), so their CSP opens to PostHog only. */
function trackedResponse(html: string, analytics: ScorecardAnalyticsOptions): Response {
  return new Response(injectGoogleTagManager(injectScorecardAnalytics(html, analytics)), {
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
    const canonicalUrl = scorecardCanonicalUrlForProspectId(prospectId)
    const html = canonicalUrl ? applyScorecardCanonical(body, canonicalUrl) : body
    return trackedResponse(stripLegacyReportAnalytics(html), { scorecardId: prospectId, prospect: 'proceed-access', pageType: 'full' })
  }

  if (prospectId === POWER_ACCESS_CONTROL_ID) {
    const body = await readFile(POWER_ACCESS_HTML_PATH, 'utf8')
    const canonicalUrl = scorecardCanonicalUrlForProspectId(prospectId)
    const html = canonicalUrl ? applyScorecardCanonical(body, canonicalUrl) : body
    return trackedResponse(stripLegacyReportAnalytics(html), { scorecardId: prospectId, prospect: 'power-access-control', pageType: 'full' })
  }

  const staticPage = STATIC_V3_PAGES[prospectId]
  if (staticPage) {
    const body = await readFile(join(process.cwd(), staticPage), 'utf8')
    const canonicalUrl = scorecardCanonicalUrlForProspectId(prospectId)
    const html = canonicalUrl ? applyScorecardCanonical(body, canonicalUrl) : body
    return trackedResponse(stripLegacyReportAnalytics(html), { scorecardId: prospectId, ...scorecardMetaFromPath(staticPage) })
  }

  if (prospectId === AUTOFLOW_FIXTURE_ID && isScorecardAutoflowFixture()) {
    const html = renderV3Html(fixtureV3Report(prospectId), { locked: false })
    return new Response(injectGoogleTagManager(html), { status: 200, headers: NOINDEX })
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
