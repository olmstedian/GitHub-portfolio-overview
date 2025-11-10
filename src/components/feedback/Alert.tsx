import type { PropsWithChildren } from 'react'
import { cn } from '../../lib/utils'

interface AlertProps extends PropsWithChildren {
  variant?: 'info' | 'error' | 'success'
  className?: string
}

const variantStyles: Record<Required<AlertProps>['variant'], string> = {
  info: 'border-sky-500/40 bg-sky-500/10 text-sky-100',
  error: 'border-rose-500/40 bg-rose-500/10 text-rose-100',
  success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100',
}

export function Alert({ children, variant = 'info', className }: AlertProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </div>
  )
}


