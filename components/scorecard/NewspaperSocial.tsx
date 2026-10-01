import { SOCIAL_OVERALL_MAX, socialGaps, socialProfileViews, socialTotal, type SocialScorecardFields } from '@/lib/scorecard/social'

export function NewspaperSocial({ card }: { card: SocialScorecardFields }) {
  const profiles = socialProfileViews(card)
  const gaps = socialGaps(card)
  const total = card.smOverallScore ?? socialTotal(card)
  const rated = profiles.some((p) => p.evidence || p.url || p.score > 0) || gaps.length > 0

  if (!rated) return null

  return (
    <>
      <section className="sg-pad apt-leaks-kicker">
        <div className="apt-kicker">Social profiles · companion rating, not part of /100</div>
      </section>

      <section className="sg-pad apt-social">
        <div className="apt-social-head">
          <div className="apt-42 apt-social-score">
            {total}<span>/{SOCIAL_OVERALL_MAX}</span>
          </div>
          <div className="apt-cap">Social</div>
        </div>
        <div className="apt-social-grid">
          {profiles.map((profile) => (
            <div key={profile.id} className="apt-social-card">
              <div className="apt-fill-lab">
                <span>{profile.label}</span>
                <span className="apt-w">
                  {profile.score} / {profile.max}
                </span>
              </div>
              <div className="apt-fill" aria-hidden="true">
                <i style={{ width: `${(profile.score / profile.max) * 100}%` }} />
              </div>
              {profile.url && (
                <a
                  className="apt-social-url"
                  href={profile.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {profile.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                </a>
              )}
              {profile.evidence && <p className="apt-fact">{profile.evidence}</p>}
            </div>
          ))}
        </div>
      </section>

      {gaps.length > 0 && (
        <>
          <section className="sg-pad apt-leaks-kicker">
            <div className="apt-kicker">Three gaps. Social is not booking jobs.</div>
          </section>
          {gaps.map((gap, i) => (
            <section
              key={gap.n}
              className="sg-pad apt-leak"
              style={i === gaps.length - 1 ? { borderBottom: '1.5px solid var(--sg-ink)' } : undefined}
            >
              <div>
                <div className="apt-mark">{gap.n}</div>
                <div className="apt-kind">Social</div>
              </div>
              <div>
                <h2 className="apt-leak-title">{gap.title}</h2>
                <p className="apt-body">{gap.evidence}</p>
                {gap.fix && <p className="apt-cost">{gap.fix}</p>}
              </div>
            </section>
          ))}
        </>
      )}
    </>
  )
}

export const NEWSPAPER_SOCIAL_CSS = `
.apt-social {
  padding-top: 28px; padding-bottom: 48px;
  border-bottom: 1px solid var(--sg-rule);
}
.apt-social-head { margin-bottom: 28px; }
.apt-social-score { font-size: clamp(64px, 8vw, 88px) !important; margin-bottom: 4px !important; }
.apt-social-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 28px 36px;
}
.apt-social-card .apt-fact { margin-top: 10px; }
.apt-social-url {
  display: inline-block; margin-top: 8px;
  font-family: var(--sg-font-mono); font-size: 12px; letter-spacing: 0.04em;
  color: var(--sg-muted); text-decoration: underline; text-underline-offset: 3px;
}
@media (max-width: 820px) {
  .apt-social-grid { grid-template-columns: 1fr; }
}
`
