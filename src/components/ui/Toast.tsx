import { useCallback, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { ToastContext, type ShowToastOptions } from './toastContext'

interface ToastItem extends ShowToastOptions {
  id: string
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timersRef = useRef<Map<string, number>>(new Map())
  const counterRef = useRef(0)

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (options: ShowToastOptions) => {
      counterRef.current += 1
      const id = `toast-${Date.now()}-${counterRef.current}`
      const duration = options.durationMs ?? (options.onUndo ? 7000 : 4500)

      setToasts((prev) => [...prev.slice(-2), { ...options, id }])

      const timer = window.setTimeout(() => {
        dismiss(id)
      }, duration)
      timersRef.current.set(id, timer)
    },
    [dismiss]
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-[calc(72px+env(safe-area-inset-bottom))] right-3 left-3 sm:right-4 sm:left-auto sm:w-[400px] lg:bottom-5 z-[70] flex flex-col gap-2.5 pointer-events-none no-print"
      >
        <AnimatePresence>
          {toasts.map((toast) => {
            const Icon =
              toast.tone === 'success'
                ? CheckCircle2
                : toast.tone === 'error'
                  ? AlertCircle
                  : Info
            const accentClass =
              toast.tone === 'error'
                ? 'border-l-4 border-l-brand'
                : toast.tone === 'success'
                  ? 'border-l-4 border-l-[#16a34a]'
                  : 'border-l-4 border-l-ink'

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.16 }}
                className={cn(
                  'pointer-events-auto bg-ink text-white border-2 border-ink shadow-card px-4 py-3 flex items-start gap-3',
                  accentClass
                )}
              >
                <Icon
                  size={20}
                  className={cn(
                    'mt-0.5 shrink-0',
                    toast.tone === 'error'
                      ? 'text-brand-light'
                      : toast.tone === 'success'
                        ? 'text-[#4ade80]'
                        : 'text-white'
                  )}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-base font-bold leading-snug">{toast.title}</p>
                  {toast.description ? (
                    <p className="mt-0.5 text-[14px] text-white/80 leading-snug">
                      {toast.description}
                    </p>
                  ) : null}
                  {toast.onUndo ? (
                    <button
                      type="button"
                      onClick={() => {
                        void toast.onUndo?.()
                        dismiss(toast.id)
                      }}
                      className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 border border-white/40 bg-white/10 px-3 py-1.5 text-[14px] font-bold text-white hover:bg-white/20 cursor-pointer"
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>{toast.undoLabel ?? 'Undo'}</span>
                    </button>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="inline-flex h-[44px] w-[44px] -mr-2 -mt-1 shrink-0 items-center justify-center text-white/75 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}
