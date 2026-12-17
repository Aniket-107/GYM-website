import { AlertCircle, CheckCircle2, Clock, MinusCircle, PauseCircle, UserX } from 'lucide-react'
import type { MemberLifecycleStatus } from '../../data/types'
import { cn } from '../../lib/cn'

export interface StatusPillProps {
  status: MemberLifecycleStatus
  daysLeft?: number | null
  label?: string
  className?: string
}

export function StatusPill({ status, daysLeft, label, className }: StatusPillProps) {
  if (status === 'active') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 border border-[#166534] bg-[#dcfce7] px-2.5 py-1 text-[14px] font-bold text-[#14532d] whitespace-nowrap',
          className
        )}
      >
        <CheckCircle2 size={15} className="shrink-0" aria-hidden="true" />
        <span>{label ?? 'Active'}</span>
      </span>
    )
  }

  if (status === 'expiring') {
    const defaultLabel =
      daysLeft === 0
        ? 'Expiring today'
        : daysLeft === 1
          ? 'Expiring in 1 day'
          : daysLeft !== null && daysLeft !== undefined
            ? `Expiring in ${daysLeft} days`
            : 'Expiring soon'
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 border border-gold border-l-4 bg-[#fef3c7] px-2.5 py-1 text-[14px] font-bold text-[#78350f] whitespace-nowrap',
          className
        )}
      >
        <Clock size={15} className="shrink-0" aria-hidden="true" />
        <span>{label ?? defaultLabel}</span>
      </span>
    )
  }

  if (status === 'expired') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 border border-brand bg-brand-light/70 px-2.5 py-1 text-[14px] font-bold text-brand-dark whitespace-nowrap',
          className
        )}
      >
        <AlertCircle size={15} className="shrink-0" aria-hidden="true" />
        <span>{label ?? 'Expired'}</span>
      </span>
    )
  }

  if (status === 'paused') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 border border-muted bg-sand px-2.5 py-1 text-[14px] font-bold text-[#333333] whitespace-nowrap',
          className
        )}
      >
        <PauseCircle size={15} className="shrink-0" aria-hidden="true" />
        <span>{label ?? 'Paused'}</span>
      </span>
    )
  }

  if (status === 'removed') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 border border-ink bg-sand px-2.5 py-1 text-[14px] font-bold text-ink whitespace-nowrap',
          className
        )}
      >
        <UserX size={15} className="shrink-0" aria-hidden="true" />
        <span>{label ?? 'Removed'}</span>
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 border border-line bg-sand/70 px-2.5 py-1 text-[14px] font-bold text-[#333333] whitespace-nowrap',
        className
      )}
    >
      <MinusCircle size={15} className="shrink-0" aria-hidden="true" />
      <span>{label ?? 'No plan'}</span>
    </span>
  )
}
