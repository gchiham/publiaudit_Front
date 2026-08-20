import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface KpiCardProps {
  label: string
  value: string | number
  unit?: string
  icon?: React.ReactNode
  delta?: number | null
  caption?: string | null
}

export function KpiCard({ label, value, unit, icon, delta, caption }: KpiCardProps) {
  return (
    <div className="pa-kpi">
      <div className="pa-kpi__head">
        <span className="pa-kpi__label">{label}</span>
        {icon && <span className="pa-kpi__icon">{icon}</span>}
      </div>
      <div className="pa-kpi__value">
        {value}
        {unit && <span className="pa-kpi__unit">{unit}</span>}
      </div>
      {(delta != null || caption) && (
        <div className="pa-kpi__footer">
          {delta != null && (
            <span className={`pa-kpi__delta ${delta >= 0 ? 'pa-kpi__delta--up' : 'pa-kpi__delta--down'}`}>
              {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {Math.abs(delta)}%
            </span>
          )}
          {caption && <span>{caption}</span>}
        </div>
      )}
    </div>
  )
}
