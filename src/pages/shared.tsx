import type { ReactNode } from 'react'
import type { Item, Shelf, User } from '../domain/types'
import type { ItemCardActions, ItemCardProps } from '../ui/ItemCard/ItemCard'
import {
  Button,
  ButtonLink,
  EmptyState,
  ItemCard,
  ShelfCard,
  Spinner,
  StatusMessage,
  Text,
} from '../ui'
export function PageHeading({
  title,
  description,
  eyebrow,
  action,
}: {
  title: string
  description?: string
  eyebrow?: string
  action?: ReactNode
}) {
  return (
    <header className="page-heading">
      <div className="stack-small">
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <Text variant="h1">{title}</Text>
        {description && <Text muted>{description}</Text>}
      </div>
      {action}
    </header>
  )
}
export function LoadBoundary<T>({
  state,
  children,
}: {
  state: { data?: T; loading: boolean; error: string; reload: () => void }
  children: (data: T) => ReactNode
}) {
  if (state.loading) return <Spinner />
  if (state.error)
    return (
      <div className="stack">
        <StatusMessage tone="error">{state.error}</StatusMessage>
        <Button variant="secondary" onClick={state.reload}>
          Try again
        </Button>
      </div>
    )
  return state.data !== undefined ? <>{children(state.data)}</> : null
}
export function NotFound({ title = 'Page not found' }: { title?: string }) {
  return (
    <EmptyState
      title={title}
      description="Check the link or return to Search."
      action={<ButtonLink to="/explore">Go to Search</ButtonLink>}
    />
  )
}
export function ItemsGrid({
  items,
  users,
  savedIds = [],
  visual = false,
  className = '',
  actionsForItem,
  detailsForItem,
}: {
  items: Item[]
  users: User[]
  savedIds?: string[]
  visual?: boolean
  className?: string
  actionsForItem?: (item: Item) => ItemCardActions | undefined
  detailsForItem?: (item: Item) => Pick<ItemCardProps, 'saved' | 'counts' | 'bookmark'>
}) {
  return (
    <div className={['grid', visual && 'visual-grid item-grid', className].filter(Boolean).join(' ')}>
      {items.map((item) => (
        <ItemCard
          key={item.id}
          item={item}
          ownerName={
            users.find((u) => u.id === item.ownerId)?.name ?? 'Collector'
          }
          saved={savedIds.includes(item.id)}
          visual={visual}
          actions={actionsForItem?.(item)}
          {...detailsForItem?.(item)}
        />
      ))}
    </div>
  )
}
export function ShelvesGrid({
  shelves,
  items,
  searchResults = false,
}: {
  shelves: Shelf[]
  items: Item[]
  searchResults?: boolean
}) {
  return (
    <div className={searchResults ? 'grid search-shelf-grid' : 'grid visual-grid'}>
      {shelves.map((shelf) => (
        <ShelfCard
          key={shelf.id}
          shelf={shelf}
          itemCount={items.filter((i) => i.shelfId === shelf.id).length}
          visual
        />
      ))}
    </div>
  )
}
