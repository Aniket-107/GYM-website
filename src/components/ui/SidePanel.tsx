import { useId, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useFocusTrap } from '../../lib/useFocusTrap'
import { IconButton } from './IconButton'

export interface SidePanelProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
  disableClose?: boolean
  widthClass?: string
}

export function SidePanel({
  open,
  onClose,
  title,
  subtitle,
  children,
  disableClose = false,
  widthClass = 'max-w-md',
}: SidePanelProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  useFocusTrap(panelRef, open, onClose, !disableClose)

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-black/60"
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
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={cn(
              'relative z-10 h-[100dvh] w-full bg-white border-l-0 sm:border-l-2 border-ink flex flex-col outline-none pb-[env(safe-area-inset-bottom)]',
              widthClass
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
              </div>
              <IconButton
                label="Close panel"
                onClick={() => {
                  if (!disableClose) onClose()
                }}
                disabled={disableClose}
              >
                <X size={20} />
              </IconButton>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
