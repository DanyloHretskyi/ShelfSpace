import { useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import type { Item } from '../../domain/types'
import {
  Button,
  ButtonLink,
  EmptyState,
  ProfileHeader,
  Text,
} from '../../ui'
import { DeleteItemDialog } from '../DeleteItemDialog'
import { ItemsGrid, LoadBoundary, ShelvesGrid } from '../shared'
import { ShelfCreate } from '../ShelfCreate'
export function ProfilePage() {
  const api = useApi()
  const { user } = useSession()
  const navigate = useNavigate()
  const [deleteTarget, setDeleteTarget] = useState<Item>()
  const itemsTabButton = useRef<HTMLButtonElement>(null)
  const [params, setParams] = useSearchParams()
  const view = params.get('tab') === 'items' ? 'items' : 'shelves'
  const setView = (tab: 'shelves' | 'items') =>
    setParams({ tab }, { replace: true })
  const state = useLoad(`profile-${user!.id}`, async () => ({
    shelves: await api.getShelves(user!.id),
    items: (await api.getItems()).filter((item) => item.ownerId === user!.id),
  }))
  return (
    <LoadBoundary state={state}>
      {({ shelves, items }) => (
        <div className="stack">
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
                  ref={itemsTabButton}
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
              <ItemsGrid
                items={items}
                users={[user!]}
                visual
                actionsForItem={(item) => ({
                  editTo: `/items/${item.id}/edit?from=profile`,
                  onDelete: () => setDeleteTarget(item),
                })}
              />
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
          {view === 'items' &&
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
