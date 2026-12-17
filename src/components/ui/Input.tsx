import { forwardRef, useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
  srOnlyLabel?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, srOnlyLabel = false, id, className, ...rest },
  ref
) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`
  const hintId = `${inputId}-hint`

  return (
    <div className="w-full min-w-0">
      <label
        htmlFor={inputId}
        className={cn(
          srOnlyLabel ? 'sr-only' : 'block mb-1.5 text-[15px] font-semibold text-ink'
        )}
      >
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        className={cn(
          'w-full min-w-0 max-w-full min-h-[44px] bg-white px-3.5 py-2 text-base text-ink placeholder:text-muted border-2 transition-colors duration-150',
          error ? 'border-brand' : 'border-ink focus:border-ink',
          'disabled:bg-sand disabled:text-muted disabled:cursor-not-allowed',
          className
        )}
        {...rest}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[14px] font-semibold text-brand-dark">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="mt-1.5 text-[14px] text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
})

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, id, className, rows = 3, ...rest },
  ref
) {
  const autoId = useId()
  const inputId = id ?? autoId
  const errorId = `${inputId}-error`

  return (
    <div className="w-full min-w-0">
      <label htmlFor={inputId} className="block mb-1.5 text-[15px] font-semibold text-ink">
        {label}
      </label>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          'w-full bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted border-2 transition-colors duration-150',
          error ? 'border-brand' : 'border-ink',
          className
        )}
        {...rest}
      />
      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-[14px] font-semibold text-brand-dark">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[14px] text-muted">{hint}</p>
      ) : null}
    </div>
  )
})
