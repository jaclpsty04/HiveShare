// src/components/ui/Tag.tsx
import { ReactNode } from 'react'

interface TagProps {
  children: ReactNode
  variant?: 'default' | 'outline'
  color?: 'blue' | 'green' | 'orange' | 'gray'
  className?: string
}

export function Tag({
  children,
  variant = 'default',
  color = 'gray',
  className,
}: TagProps) {
  const classes = ['tag', `tag-${variant}`, `tag-${color}`, className ?? '']
    .filter(Boolean)
    .join(' ')

  return <span className={classes}>{children}</span>
}
