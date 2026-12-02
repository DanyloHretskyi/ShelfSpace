import type { ReactNode, Ref } from 'react'
import type { ProfileView } from '../app/useProfileView'
import type { Item, Shelf, User } from '../domain/types'
import type { CollectorSummary } from '../services/types'
import { Button, ButtonLink, EmptyState, ProfilePreview } from '../ui'
import type { ItemCardActions } from '../ui/ItemCard/ItemCard'
import { ItemsGrid, ShelvesGrid } from './shared'

export function ProfileCollection({
  profile,
  viewerId,
  shelves,
  items,
  followers,
  following,
  view,
  onViewChange,
  action,
  itemsTabRef,
  actionsForItem,
}: {
  profile: User
  viewerId: string
  shelves: Shelf[]
  items: Item[]
  followers: CollectorSummary[]
  following: CollectorSummary[]
  view: ProfileView
  onViewChange: (view: ProfileView) => void
  action?: ReactNode
  itemsTabRef?: Ref<HTMLButtonElement>
  actionsForItem?: (item: Item) => ItemCardActions | undefined
}) {
  const isOwnProfile = profile.id === viewerId
  const views = [
    { id: 'shelves', label: 'Shelves', count: shelves.length },
    { id: 'items', label: 'Items', count: items.length },
    { id: 'followers', label: 'Followers', count: followers.length },
    { id: 'following', label: 'Following', count: following.length },
  ] as const

  return (
    <section
      className="panel profile-content stack"
      aria-label="Profile collection"
    >
      <div className="profile-collection-controls row">
        <div className="row" role="group" aria-label="Profile collection view">
          {views.map(({ id, label, count }) => (
            <Button
              key={id}
              ref={id === 'items' ? itemsTabRef : undefined}
              variant="ghost"
              aria-pressed={view === id}
              onClick={() => onViewChange(id)}
            >
              {label} · {count}
            </Button>
          ))}
        </div>
        {action}
      </div>
      {view === 'shelves' &&
        (shelves.length ? (
          <ShelvesGrid shelves={shelves} items={items} />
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
          <ItemsGrid
            items={items}
            users={[profile]}
            visual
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
      {(view === 'followers' || view === 'following') && (
        <ProfileConnections
          collectors={view === 'followers' ? followers : following}
          view={view}
          viewerId={viewerId}
          isOwnProfile={isOwnProfile}
        />
      )}
    </section>
  )
}

function ProfileConnections({
  collectors,
  view,
  viewerId,
  isOwnProfile,
}: {
  collectors: CollectorSummary[]
  view: 'followers' | 'following'
  viewerId: string
  isOwnProfile: boolean
}) {
  if (!collectors.length)
    return (
      <EmptyState
        variant="compact"
        title={
          view === 'followers' ? 'No followers yet' : 'Not following anyone yet'
        }
        action={
          isOwnProfile && view === 'following' && (
            <ButtonLink to="/explore" variant="secondary">
              Find collectors
            </ButtonLink>
          )
        }
      />
    )

  return (
    <ul
      className="grid profile-connections"
      role="list"
      aria-label={view === 'followers' ? 'Followers' : 'Following'}
    >
      {collectors.map(({ id, name, avatarUrl }) => (
        <li key={id} className="panel">
          <ProfilePreview
            name={name}
            avatarUrl={avatarUrl}
            to={id === viewerId ? '/profile' : `/users/${encodeURIComponent(id)}`}
          />
        </li>
      ))}
    </ul>
  )
}
