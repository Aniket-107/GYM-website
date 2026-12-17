import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  children: ReactNode
  variant?: 'outline' | 'ghost' | 'dark'
}

export function IconButton({
  label,
  children,
  variant = 'outline',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  const styles =
    variant === 'dark'
      ? 'bg-soft-black text-white border border-white/20 hover:bg-white/10'
      : variant === 'ghost'
        ? 'bg-transparent text-ink border border-transparent hover:bg-sand'
        : 'bg-white text-ink border border-line hover:border-ink hover:bg-sand/60'

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
        styles,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
