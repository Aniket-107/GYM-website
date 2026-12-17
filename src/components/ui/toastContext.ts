import { createContext } from 'react'

export type ToastTone = 'default' | 'success' | 'error'

export interface ShowToastOptions {
  title: string
  description?: string
  tone?: ToastTone
  undoLabel?: string
  onUndo?: () => void | Promise<void>
  durationMs?: number
}

export interface ToastContextValue {
  showToast: (options: ShowToastOptions) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
