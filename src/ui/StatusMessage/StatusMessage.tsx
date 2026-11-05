import type { ReactNode } from 'react'
export function StatusMessage({
  tone = 'success',
  children,
}: {
  tone?: 'success' | 'error' | 'warning'
  children: ReactNode
}) {
  return (
    <div
      className={`status status-${tone}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <span aria-hidden="true">
        {tone === 'success' ? '✓' : tone === 'error' ? '!' : '△'}
      </span>
      <div>{children}</div>
    </div>
  )
}
