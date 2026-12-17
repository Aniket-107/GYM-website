import type { ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'
import { Card } from './Card'

export interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  elevated?: boolean
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  elevated = true,
}: EmptyStateProps) {
  return (
    <Card elevated={elevated} padding="lg" className="text-center">
      {icon ? (
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center border-2 border-ink bg-bg text-ink">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {description ? (
        <p className="mt-1.5 text-base text-muted max-w-md mx-auto">{description}</p>
      ) : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </Card>
  )
}

export interface ErrorBannerProps {
  message?: string
  onRetry?: () => void
}

export function ErrorBanner({
  message = 'Something went wrong while loading this data.',
  onRetry,
}: ErrorBannerProps) {
  return (
    <Card padding="md" className="border-brand">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={22} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-base font-bold text-ink">Could not load</p>
            <p className="text-[15px] text-muted">{message}</p>
          </div>
        </div>
        {onRetry ? (
          <Button variant="secondary" onClick={onRetry}>
            Try again
          </Button>
        ) : null}
      </div>
    </Card>
  )
}
