import { useRef } from 'react'
import type { ReactNode, Ref } from 'react'
import { useApi } from '../app/providers/contexts'
import { useLoad } from '../app/useLoad'
import type { ProfileView } from '../app/useProfileView'
import type { Item, Shelf, User } from '../domain/types'
import type { CollectorSummary } from '../services/types'
import { Button, ButtonLink, CollectorCard, EmptyState } from '../ui'
import type { CollectorFollowAction } from '../ui/CollectorCard/CollectorCard'
import type { ItemCardActions } from '../ui/ItemCard/ItemCard'
import { ItemsGrid, LoadBoundary, ShelvesGrid } from './shared'

export function ProfileCollection({
  profile,
  viewerId,
  shelves,
  items,
  saved,
  followers,
  following,
  view,
  onViewChange,
  action,
  itemsTabRef,
  actionsForItem,
  followForCollector,
}: {
  profile: User
  viewerId: string
  shelves: Shelf[]
  items: Item[]
  saved?: { items: Item[]; users: User[] }
  followers: CollectorSummary[]
  following: CollectorSummary[]
  view: ProfileView
  onViewChange: (view: ProfileView) => void
  action?: ReactNode
  itemsTabRef?: Ref<HTMLButtonElement>
  actionsForItem?: (item: Item) => ItemCardActions | undefined
  followForCollector: (
    collector: CollectorSummary,
    onUnfollowed?: () => void,
  ) => CollectorFollowAction | undefined
}) {
  const followingTab = useRef<HTMLButtonElement>(null)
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
    { id: 'followers', label: 'Followers', count: followers.length },
    { id: 'following', label: 'Following', count: following.length },
  ]

  return (
    <section
      className="panel profile-content stack"
      aria-label="Profile collection"
    >
      <div className="profile-collection-controls row">
        <div
          className="profile-collection-tabs row"
          role="group"
          aria-label="Profile collection view"
        >
          {views.map(({ id, label, count }) => (
            <Button
              key={id}
              ref={
                id === 'items'
                  ? itemsTabRef
                  : id === 'following'
                    ? followingTab
                    : undefined
              }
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
          <ProfileItems
            items={items}
            profile={profile}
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
          <ItemsGrid
            items={savedCollection.items}
            users={savedCollection.users}
            savedIds={savedCollection.items.map((item) => item.id)}
            visual
          />
        ) : (
          <EmptyState
            title="Save your first find"
            description="Open an item in Search and select Save."
            action={<ButtonLink to="/explore">Go to Search</ButtonLink>}
          />
        ))}
      {(view === 'followers' || view === 'following') && (
        <ProfileConnections
          collectors={view === 'followers' ? followers : following}
          view={view}
          viewerId={viewerId}
          isOwnProfile={isOwnProfile}
          followForCollector={followForCollector}
          onUnfollow={
            isOwnProfile && view === 'following'
              ? () => followingTab.current?.focus()
              : undefined
          }
        />
      )}
    </section>
  )
}

function ProfileItems({
  items,
  profile,
  actionsForItem,
}: {
  items: Item[]
  profile: User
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
          items={items}
          users={[profile]}
          visual
          actionsForItem={actionsForItem}
          detailsForItem={(item) => ({ counts: counts[item.id] })}
        />
      )}
    </LoadBoundary>
  )
}

function ProfileConnections({
  collectors,
  view,
  viewerId,
  isOwnProfile,
  followForCollector,
  onUnfollow,
}: {
  collectors: CollectorSummary[]
  view: 'followers' | 'following'
  viewerId: string
  isOwnProfile: boolean
  followForCollector: (
    collector: CollectorSummary,
    onUnfollowed?: () => void,
  ) => CollectorFollowAction | undefined
  onUnfollow?: () => void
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
      {collectors.map((collector) => {
        const { id, name, avatarUrl } = collector
        return (
          <li key={id}>
            <CollectorCard
              name={name}
              avatarUrl={avatarUrl}
              to={id === viewerId ? '/profile' : `/users/${encodeURIComponent(id)}`}
              follow={followForCollector(collector, onUnfollow)}
            />
          </li>
        )
      })}
    </ul>
  )
}
