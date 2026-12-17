import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { cn } from '../../lib/cn'

export interface TableProps {
  children: ReactNode
  className?: string
}

export function Table({ children, className }: TableProps) {
  return (
    <div className={cn('w-full overflow-x-auto bg-white border-2 border-ink', className)}>
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  )
}

export function TableHead({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-sand border-b-2 border-ink">
      <tr>{children}</tr>
    </thead>
  )
}

export interface TableHeaderCellProps {
  children: ReactNode
  align?: 'left' | 'right'
  sortDirection?: 'asc' | 'desc' | null
  onSort?: () => void
  className?: string
}

export function TableHeaderCell({
  children,
  align = 'left',
  sortDirection,
  onSort,
  className,
}: TableHeaderCellProps) {
  return (
    <th
      scope="col"
      className={cn(
        'px-3 py-3 text-[13px] font-bold uppercase tracking-wider text-ink whitespace-nowrap',
        align === 'right' && 'text-right',
        className
      )}
    >
      {onSort ? (
        <button
          type="button"
          onClick={onSort}
          className="inline-flex items-center gap-1.5 min-h-[36px] font-bold uppercase tracking-wider text-ink hover:text-brand cursor-pointer"
        >
          <span>{children}</span>
          {sortDirection === 'asc' ? (
            <ArrowUp size={15} aria-hidden="true" />
          ) : sortDirection === 'desc' ? (
            <ArrowDown size={15} aria-hidden="true" />
          ) : (
            <ArrowUpDown size={15} className="text-muted" aria-hidden="true" />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export function TableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-line bg-white">{children}</tbody>
}

export interface TableRowProps {
  children: ReactNode
  onClick?: () => void
  selected?: boolean
  className?: string
}

export function TableRow({ children, onClick, selected = false, className }: TableRowProps) {
  return (
    <tr
      onClick={onClick}
      className={cn(
        'min-h-[52px] transition-colors duration-100',
        onClick && 'cursor-pointer hover:bg-bg',
        selected && 'bg-sand/60',
        className
      )}
    >
      {children}
    </tr>
  )
}

export function TableCell({
  children,
  align = 'left',
  className,
}: {
  children: ReactNode
  align?: 'left' | 'right'
  className?: string
}) {
  return (
    <td
      className={cn(
        'px-3 py-3.5 text-base text-ink align-middle',
        align === 'right' && 'text-right',
        className
      )}
    >
      {children}
    </td>
  )
}
