import { Navigate, useLocation, useParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useFollowCollector } from '../../app/useFollowCollector'
import { useLoad } from '../../app/useLoad'
import { useProfileView } from '../../app/useProfileView'
import { Button, ConfirmationDialog, ProfileHeader } from '../../ui'
import { ProfileCollection, ProfileConnections, ProfileSocialStats } from '../ProfileCollection'
import { LoadBoundary, NotFound } from '../shared'
import { useProfileContent } from '../useProfileContent'
export function UserProfilePage() {
  const { userId = '' } = useParams()
  const api = useApi()
  const { user: me } = useSession()
  const { search } = useLocation()
  const { view, setView } = useProfileView()
  const { contentView, connectionView, toggleConnections } = useProfileContent(view, setView)
  const state = useLoad(`user-${userId}-${me?.id}`, async () => {
    const user = await api.getUser(userId)
    if (!user) return null
    const [shelves, items, followers, following, myFollowing] = await Promise.all([
      api.getShelves(userId),
      api.getItems(),
      api.getFollowers(userId),
      api.getFollowing(userId),
      api.getFollowing(me!.id),
    ])
    return {
      user,
      shelves,
      items: items.filter((item) => item.ownerId === userId),
      followers,
      following,
      followedIds: new Set(myFollowing.map(({ id }) => id)),
    }
  })
  const { getFollowAction, unfollowConfirmation } = useFollowCollector(state.reload)

  if (userId === me?.id) return <Navigate to={`/profile${search}`} replace />

  return (
    <LoadBoundary state={state}>
      {(data) => {
        if (!data) return <NotFound title="Collector not found" />
        const { user, shelves, items, followers, following, followedIds } = data
        const follow = getFollowAction(user, followedIds.has(user.id))
        return (
          <div className="stack">
            <ProfileHeader
              user={{ ...user, followerCount: followers.length }}
              shelfCount={shelves.length}
              itemCount={items.length}
              stats={
                <ProfileSocialStats
                  followerCount={followers.length}
                  followingCount={following.length}
                  view={connectionView}
                  onToggle={toggleConnections}
                />
              }
              action={
                follow && (
                  <Button
                    variant={follow.following ? 'secondary' : 'primary'}
                    disabled={follow.busy}
                    aria-pressed={follow.following}
                    title={follow.following ? 'Unfollow' : 'Follow'}
                    onClick={follow.onToggle}
                  >
                    {follow.following ? 'Following' : 'Follow'}
                  </Button>
                )
              }
            />
            {unfollowConfirmation && <ConfirmationDialog {...unfollowConfirmation} />}
            {connectionView && (
              <div className="panel">
                <ProfileConnections
                  collectors={data[connectionView]}
                  view={connectionView}
                  viewerId={me!.id}
                  isOwnProfile={false}
                  followForCollector={(collector) =>
                    getFollowAction(collector, followedIds.has(collector.id))
                  }
                />
              </div>
            )}
            <ProfileCollection
              profile={user}
              viewerId={me!.id}
              shelves={shelves}
              items={items}
              view={contentView}
              onViewChange={setView}
            />
          </div>
        )
      }}
    </LoadBoundary>
  )
}
