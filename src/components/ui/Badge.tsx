import type { PropsWithChildren } from 'react'
import { cn } from '../../lib/utils'

interface BadgeProps extends PropsWithChildren {
  className?: string
}

export function Badge({ className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium uppercase tracking-wide text-slate-200',
        className,
      )}
    >
      {children}
    </span>
  )
}


