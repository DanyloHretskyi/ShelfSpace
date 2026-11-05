import { useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import { Button, EmptyState, ProfileHeader, StatusMessage } from '../../ui'
import { ItemsGrid, LoadBoundary, NotFound, ShelvesGrid } from '../shared'
export function UserProfilePage() {
  const { userId = '' } = useParams()
  const api = useApi()
  const { user: me } = useSession()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [params, setParams] = useSearchParams()
  const view = params.get('tab') === 'items' ? 'items' : 'shelves'
  const setView = (tab: 'shelves' | 'items') =>
    setParams({ tab }, { replace: true })
  const state = useLoad(`user-${userId}`, async () => ({
    user: await api.getUser(userId),
    shelves: await api.getShelves(userId),
    items: (await api.getItems()).filter((item) => item.ownerId === userId),
    following: await api.isFollowing(userId),
  }))
  if (userId === me?.id) return <Navigate to="/profile" replace />
  async function follow() {
    setBusy(true)
    setError('')
    try {
      await api.toggleFollow(userId)
      state.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update your follow.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <LoadBoundary state={state}>
      {({ user, shelves, items, following }) =>
        !user ? (
          <NotFound title="Collector not found" />
        ) : (
          <div className="stack">
            <ProfileHeader
              user={user}
              shelfCount={shelves.length}
              itemCount={items.length}
              action={
                <Button
                  variant={following ? 'secondary' : 'primary'}
                  disabled={busy}
                  aria-pressed={following}
                  onClick={follow}
                >
                  {following ? 'Following' : 'Follow'}
                </Button>
              }
            />
            {error && <StatusMessage tone="error">{error}</StatusMessage>}
            <section
              className="panel profile-content stack"
              aria-label="Profile collection"
            >
              <div
                className="row"
                role="group"
                aria-label="Profile collection view"
              >
                <Button
                  variant="ghost"
                  aria-pressed={view === 'shelves'}
                  onClick={() => setView('shelves')}
                >
                  Shelves · {shelves.length}
                </Button>
                <Button
                  variant="ghost"
                  aria-pressed={view === 'items'}
                  onClick={() => setView('items')}
                >
                  Items · {items.length}
                </Button>
              </div>
              {view === 'shelves' ? (
                shelves.length ? (
                  <ShelvesGrid shelves={shelves} items={items} />
                ) : (
                  <EmptyState
                    title="A collection in the making"
                    description="This collector has no shelves yet."
                  />
                )
              ) : items.length ? (
                <ItemsGrid items={items} users={[user]} visual />
              ) : (
                <EmptyState
                  title="No items yet"
                  description="This collector's finds will appear here."
                />
              )}
            </section>
          </div>
        )
      }
    </LoadBoundary>
  )
}
