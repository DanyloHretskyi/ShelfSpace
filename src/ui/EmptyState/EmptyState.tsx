import type { ReactNode } from 'react'
import { Text } from '../Text/Text'
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="empty">
      <span className="empty-icon" aria-hidden="true">
        ▤
      </span>
      <Text variant="h2">{title}</Text>
      <Text muted>{description}</Text>
      {action}
    </div>
  )
}
