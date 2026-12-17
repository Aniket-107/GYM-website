import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean
  children: ReactNode
}

export function Chip({
  active = false,
  children,
  className,
  type = 'button',
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        'inline-flex min-h-[44px] items-center justify-center gap-1.5 px-3.5 py-2 text-[15px] font-semibold border-2 transition-colors duration-150 cursor-pointer whitespace-nowrap',
        active
          ? 'bg-ink text-white border-ink'
          : 'bg-white text-ink border-line hover:border-ink hover:bg-sand/50',
        className
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
