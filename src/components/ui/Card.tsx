import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  elevated?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const padMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
}

export function Card({
  children,
  elevated = true,
  padding = 'md',
  className,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'bg-white border-2 border-ink',
        elevated && 'shadow-card',
        padMap[padding],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
