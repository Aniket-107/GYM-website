import type { ReactNode } from 'react'
import { useMouseEffects } from '../hooks/useMouseEffects'

type TiltCardProps = {
  children: ReactNode
  className?: string
}

export function TiltCard({ children, className = '' }: TiltCardProps) {
  const ref = useMouseEffects<HTMLDivElement>()

  return (
    <div ref={ref} className={`mouse-tilt ${className}`}>
      {children}
    </div>
  )
}
