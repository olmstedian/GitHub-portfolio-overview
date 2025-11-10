import { cn } from '../../lib/utils'
import type { PropsWithChildren } from 'react'

interface CardProps extends PropsWithChildren {
  className?: string
}

export function Card({ className, children }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-slate-800 bg-slate-900/60 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.7)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps extends PropsWithChildren {
  className?: string
}

export function CardHeader({ className, children }: CardHeaderProps) {
  return (
    <div className={cn('border-b border-slate-800 px-6 py-4', className)}>{children}</div>
  )
}

interface CardTitleProps extends PropsWithChildren {
  className?: string
}

export function CardTitle({ className, children }: CardTitleProps) {
  return <h3 className={cn('text-lg font-semibold', className)}>{children}</h3>
}

interface CardDescriptionProps extends PropsWithChildren {
  className?: string
}

export function CardDescription({ className, children }: CardDescriptionProps) {
  return <p className={cn('text-sm text-slate-300', className)}>{children}</p>
}

interface CardContentProps extends PropsWithChildren {
  className?: string
}

export function CardContent({ className, children }: CardContentProps) {
  return <div className={cn('px-6 py-4', className)}>{children}</div>
}


