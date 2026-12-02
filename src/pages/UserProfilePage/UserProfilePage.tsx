import { useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { useApi, useSession, useToast } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import { useProfileView } from '../../app/useProfileView'
import type { User } from '../../domain/types'
import { Button, ProfileHeader } from '../../ui'
import { ProfileCollection } from '../ProfileCollection'
import { LoadBoundary, NotFound } from '../shared'
export function UserProfilePage() {
  const { userId = '' } = useParams()
  const api = useApi()
  const { user: me } = useSession()
  const showToast = useToast()
  const [busy, setBusy] = useState(false)
  const { search } = useLocation()
  const { view, setView } = useProfileView()
  const state = useLoad(`user-${userId}-${me?.id}`, async () => {
    const user = await api.getUser(userId)
    if (!user) return null
    const [shelves, items, followers, following, isFollowing] = await Promise.all([
      api.getShelves(userId),
      api.getItems(),
      api.getFollowers(userId),
      api.getFollowing(userId),
      api.isFollowing(userId),
    ])
    return {
      user,
      shelves,
      items: items.filter((item) => item.ownerId === userId),
      followers,
      following,
      isFollowing,
    }
  })

  if (userId === me?.id) return <Navigate to={`/profile${search}`} replace />

  async function follow(profile: User, active: boolean) {
    if (busy) return
    setBusy(true)
    try {
      await api.setFollowing(profile.id, active)
      state.reload()
      showToast(
        active ? `Following ${profile.name}.` : `Unfollowed ${profile.name}.`,
        'success',
      )
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Could not update your subscription.',
        'error',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <LoadBoundary state={state}>
      {(data) => {
        if (!data) return <NotFound title="Collector not found" />
        const { user, shelves, items, followers, following, isFollowing } = data
        return (
          <div className="stack">
            <ProfileHeader
              user={{ ...user, followerCount: followers.length }}
              shelfCount={shelves.length}
              itemCount={items.length}
              action={
                <Button
                  variant={isFollowing ? 'secondary' : 'primary'}
                  disabled={busy}
                  aria-pressed={isFollowing}
                  title={isFollowing ? 'Unfollow' : 'Follow'}
                  onClick={() => void follow(user, !isFollowing)}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>
              }
            />
            <ProfileCollection
              profile={user}
              viewerId={me!.id}
              shelves={shelves}
              items={items}
              followers={followers}
              following={following}
              view={view}
              onViewChange={setView}
            />
          </div>
        )
      }}
    </LoadBoundary>
  )
}
