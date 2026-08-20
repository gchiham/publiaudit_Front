import React from 'react'

interface CoverageProps {
  pct: number
}

export function Coverage({ pct }: CoverageProps) {
  const color = pct >= 90 ? 'var(--success-solid)' : pct >= 65 ? 'var(--accent)' : 'var(--neutral-400)'
  return (
    <div className="pa-coverage">
      <div className="pa-coverage__track">
        <div className="pa-coverage__fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="pa-coverage__pct">{pct}%</span>
    </div>
  )
}
