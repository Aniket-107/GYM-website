import { forwardRef, useId, type SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  srOnlyLabel?: boolean
  options: SelectOption[]
  error?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, srOnlyLabel = false, options, error, id, className, ...rest },
  ref
) {
  const autoId = useId()
  const selectId = id ?? autoId

  return (
    <div className={cn('w-full min-w-0', className)}>
      <label
        htmlFor={selectId}
        className={cn(srOnlyLabel ? 'sr-only' : 'block mb-1.5 text-[15px] font-semibold text-ink')}
      >
        {label}
      </label>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full min-h-[44px] appearance-none bg-white pl-3.5 pr-10 py-2 text-base font-medium text-ink border-2 cursor-pointer',
            error ? 'border-brand' : 'border-ink'
          )}
          {...rest}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-[14px] font-semibold text-brand-dark">
          {error}
        </p>
      ) : null}
    </div>
  )
})
