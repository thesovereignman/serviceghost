'use client'

import { useState, useRef, useEffect } from 'react'
import { TrendingUp, TrendingDown, ArrowRight, CheckCircle, Clock } from 'lucide-react'
import type { Metric, Recommendation } from '@/lib/command-center/schema'

interface Props {
  metrics: Metric[]
  recommendations: Recommendation[]
}

const CHART_DATA = [
  { label: 'Jan', value: 8200 },
  { label: 'Feb', value: 9100 },
  { label: 'Mar', value: 10400 },
  { label: 'Apr', value: 11800 },
  { label: 'May', value: 12200 },
  { label: 'Jun', value: 13500 },
  { label: 'Jul', value: 14200 },
]

const GROWTH_LOOP = [
  { step: '01', title: 'Source signals', desc: 'Scrape local business data, detect presence gaps' },
  { step: '02', title: 'Score prospects', desc: 'Presence scoring ranks by revenue opportunity' },
  { step: '03', title: 'Draft outreach', desc: 'AI generates personalized cold emails per pain cluster' },
  { step: '04', title: 'Approve & send', desc: 'You review — nothing sends without manual approval' },
  { step: '05', title: 'Track & report', desc: 'Pipeline roll-up, weekly brief, iterate' },
]

function sentimentColor(s: Metric['sentiment']) {
  if (s === 'healthy') return 'var(--cc-healthy)'
  if (s === 'attention') return 'var(--cc-attention)'
  return 'var(--cc-problem)'
}

function sentimentBg(s: Metric['sentiment']) {
  if (s === 'healthy') return 'var(--cc-healthy-bg)'
  if (s === 'attention') return 'var(--cc-attention-bg)'
  return 'var(--cc-problem-bg)'
}

function priorityColor(p: string) {
  if (p === 'P0') return 'var(--cc-problem)'
  if (p === 'P1') return 'var(--cc-attention)'
  return 'var(--cc-ink-2)'
}

