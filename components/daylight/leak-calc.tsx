'use client'

import { useMemo, useState } from 'react'

function money(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US')
}

/** Missed-call cost calculator from the Daylight assessment mockup. */
export function LeakCalc() {
  const [missed, setMissed] = useState(5)
  const [ofTen, setOfTen] = useState(3)
  const [job, setJob] = useState(400)

  const math = useMemo(() => {
    const a = Math.max(0, missed || 0)
    const b = Math.min(10, Math.max(0, ofTen || 0))
    const c = Math.max(0, job || 0)
    const jobsWeek = (a * b) / 10
    return {
      a,
      b,
      jobsWeek,
      week: jobsWeek * c,
      year: jobsWeek * c * 52,
    }
  }, [missed, ofTen, job])

  return (
    <div className="calc">
      <div className="inputs">
        <p className="answer" style={{ fontSize: 18, lineHeight: '28px' }}>
          Your numbers, your math. We don&apos;t fill in an industry average. Change any box.
        </p>
        <label className="fl">
          Calls you miss in a typical week
          <input
            className="input"
            type="number"
            min={0}
            value={missed}
            onChange={(e) => setMissed(Number(e.target.value))}
          />
        </label>
        <label className="fl">
          Out of 10 missed callers, how many would have booked?
          <input
            className="input"
            type="number"
            min={0}
            max={10}
            value={ofTen}
            onChange={(e) => setOfTen(Number(e.target.value))}
          />
        </label>
        <label className="fl">
          Your average job value ($)
          <input
            className="input"
            type="number"
            min={0}
            value={job}
            onChange={(e) => setJob(Number(e.target.value))}
          />
        </label>
        <p className="cap">Example numbers shown. Replace them with yours.</p>
      </div>
      <div className="math">
        <div className="eyebrow">The math</div>
        <div className="line">
          <span>Missed calls per week</span>
          <b>{math.a}</b>
        </div>
        <div className="line">
          <span>× share that would book</span>
          <b>
            {math.b} in 10 = {math.b * 10}%
          </b>
        </div>
        <div className="line">
          <span>= jobs lost per week</span>
          <b>{Math.round(math.jobsWeek * 10) / 10}</b>
        </div>
        <div className="line">
          <span>× average job value</span>
          <b>{money(job)}</b>
        </div>
        <div className="line">
          <span>= per week</span>
          <b>{money(math.week)}</b>
        </div>
        <div className="cap" style={{ marginTop: 16 }}>
          × 52 weeks
        </div>
        <div className="total">{money(math.year)} a year</div>
        <p className="cap" style={{ marginTop: 8 }}>
          Based only on the numbers you entered.
        </p>
      </div>
    </div>
  )
}
