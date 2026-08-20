import React from 'react'

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'
type BadgeVariant = 'soft' | 'outline'

interface BadgeProps {
  tone?: BadgeTone
  variant?: BadgeVariant
  dot?: boolean
  children: React.ReactNode
}

export function Badge({ tone = 'neutral', variant, dot, children }: BadgeProps) {
  const cls = [
    'pa-badge',
    `pa-badge--${tone}`,
    variant === 'outline' ? 'pa-badge--outline' : '',
    dot && tone === 'success' ? 'pa-badge--dot-success' : '',
  ].filter(Boolean).join(' ')
  return <span className={cls}>{children}</span>
}