function GrowthChart() {
  const max = Math.max(...CHART_DATA.map((d) => d.value))
  const min = Math.min(...CHART_DATA.map((d) => d.value))
  const W = 480
  const H = 120
  const pad = { top: 12, right: 16, bottom: 28, left: 48 }
  const chartW = W - pad.left - pad.right
  const chartH = H - pad.top - pad.bottom

  const points = CHART_DATA.map((d, i) => ({
    x: pad.left + (i / (CHART_DATA.length - 1)) * chartW,
    y: pad.top + ((max - d.value) / (max - min || 1)) * chartH,
  }))

  // Monotone cubic path
  function makePath(pts: { x: number; y: number }[]) {
    if (pts.length < 2) return ''
    let d = `M ${pts[0].x},${pts[0].y}`
    for (let i = 0; i < pts.length - 1; i++) {
      const cx = (pts[i].x + pts[i + 1].x) / 2
      d += ` C ${cx},${pts[i].y} ${cx},${pts[i + 1].y} ${pts[i + 1].x},${pts[i + 1].y}`
    }
    return d
  }

  const linePath = makePath(points)
  const last = points[points.length - 1]
  const first = points[0]
  const areaPath = `${linePath} L ${last.x},${H - pad.bottom} L ${first.x},${H - pad.bottom} Z`

  const pathRef = useRef<SVGPathElement>(null)
  const [length, setLength] = useState(0)
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    if (pathRef.current) {
      const l = pathRef.current.getTotalLength()
      setLength(l)
      requestAnimationFrame(() => setAnimated(true))
    }
  }, [])

  const [toggle, setToggle] = useState<'Daily' | 'Weekly' | 'Monthly'>('Monthly')

  return (
    <div
      className="rounded-2xl p-4 lg:p-5"
      style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em]" style={{ color: 'var(--cc-eyebrow)' }}>
            Growth Performance
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--cc-ink-2)' }}>Monthly revenue trend</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg p-1" style={{ backgroundColor: 'var(--cc-canvas)' }}>
          {(['Daily', 'Weekly', 'Monthly'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setToggle(t)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all"
              style={{
                backgroundColor: toggle === t ? 'var(--cc-surface)' : 'transparent',
                color: toggle === t ? 'var(--cc-eyebrow)' : 'var(--cc-ink-2)',
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 120 }}>
          <defs>
            <linearGradient id="chart-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--cc-eyebrow)" stopOpacity={0.2} />
              <stop offset="100%" stopColor="var(--cc-eyebrow)" stopOpacity={0} />
            </linearGradient>
          </defs>

          {/* Area fill */}
          <path d={areaPath} fill="url(#chart-grad)" />

          {/* Line */}
          <path
            ref={pathRef}
            d={linePath}
            fill="none"
            stroke="var(--cc-eyebrow)"
            strokeWidth={2.5}
            strokeLinecap="round"
            style={
              length > 0
                ? {
                    strokeDasharray: length,
                    strokeDashoffset: animated ? 0 : length,
                    transition: 'stroke-dashoffset 1.2s cubic-bezier(.4,0,.2,1)',
                  }
                : {}
            }
          />

          {/* X-axis labels */}
          {CHART_DATA.map((d, i) => (
            <text
              key={d.label}
              x={points[i].x}
              y={H - 6}
              textAnchor="middle"
              fontSize={10}
              fill="var(--cc-ink-2)"
            >
              {d.label}
            </text>
          ))}

          {/* Y-axis labels */}
          {[min, max].map((v) => {
            const y = pad.top + ((max - v) / (max - min || 1)) * chartH
            return (
              <text key={v} x={pad.left - 6} y={y + 4} textAnchor="end" fontSize={9} fill="var(--cc-ink-2)">
                ${(v / 1000).toFixed(0)}k
              </text>
            )
          })}

          {/* Endpoint dot */}
          <circle cx={last.x} cy={last.y} r={4} fill="var(--cc-eyebrow)" />
        </svg>
      </div>
    </div>
  )
}

export function ModuleMission({ metrics, recommendations }: Props) {
  return (
    <div className="space-y-5">
      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {metrics.map((m) => (
          <div
            key={m.id}
            className="rounded-2xl p-4 transition-all hover:-translate-y-0.5 cursor-default"
            style={{
              backgroundColor: 'var(--cc-surface)',
              outline: '1px solid var(--cc-border)',
              boxShadow: '0 1px 2px rgba(16,16,29,.04)',
            }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide mb-2 truncate" style={{ color: 'var(--cc-ink-2)' }}>
              {m.label}
            </p>
            <p className="text-2xl font-extrabold tracking-tight" style={{ color: sentimentColor(m.sentiment) }}>
              {m.value}
            </p>
            <div className="flex items-center gap-1 mt-1">
              {m.deltaDir === 'up' ? (
                <TrendingUp className="w-3 h-3" style={{ color: sentimentColor(m.sentiment) }} />
              ) : (
                <TrendingDown className="w-3 h-3" style={{ color: sentimentColor(m.sentiment) }} />
              )}
              <span
                className="text-[11px] font-semibold px-1.5 py-0.5 rounded-md"
                style={{ color: sentimentColor(m.sentiment), backgroundColor: sentimentBg(m.sentiment) }}
              >
                {m.delta}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <GrowthChart />

      {/* Executive recommendation */}
      <div
        className="rounded-2xl p-5"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
      >
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--cc-eyebrow)' }}>
          Executive Recommendation
        </p>
        <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--cc-ink)' }}>
          Prioritize the <strong>19 missed calls</strong> as your single highest-leverage action this week.
          At a $280 average job value and 25% close rate, each missed call costs roughly $70.
          Fixing after-hours callback alone is worth ~$1,330/month.
        </p>
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { title: 'Enable SSL', sub: 'Eliminates "Not Secure" warnings', cta: 'View steps' },
            { title: 'Add GBP website link', sub: 'Recover ~50 organic clicks/month', cta: 'View steps' },
            { title: 'After-hours callback', sub: 'Capture weekend leads', cta: 'View steps' },
          ].map((action) => (
            <button
              key={action.title}
              className="text-left p-3 rounded-xl transition-all hover:shadow-md"
              style={{ backgroundColor: 'var(--cc-canvas)', outline: '1px solid var(--cc-border)' }}
            >
              <p className="text-sm font-semibold" style={{ color: 'var(--cc-ink)' }}>{action.title}</p>
              <p className="text-[11px] mt-1 leading-snug" style={{ color: 'var(--cc-ink-2)' }}>{action.sub}</p>
              <div className="flex items-center gap-1 mt-2 text-[11px] font-semibold" style={{ color: 'var(--cc-eyebrow)' }}>
                {action.cta} <ArrowRight className="w-3 h-3" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Growth loop */}
      <div
        className="rounded-2xl p-5"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
      >
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-4" style={{ color: 'var(--cc-eyebrow)' }}>
          Growth Loop
        </p>
        <div className="relative space-y-0">
          {GROWTH_LOOP.map((step, i) => (
            <div key={step.step} className="flex gap-4">
              {/* Connector rail */}
              <div className="flex flex-col items-center">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0"
                  style={{ backgroundColor: 'var(--cc-ghost-tint)', color: 'var(--cc-eyebrow)' }}
                >
                  {step.step}
                </div>
                {i < GROWTH_LOOP.length - 1 && (
                  <div className="w-px flex-1 my-1" style={{ backgroundColor: 'var(--cc-border)', minHeight: 20 }} />
                )}
              </div>
              <div className="pb-4">
                <p className="text-sm font-semibold" style={{ color: 'var(--cc-ink)' }}>{step.title}</p>
                <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--cc-ink-2)' }}>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Recommendations */}
      <div>
        <p className="text-[0.72rem] font-bold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--cc-eyebrow)' }}>
          AI Recommendations
        </p>
        <div className="space-y-3">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl p-4 transition-all hover:shadow-md"
              style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
            >
              <div className="flex items-start gap-3">
                <div>
                  {rec.status === 'done' ? (
                    <CheckCircle className="w-4 h-4 mt-0.5" style={{ color: 'var(--cc-healthy)' }} />
                  ) : (
                    <Clock className="w-4 h-4 mt-0.5" style={{ color: priorityColor(rec.priority) }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold" style={{ color: 'var(--cc-ink)' }}>{rec.title}</p>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: sentimentBg(rec.priority === 'P0' ? 'problem' : rec.priority === 'P1' ? 'attention' : 'healthy'), color: priorityColor(rec.priority) }}
                    >
                      {rec.priority}
                    </span>
                    <span
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: 'var(--cc-canvas)', color: 'var(--cc-ink-2)' }}
                    >
                      {rec.status === 'pending' ? 'Manual review' : rec.status === 'in-review' ? 'In review' : 'Done'}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--cc-ink-2)' }}>{rec.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
