'use client'

import { useEffect, useRef, useState } from 'react'
import { captureEvent } from '@/lib/analytics/posthog'

interface ScorecardV3PaywallProps {
  scorecardId: string
  unlocked: boolean
}

export function ScorecardV3Paywall({ scorecardId, unlocked }: ScorecardV3PaywallProps) {
  const [showCard, setShowCard] = useState(false)
  const [hasScrolledPast, setHasScrolledPast] = useState(false)
  const leak3Ref = useRef<HTMLElement | null>(null)
  const cardShownRef = useRef(false)
  const teaserViewedRef = useRef(false)

  useEffect(() => {
    if (unlocked) return

    // Track teaser viewed once
    if (!teaserViewedRef.current) {
      captureEvent('teaser_viewed', { scorecard_id: scorecardId })
      teaserViewedRef.current = true
    }

    // Find the third finding/leak element (0-indexed, so index 2)
    const findings = document.querySelectorAll('.finding')
    if (findings.length >= 3) {
      leak3Ref.current = findings[2] as HTMLElement
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
            // Leak 3 has scrolled past the top
            if (!hasScrolledPast) {
              setHasScrolledPast(true)
              captureEvent('leaks_scrolled_past', { scorecard_id: scorecardId })
            }
            if (!showCard) {
              setShowCard(true)
              if (!cardShownRef.current) {
                captureEvent('paywall_card_shown', { scorecard_id: scorecardId })
                cardShownRef.current = true
              }
            }
          }
        })
      },
      { threshold: 0, rootMargin: '0px' }
    )

    if (leak3Ref.current) {
      observer.observe(leak3Ref.current)
    }

    return () => {
      if (leak3Ref.current) {
        observer.unobserve(leak3Ref.current)
      }
    }
  }, [scorecardId, unlocked, hasScrolledPast, showCard])

  if (unlocked) {
    return null
  }

  const handleUnlockClick = () => {
    captureEvent('unlock_clicked', { scorecard_id: scorecardId })
    // Redirect to Stripe Checkout
    window.location.href = `/api/scorecard/unlock?id=${scorecardId}`
  }

  const handleCallClick = () => {
    captureEvent('call_clicked', { scorecard_id: scorecardId })
  }

  return (
    <>
      {/* Blur overlay - applied via CSS to content after leak 3 */}
      <style jsx global>{`
        .scorecard-locked .finding:nth-child(n+4),
        .scorecard-locked section:not(#overview):not(#score):not(#fix) {
          position: relative;
        }
        .scorecard-locked .finding:nth-child(n+4)::after,
        .scorecard-locked section:not(#overview):not(#score):not(#fix)::after {
          content: '';
          position: absolute;
          inset: 0;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          background: linear-gradient(to bottom, transparent 0%, rgba(255,255,255,0.9) 50%);
          pointer-events: none;
          z-index: 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .scorecard-locked .finding:nth-child(n+4)::after,
          .scorecard-locked section:not(#overview):not(#score):not(#fix)::after {
            backdrop-filter: none;
            -webkit-backdrop-filter: none;
            background: rgba(255,255,255,0.95);
          }
        }
      `}</style>

      {/* Rising paywall card */}
      {showCard && (
        <div
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 100,
            background: 'white',
            borderTop: '1px solid #e0e0e0',
            boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
            animation: 'slideUp 0.3s ease-out',
          }}
        >
          <style jsx>{`
            @keyframes slideUp {
              from {
                transform: translateY(100%);
              }
              to {
                transform: translateY(0);
              }
            }
            .paywall-card {
              max-width: 960px;
              margin: 0 auto;
              padding: 32px 24px;
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 20px;
            }
            .paywall-content {
              display: flex;
              flex-direction: column;
              align-items: center;
              text-align: center;
              gap: 16px;
            }
            .headshot {
              width: 80px;
              height: 80px;
              border-radius: 50%;
              background: linear-gradient(135deg, #1F6A96 0%, #2980b9 100%);
              display: grid;
              place-items: center;
              color: white;
              font-weight: 600;
              font-size: 28px;
              flex-shrink: 0;
            }
            .headshot img {
              width: 100%;
              height: 100%;
              border-radius: 50%;
              object-fit: cover;
            }
            .paywall-text h2 {
              margin: 0 0 8px 0;
              font-size: 24px;
              font-weight: 600;
              color: #1a1a1a;
            }
            .paywall-text p {
              margin: 0;
              font-size: 16px;
              color: #4a4a4a;
              line-height: 1.5;
            }
            .cta-buttons {
              display: flex;
              flex-direction: column;
              gap: 12px;
              width: 100%;
              max-width: 400px;
            }
            .btn-primary {
              background: #1F6A96;
              color: white;
              border: none;
              padding: 16px 32px;
              font-size: 18px;
              font-weight: 600;
              border-radius: 8px;
              cursor: pointer;
              transition: background 0.2s;
              text-align: center;
              text-decoration: none;
              display: block;
            }
            .btn-primary:hover {
              background: #175a82;
            }
            .btn-secondary {
              background: transparent;
              color: #1F6A96;
              border: 2px solid #1F6A96;
              padding: 14px 32px;
              font-size: 16px;
              font-weight: 600;
              border-radius: 8px;
              cursor: pointer;
              transition: all 0.2s;
              text-align: center;
              text-decoration: none;
              display: block;
            }
            .btn-secondary:hover {
              background: #f5f5f5;
            }
            .credit-note {
              font-size: 13px;
              color: #666;
              margin-top: 4px;
            }
            @media (max-width: 390px) {
              .paywall-card {
                padding: 24px 16px;
              }
              .paywall-text h2 {
                font-size: 20px;
              }
              .btn-primary {
                font-size: 16px;
                padding: 14px 24px;
              }
            }
          `}</style>

          <div className="paywall-card">
            <div className="paywall-content">
              <div className="headshot">
                <img
                  src="/images/jason-headshot.webp"
                  alt="Jason"
                  onError={(e) => {
                    // Fallback to initials if image missing
                    e.currentTarget.style.display = 'none'
                    if (e.currentTarget.parentElement) {
                      e.currentTarget.parentElement.textContent = 'JU'
                    }
                  }}
                />
              </div>
              <div className="paywall-text">
                <h2>See exactly what's costing you customers</h2>
                <p>
                  Your full report shows the AI search rankings, Maps grid, speed breakdown, and competitor analysis buyers use to decide who to call.
                </p>
              </div>
            </div>
            <div className="cta-buttons">
              <button className="btn-primary" onClick={handleUnlockClick}>
                Unlock the full report: $97
                <div className="credit-note">Credited toward Ghost System within 30 days</div>
              </button>
              <a
                href="https://serviceghost.ai/book"
                className="btn-secondary"
                onClick={handleCallClick}
                target="_blank"
                rel="noopener noreferrer"
              >
                Fix My Leaks: 15 minutes, no obligation
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Mobile sticky bottom bar - always visible on mobile */}
      <div
        className="mobile-sticky-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 99,
          background: 'white',
          borderTop: '1px solid #e0e0e0',
          padding: '12px 16px',
          display: 'none',
          boxShadow: '0 -2px 10px rgba(0,0,0,0.1)',
        }}
      >
        <style jsx>{`
          @media (max-width: 390px) {
            .mobile-sticky-bar {
              display: block !important;
            }
          }
          .mobile-actions {
            display: flex;
            flex-direction: column;
            gap: 8px;
          }
          .mobile-btn-primary {
            background: #1F6A96;
            color: white;
            border: none;
            padding: 12px 20px;
            font-size: 15px;
            font-weight: 600;
            border-radius: 6px;
            cursor: pointer;
            text-align: center;
            text-decoration: none;
            display: block;
          }
          .mobile-btn-secondary {
            background: transparent;
            color: #1F6A96;
            border: none;
            padding: 8px 20px;
            font-size: 14px;
            font-weight: 600;
            text-align: center;
            text-decoration: underline;
            cursor: pointer;
            display: block;
          }
        `}</style>
        <div className="mobile-actions">
          <button className="mobile-btn-primary" onClick={handleUnlockClick}>
            Unlock full report: $97
          </button>
          <a
            href="https://serviceghost.ai/book"
            className="mobile-btn-secondary"
            onClick={handleCallClick}
            target="_blank"
            rel="noopener noreferrer"
          >
            Fix My Leaks: 15 min, no obligation
          </a>
        </div>
      </div>
    </>
  )
}
