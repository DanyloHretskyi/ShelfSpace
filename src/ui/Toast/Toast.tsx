import { useEffect, useState } from 'react'

export interface ToastProps {
  message: string
  tone: 'neutral' | 'success'
  expiresAt: number
}

export function Toast({ message, tone, expiresAt }: ToastProps) {
  const [visibleUntil, setVisibleUntil] = useState<number>()
  useEffect(() => {
    const remaining = expiresAt - Date.now()
    if (remaining <= 0) return
    setVisibleUntil(expiresAt)
    const timer = window.setTimeout(() => setVisibleUntil(undefined), remaining)
    return () => window.clearTimeout(timer)
  }, [expiresAt])

  return (
    <div className={`toast toast-${tone}`} role="status" aria-atomic="true">
      {visibleUntil === expiresAt && (
        <span className="toast-message">{message}</span>
      )}
    </div>
  )
}
