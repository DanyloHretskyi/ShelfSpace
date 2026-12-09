import { useState } from 'react'
import type { ReactNode, Ref } from 'react'
import { useApi } from '../app/providers/contexts'
import { useLoad } from '../app/useLoad'
import type { ProfileView } from '../app/useProfileView'
import type { Item, Shelf, User } from '../domain/types'
import { Button, ButtonLink, EmptyState, Text } from '../ui'
import type { ItemCardActions } from '../ui/ItemCard/ItemCard'
import { SortMenu } from '../ui/SortMenu/SortMenu'
import type { SortOrder } from '../ui/SortSelect/sortLabels'
import { itemOrders, shelfOrders, sortItems, sortShelves } from './contentSort'
import { ItemsGrid, LoadBoundary, ShelvesGrid } from './shared'

const sectionTitles: Record<ProfileView, string> = {
  shelves: 'Shelves',
  items: 'Items',
  saved: 'Saved items',
}

export function ProfileCollection({
  profile,
  viewerId,
  shelves,
  items,
  saved,
  view,
  onViewChange,
  action,
  tabRefs,
  actionsForItem,
  onDeleteShelf,
}: {
  profile: User
  viewerId: string
  shelves: Shelf[]
  items: Item[]
  saved?: { items: Item[]; users: User[] }
  view: ProfileView
  onViewChange: (view: ProfileView) => void
  action?: ReactNode
  tabRefs?: Partial<Record<ProfileView, Ref<HTMLButtonElement>>>
  actionsForItem?: (item: Item) => ItemCardActions | undefined
  onDeleteShelf?: (shelf: Shelf) => void
}) {
  const [sortOrders, setSortOrders] = useState<Record<ProfileView, SortOrder>>({
    shelves: shelfOrders[0],
    items: itemOrders[0],
    saved: itemOrders[0],
  })
  const isOwnProfile = profile.id === viewerId
  const savedCollection = isOwnProfile ? saved : undefined
  const views: { id: ProfileView; label: string; count: number }[] = [
    { id: 'shelves', label: 'Shelves', count: shelves.length },
    { id: 'items', label: 'Items', count: items.length },
    ...(savedCollection
      ? [
          {
            id: 'saved' as const,
            label: 'Saved',
            count: savedCollection.items.length,
          },
        ]
      : []),
  ]
  return (
    <div className="stack-small">
      <div
        className="profile-collection-tabs"
        role="group"
        aria-label="Profile collection view"
      >
        {views.map(({ id, label, count }) => (
          <Button
            key={id}
            ref={tabRefs?.[id]}
            variant="ghost"
            aria-pressed={view === id}
            onClick={() => onViewChange(id)}
          >
            {label} · {count}
          </Button>
        ))}
      </div>
      <section className="panel stack-small" aria-label="Profile collection">
        <header className="profile-section-header row">
          <Text variant="h2">{sectionTitles[view]}</Text>
          <SortMenu
            key={view}
            subject={view === 'saved' ? 'saved items' : view}
            orders={view === 'shelves' ? shelfOrders : itemOrders}
            value={sortOrders[view]}
            onChange={(order) => setSortOrders((previous) => ({ ...previous, [view]: order }))}
          />
          {action}
        </header>
        {view === 'shelves' &&
          (shelves.length ? (
            <ShelvesGrid
              shelves={sortShelves(shelves, items, sortOrders.shelves)}
              items={items}
              onDeleteShelf={isOwnProfile ? onDeleteShelf : undefined}
            />
          ) : isOwnProfile ? (
            <EmptyState
              title="Your collection starts here"
              description="Create a shelf to make room for your first find."
            />
          ) : (
            <EmptyState
              title="A collection in the making"
              description="This collector has no shelves yet."
            />
          ))}
        {view === 'items' &&
          (items.length ? (
            <ProfileItems
              items={items}
              users={[profile]}
              sortOrder={sortOrders.items}
              actionsForItem={actionsForItem}
            />
          ) : isOwnProfile ? (
            <EmptyState
              title="Your first find is waiting"
              description="Add an item to one of your shelves."
              action={
                <Button variant="secondary" onClick={() => onViewChange('shelves')}>
                  View shelves
                </Button>
              }
            />
          ) : (
            <EmptyState
              title="No items yet"
              description="This collector's finds will appear here."
            />
          ))}
        {view === 'saved' &&
          savedCollection &&
          (savedCollection.items.length ? (
            <ProfileItems
              items={savedCollection.items}
              users={savedCollection.users}
              sortOrder={sortOrders.saved}
              saved
            />
          ) : (
            <EmptyState
              title="Save your first find"
              description="Open an item in Search and select Save."
              action={<ButtonLink to="/explore">Go to Search</ButtonLink>}
            />
          ))}
      </section>
    </div>
  )
}

function ProfileItems({
  items,
  users,
  sortOrder,
  saved = false,
  actionsForItem,
}: {
  items: Item[]
  users: User[]
  sortOrder: SortOrder
  saved?: boolean
  actionsForItem?: (item: Item) => ItemCardActions | undefined
}) {
  const api = useApi()
  const itemIds = items.map(({ id }) => id)
  const state = useLoad(`profile-item-counts-${itemIds.join(',')}`, () =>
    api.getItemCounts(itemIds),
  )
  return (
    <LoadBoundary state={state}>
      {(counts) => (
        <ItemsGrid
          items={sortItems(items, sortOrder)}
          users={users}
          visual
          savedIds={saved ? itemIds : undefined}
          actionsForItem={actionsForItem}
          detailsForItem={(item) => ({ counts: counts[item.id] })}
        />
      )}
    </LoadBoundary>
  )
}
