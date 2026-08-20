import React from 'react'

interface CardProps {
  title?: string
  actions?: React.ReactNode
  flush?: boolean
  children: React.ReactNode
  className?: string
}

export function Card({ title, actions, flush, children, className = '' }: CardProps) {
  return (
    <div className={'pa-card' + (flush ? ' pa-card--flush' : '') + (className ? ' ' + className : '')}>
      {title && (
        <div className="pa-card__head">
          <span className="pa-card__title">{title}</span>
          {actions && <div style={{ display: 'flex', gap: 8 }}>{actions}</div>}
        </div>
      )}
      <div className="pa-card__body">{children}</div>
    </div>
  )
}

// ── Backward-compat named exports (used by legacy pages) ──────────────────
export function CardHeader({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className="pa-card__head" {...props}>{children}</div>
}
export function CardTitle({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className="pa-card__title" style={{ margin: 0 }} {...props}>{children}</h3>
}
export function CardContent({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className="pa-card__body" {...props}>{children}</div>
}
