import type { HTMLAttributes } from 'react'
import { clsx } from 'clsx'

export type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info' | 'accent'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
}

export default function Badge({ variant = 'default', className, children, ...props }: BadgeProps) {
  return (
    <span className={clsx('badge', `badge--${variant}`, className)} {...props}>
      {children}
    </span>
  )
}
