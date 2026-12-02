import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import {
  Button,
  ButtonLink,
  EmptyState,
  ProfileHeader,
  StatusMessage,
  Text,
  Toast,
  type ToastProps,
} from '../../ui'
import { ItemsGrid, LoadBoundary, ShelvesGrid } from '../shared'
import { ShelfCreate } from '../ShelfCreate'
export function ProfilePage() {
  const api = useApi()
  const { user } = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const view = params.get('tab') === 'items' ? 'items' : 'shelves'
  const setView = (tab: 'shelves' | 'items') =>
    setParams({ tab }, { replace: true })
  const state = useLoad(`profile-${user!.id}`, async () => ({
    shelves: await api.getShelves(user!.id),
    items: (await api.getItems()).filter((item) => item.ownerId === user!.id),
  }))
  const { message, toast } =
    (location.state as { message?: string; toast?: ToastProps } | null) ?? {}
  return (
    <LoadBoundary state={state}>
      {({ shelves, items }) => (
        <div className="stack">
          {message && <StatusMessage>{message}</StatusMessage>}
          {toast && <Toast key={location.key} {...toast} />}
          <ProfileHeader
            user={user!}
            shelfCount={shelves.length}
            itemCount={items.length}
            action={
              <ButtonLink to="/profile/edit" variant="secondary">
                Edit profile
              </ButtonLink>
            }
          />
          <section
            className="panel profile-content stack"
            aria-label="Profile collection"
          >
            <div className="profile-collection-controls row">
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
                <ShelfCreate
                  onCreated={(shelf) => navigate(`/shelves/${shelf.id}`)}
                />
              ) : (
                <ButtonLink to="/profile/items/add" variant="ghost">
                  + Add new item
                </ButtonLink>
              )}
            </div>
            {view === 'shelves' ? (
              shelves.length ? (
                <ShelvesGrid shelves={shelves} items={items} />
              ) : (
                <EmptyState
                  title="Your collection starts here"
                  description="Create a shelf to make room for your first find."
                />
              )
            ) : items.length ? (
              <ItemsGrid items={items} users={[user!]} visual />
            ) : (
              <EmptyState
                title="Your first find is waiting"
                description="Add an item to one of your shelves."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => setView('shelves')}
                  >
                    View shelves
                  </Button>
                }
              />
            )}
          </section>
          <Text variant="caption" muted>
            Every object has a story. Give yours a place.
          </Text>
        </div>
      )}
    </LoadBoundary>
  )
}
