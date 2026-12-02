import type { ReactNode } from 'react'
import { Text } from '../Text/Text'
export function EmptyState({
  title,
  description,
  action,
  variant = 'default',
}: {
  title: string
  description?: string
  action?: ReactNode
  variant?: 'default' | 'compact'
}) {
  const compact = variant === 'compact'
  return (
    <div className={compact ? 'empty-compact' : 'empty'}>
      {!compact && (
        <span className="empty-icon" aria-hidden="true">
          ▤
        </span>
      )}
      <Text variant={compact ? 'body' : 'h2'} muted={compact}>
        {title}
      </Text>
      {description && <Text muted>{description}</Text>}
      {action}
    </div>
  )
}
