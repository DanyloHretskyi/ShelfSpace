import type { ReactNode, Ref } from 'react'
import { useApi } from '../app/providers/contexts'
import { useLoad } from '../app/useLoad'
import type { Item, Shelf, User } from '../domain/types'
import type { CollectorSummary } from '../services/types'
import { Button, ButtonLink, CollectorCard, EmptyState, Text } from '../ui'
import type { CollectorFollowAction } from '../ui/CollectorCard/CollectorCard'
import type { ItemCardActions } from '../ui/ItemCard/ItemCard'
import { ItemsGrid, LoadBoundary, ShelvesGrid } from './shared'
import type { ProfileConnectionView, ProfileContentView } from './useProfileContent'

const sectionTitles: Record<ProfileContentView, string> = {
  shelves: 'Your shelves',
  items: 'Your items',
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
  itemsTabRef,
  actionsForItem,
}: {
  profile: User
  viewerId: string
  shelves: Shelf[]
  items: Item[]
  saved?: { items: Item[]; users: User[] }
  view: ProfileContentView
  onViewChange: (view: ProfileContentView) => void
  action?: ReactNode
  itemsTabRef?: Ref<HTMLButtonElement>
  actionsForItem?: (item: Item) => ItemCardActions | undefined
}) {
  const isOwnProfile = profile.id === viewerId
  const savedCollection = isOwnProfile ? saved : undefined
  const sectionTitle = isOwnProfile ? sectionTitles[view] : view === 'items' ? 'Items' : 'Shelves'
  const views: { id: ProfileContentView; label: string; count: number }[] = [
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
            ref={id === 'items' ? itemsTabRef : undefined}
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
          <Text variant="h2">{sectionTitle}</Text>
          {action}
        </header>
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
      </section>
    </div>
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

export function ProfileSocialStats({
  followerCount,
  followingCount,
  view,
  onToggle,
  followingButtonRef,
}: {
  followerCount: number
  followingCount: number
  view: ProfileConnectionView | null
  onToggle: (view: ProfileConnectionView) => void
  followingButtonRef?: Ref<HTMLButtonElement>
}) {
  return (
    <div className="profile-social-stats">
      <Button
        variant="ghost"
        aria-expanded={view === 'followers'}
        onClick={() => onToggle('followers')}
      >
        {followerCount} {followerCount === 1 ? 'follower' : 'followers'}
      </Button>
      <span aria-hidden="true">·</span>
      <Button
        ref={followingButtonRef}
        variant="ghost"
        aria-expanded={view === 'following'}
        onClick={() => onToggle('following')}
      >
        {followingCount} following
      </Button>
    </div>
  )
}

export function ProfileConnections({
  collectors,
  view,
  viewerId,
  isOwnProfile,
  followForCollector,
  onUnfollow,
}: {
  collectors: CollectorSummary[]
  view: ProfileConnectionView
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
