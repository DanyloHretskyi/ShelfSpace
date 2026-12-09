import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useFollowCollector } from '../../app/useFollowCollector'
import { useLoad } from '../../app/useLoad'
import { useProfileView } from '../../app/useProfileView'
import type { Item, Shelf } from '../../domain/types'
import { ButtonLink, ConfirmationDialog, ProfileHeader, Text } from '../../ui'
import { DeleteItemDialog } from '../DeleteItemDialog'
import { DeleteShelfDialog } from '../DeleteShelfDialog'
import { ProfileCollection } from '../ProfileCollection'
import { ProfileSocialStats } from '../ProfileSocialStats'
import { LoadBoundary } from '../shared'
import { ShelfCreate } from '../ShelfCreate'
export function ProfilePage() {
  const api = useApi()
  const { user } = useSession()
  const profile = user!
  const navigate = useNavigate()
  const [deleteTarget, setDeleteTarget] = useState<Item>()
  const [deleteShelfTarget, setDeleteShelfTarget] = useState<Shelf>()
  const itemsTabButton = useRef<HTMLButtonElement>(null)
  const shelvesTabButton = useRef<HTMLButtonElement>(null)
  const { contentView, setView, connectionView, toggleConnections } = useProfileView(true)

  const state = useLoad(`profile-${profile.id}`, async () => {
    const [shelves, items, followers, following, savedItems] = await Promise.all([
      api.getShelves(profile.id),
      api.getItems(),
      api.getFollowers(profile.id),
      api.getFollowing(profile.id),
      api.getSaved(),
    ])
    const savedOwners = await Promise.all(
      [...new Set(savedItems.map((item) => item.ownerId))].map((id) =>
        id === profile.id ? profile : api.getUser(id),
      ),
    )
    return {
      shelves,
      items: items.filter((item) => item.ownerId === profile.id),
      followers,
      following,
      followedIds: new Set(following.map(({ id }) => id)),
      saved: {
        items: savedItems,
        users: savedOwners.filter((owner) => owner !== undefined),
      },
    }
  })
  const { getFollowAction, unfollowConfirmation } = useFollowCollector(state.reload)
  return (
    <LoadBoundary state={state}>
      {(data) => (
        <div className="stack profile-page">
          <ProfileHeader
            user={{ ...profile, followerCount: data.followers.length }}
            shelfCount={data.shelves.length}
            itemCount={data.items.length}
            stats={
              <ProfileSocialStats
                followers={data.followers}
                following={data.following}
                view={connectionView}
                onToggle={toggleConnections}
                viewerId={profile.id}
                isOwnProfile
                followForCollector={(collector, onUnfollowed) =>
                  getFollowAction(collector, data.followedIds.has(collector.id), onUnfollowed)
                }
              />
            }
            action={
              <ButtonLink to="/profile/edit" variant="secondary">
                Edit profile
              </ButtonLink>
            }
          />
          <ProfileCollection
            profile={profile}
            viewerId={profile.id}
            shelves={data.shelves}
            items={data.items}
            saved={data.saved}
            view={contentView}
            onViewChange={setView}
            tabRefs={{ items: itemsTabButton, shelves: shelvesTabButton }}
            onDeleteShelf={setDeleteShelfTarget}
            actionsForItem={(item) => ({
              editTo: `/items/${item.id}/edit?from=profile`,
              onDelete: () => setDeleteTarget(item),
            })}
            action={
              contentView === 'shelves' ? (
                <ShelfCreate
                  label="+ Create shelf"
                  onCreated={(shelf) => navigate(`/shelves/${shelf.id}`)}
                />
              ) : contentView === 'items' ? (
                <ButtonLink to="/profile/items/add" variant="ghost">
                  + Add item
                </ButtonLink>
              ) : null
            }
          />
          {unfollowConfirmation && <ConfirmationDialog {...unfollowConfirmation} />}
          {contentView === 'shelves' && deleteShelfTarget?.ownerId === profile.id && (
            <DeleteShelfDialog
              shelf={deleteShelfTarget}
              itemCount={data.items.filter((item) => item.shelfId === deleteShelfTarget.id).length}
              onCancel={() => setDeleteShelfTarget(undefined)}
              onDeleted={() => {
                setDeleteShelfTarget(undefined)
                state.reload()
                shelvesTabButton.current?.focus()
              }}
            />
          )}
          {contentView === 'items' &&
            deleteTarget &&
            deleteTarget.ownerId === user?.id && (
              <DeleteItemDialog
                item={deleteTarget}
                onCancel={() => setDeleteTarget(undefined)}
                onDeleted={() => {
                  setDeleteTarget(undefined)
                  state.reload()
                  itemsTabButton.current?.focus()
                }}
              />
            )}
          <Text variant="caption" muted>
            Every object has a story. Give yours a place.
          </Text>
        </div>
      )}
    </LoadBoundary>
  )
}
