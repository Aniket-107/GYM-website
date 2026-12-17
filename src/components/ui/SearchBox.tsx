import { forwardRef, type InputHTMLAttributes, type KeyboardEvent } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface SearchBoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  value: string
  onValueChange: (value: string) => void
  onSearchSubmit?: (value: string) => void
  shortcutHint?: string
  label?: string
}

export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox(
  {
    value,
    onValueChange,
    onSearchSubmit,
    shortcutHint,
    label = 'Search by name or phone',
    placeholder = 'Search by name or phone',
    className,
    onKeyDown,
    ...rest
  },
  ref
) {
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearchSubmit) {
      e.preventDefault()
      onSearchSubmit(value)
    }
    onKeyDown?.(e)
  }

  return (
    <div className={cn('relative flex items-center w-full min-w-0', className)}>
      <button
        type="button"
        onClick={() => onSearchSubmit?.(value)}
        aria-label="Search"
        className="absolute left-0.5 inline-flex h-[40px] w-[40px] items-center justify-center text-muted hover:text-ink cursor-pointer"
      >
        <Search size={18} aria-hidden="true" />
      </button>
      <input
        ref={ref}
        type="search"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label={label}
        placeholder={placeholder}
        className={cn(
          'w-full min-w-0 min-h-[44px] bg-white pl-10 py-2 text-base text-ink placeholder:text-muted border-2 border-ink transition-colors duration-150 [&::-webkit-search-cancel-button]:hidden',
          value ? 'pr-11' : shortcutHint ? 'pr-3 sm:pr-12' : 'pr-3'
        )}
        {...rest}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onValueChange('')}
          aria-label="Clear search"
          className="absolute right-0.5 inline-flex h-[40px] w-[40px] items-center justify-center text-muted hover:text-ink hover:bg-sand cursor-pointer"
        >
          <X size={18} />
        </button>
      ) : shortcutHint ? (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 hidden sm:inline-flex items-center justify-center border border-line bg-bg px-2 py-0.5 text-[13px] font-bold text-muted"
        >
          {shortcutHint}
        </kbd>
      ) : null}
    </div>
  )
})
