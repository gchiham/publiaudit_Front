import React from 'react'

const COLORS = ['#3B82F6','#8B5CF6','#EC4899','#10B981','#F59E0B','#EF4444','#06B6D4','#84CC16']

function colorFor(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) & 0xffffffff
  return COLORS[Math.abs(h) % COLORS.length]
}

function initials(name: string) {
  return name.split(/s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase()
}

interface AvatarProps {
  name: string
  size?: number
  shape?: 'circle' | 'square'
}

export function Avatar({ name, size = 32, shape = 'circle' }: AvatarProps) {
  return (
    <span
      className={'pa-avatar' + (shape === 'square' ? ' pa-avatar--sq' : '')}
      style={{ width: size, height: size, background: colorFor(name), fontSize: size * 0.38 }}
    >
      {initials(name)}
    </span>
  )
}
