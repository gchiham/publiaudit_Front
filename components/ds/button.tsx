'use client'
import React from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent'
type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  iconLeft?: React.ReactNode
  iconRight?: React.ReactNode
  children?: React.ReactNode
}

export function Button({ variant = 'secondary', size = 'md', iconLeft, iconRight, children, className = '', ...props }: ButtonProps) {
  const cls = ['pa-btn', `pa-btn--${variant}`, size !== 'md' ? `pa-btn--${size}` : '', className].filter(Boolean).join(' ')
  return (
    <button className={cls} {...props}>
      {iconLeft}
      {children}
      {iconRight}
    </button>
  )
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode
  label: string
  variant?: 'ghost' | 'secondary'
  size?: 'sm' | 'md'
}

export function IconButton({ icon, label, variant = 'ghost', size = 'md', className = '', ...props }: IconButtonProps) {
  const cls = ['pa-icon-btn', variant === 'secondary' ? 'pa-icon-btn--secondary' : '', size === 'sm' ? 'pa-icon-btn--sm' : '', className].filter(Boolean).join(' ')
  return (
    <button className={cls} aria-label={label} title={label} {...props}>
      {icon}
    </button>
  )
}
