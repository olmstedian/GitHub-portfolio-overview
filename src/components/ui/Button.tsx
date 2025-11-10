import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-60'

    const variantStyles: Record<'primary' | 'secondary' | 'ghost', string> = {
      primary: 'bg-sky-500 text-slate-950 hover:bg-sky-400',
      secondary:
        'border border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-500 hover:text-white',
      ghost: 'text-slate-300 hover:text-white hover:bg-slate-800',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], className)}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'


