import { useEffect, useState } from 'react'

export interface ToastProps {
  message: string
  tone: 'neutral' | 'success' | 'error'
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
    <div
      className={`toast toast-${tone}`}
      role="status"
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
    >
      {visibleUntil === expiresAt && (
        <span key={expiresAt} className="toast-message">
          {message}
        </span>
      )}
    </div>
  )
}
