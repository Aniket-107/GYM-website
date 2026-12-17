import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  icon?: ReactNode
  fullWidth?: boolean
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-brand text-white border-2 border-brand hover:bg-brand-dark hover:border-brand-dark disabled:opacity-50',
  danger:
    'bg-brand text-white border-2 border-brand hover:bg-brand-dark hover:border-brand-dark disabled:opacity-50',
  secondary:
    'bg-white text-ink border-2 border-ink hover:bg-sand disabled:opacity-50',
  outline:
    'bg-white text-ink border border-line hover:border-ink hover:bg-sand/60 disabled:opacity-50',
  ghost:
    'bg-transparent text-ink border-2 border-transparent hover:bg-sand disabled:opacity-50',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 py-2 text-[15px] font-semibold',
  md: 'min-h-[44px] px-4 py-2 text-base font-semibold',
  lg: 'min-h-[48px] px-5 py-2.5 text-base font-bold',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  className,
  disabled,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin shrink-0" aria-hidden="true" />
      ) : (
        icon && <span className="shrink-0 inline-flex items-center">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  )
}
