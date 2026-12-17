import { Minus, Plus } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface StepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  label?: string
  unit?: string
  className?: string
}

export function Stepper({
  value,
  onChange,
  min = -365,
  max = 365,
  step = 1,
  label = 'Days',
  unit = 'days',
  className,
}: StepperProps) {
  const decrement = () => {
    const next = Math.max(min, value - step)
    onChange(next)
  }

  const increment = () => {
    const next = Math.min(max, value + step)
    onChange(next)
  }

  return (
    <div
      className={cn(
        'flex sm:inline-flex w-full sm:w-auto items-stretch justify-between border-2 border-ink bg-white',
        className
      )}
    >
      <button
        type="button"
        onClick={decrement}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
        className="inline-flex h-[48px] w-[52px] shrink-0 items-center justify-center border-r-2 border-ink bg-white text-ink hover:bg-sand disabled:opacity-40 cursor-pointer"
      >
        <Minus size={20} />
      </button>
      <div className="flex flex-1 sm:flex-initial min-w-[110px] items-center justify-center px-4 gap-1.5">
        <span className="font-display text-3xl font-extrabold text-ink">
          {value > 0 ? `+${value}` : value}
        </span>
        <span className="text-[14px] font-semibold text-muted">{unit}</span>
      </div>
      <button
        type="button"
        onClick={increment}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
        className="inline-flex h-[48px] w-[52px] shrink-0 items-center justify-center border-l-2 border-ink bg-white text-ink hover:bg-sand disabled:opacity-40 cursor-pointer"
      >
        <Plus size={20} />
      </button>
    </div>
  )
}
