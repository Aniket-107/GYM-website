import { useId, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useFocusTrap } from '../../lib/useFocusTrap'
import { IconButton } from './IconButton'

export interface DialogProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  maxWidthClass?: string
  disableClose?: boolean
  headerExtra?: ReactNode
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
  disableClose = false,
  headerExtra,
}: DialogProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  useFocusTrap(panelRef, open, onClose, !disableClose)

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/65"
            aria-hidden="true"
            onClick={() => {
              if (!disableClose) onClose()
            }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.16 }}
            className={cn(
              'relative z-10 w-full bg-white border-t-2 sm:border-2 border-ink shadow-card flex flex-col max-h-[92dvh] outline-none pb-[env(safe-area-inset-bottom)]',
              maxWidthClass
            )}
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-ink px-4 py-3.5 sm:px-5 sm:py-4 bg-white">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="font-display text-2xl font-extrabold uppercase tracking-tight text-ink leading-tight"
                >
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-1 text-[15px] text-muted">{subtitle}</p>
                ) : null}
                {headerExtra ? <div className="mt-3">{headerExtra}</div> : null}
              </div>
              <IconButton
                label="Close dialog"
                onClick={() => {
                  if (!disableClose) onClose()
                }}
                disabled={disableClose}
              >
                <X size={20} />
              </IconButton>
            </div>
            <div className="overflow-y-auto overscroll-contain p-4 sm:p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
