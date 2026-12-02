import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { Toast, type ToastProps } from '../../ui'
import { ToastContext } from './contexts'

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastProps>()
  const showToast = useCallback((message: string, tone: ToastProps['tone']) => {
    setToast({ message, tone, expiresAt: Date.now() + 3000 })
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && <Toast {...toast} />}
    </ToastContext.Provider>
  )
}
