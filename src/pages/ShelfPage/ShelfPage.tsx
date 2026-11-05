import { Link, useLocation, useParams } from 'react-router-dom'
import { useState } from 'react'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import {
  Button,
  ButtonLink,
  EmptyState,
  ItemCard,
  ItemOrderControls,
  StatusMessage,
  Text,
} from '../../ui'
import { LoadBoundary, NotFound, PageHeading } from '../shared'
export function ShelfPage() {
  const { shelfId = '' } = useParams()
  const api = useApi()
  const { user } = useSession()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editingShelfId, setEditingShelfId] = useState<string | null>(null)
  const editing = editingShelfId === shelfId
  const state = useLoad(`shelf-${shelfId}-${location.key}`, async () => {
    const shelf = await api.getShelf(shelfId)
    return {
      shelf,
      items: shelf ? await api.getItems(shelfId) : [],
      owner: shelf ? await api.getUser(shelf.ownerId) : undefined,
      positions: shelf ? await api.getPositions(shelfId) : [],
    }
  })
  const notice = location.state as {
    outcome?: 'cancel' | 'success' | 'updated'
    itemName?: string
  } | null
  async function move(itemId: string, direction: 'up' | 'down') {
    if (!editing || busy) return
    setBusy(true)
    setError('')
    try {
      await api.moveItem(itemId, direction)
      setMessage(`Item moved ${direction}.`)
      state.reload()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reorder this item.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <LoadBoundary state={state}>
      {({ shelf, items, owner, positions }) =>
        !shelf ? (
          <NotFound title="Shelf not found" />
        ) : (
          <div className="stack">
            <div>
              <Link
                to={
                  shelf.ownerId === user?.id
                    ? '/profile?tab=shelves'
                    : `/users/${shelf.ownerId}?tab=shelves`
                }
              >
                ← Back to profile
              </Link>
            </div>
            <PageHeading
              title={shelf.title}
              description={shelf.description}
              eyebrow={`Items: ${items.length}`}
              action={
                shelf.ownerId === user?.id && (
                  <div className="row">
                    <Button
                      variant="secondary"
                      disabled={busy}
                      aria-pressed={editing}
                      onClick={() =>
                        setEditingShelfId(editing ? null : shelfId)
                      }
                    >
                      {editing ? 'Done editing' : 'Edit shelf'}
                    </Button>
                    <ButtonLink to={`/shelves/${shelfId}/add`}>
                      + Add item
                    </ButtonLink>
                  </div>
                )
              }
            />
            {notice?.outcome && (
              <StatusMessage
                tone={notice.outcome === 'cancel' ? 'warning' : 'success'}
              >
                {notice.outcome === 'updated'
                  ? `Item “${notice.itemName}” updated.`
                  : notice.outcome === 'success'
                    ? `Item “${notice.itemName}” added to the shelf.`
                    : 'Changes canceled. No item was saved.'}
              </StatusMessage>
            )}
            {message && <StatusMessage>{message}</StatusMessage>}
            {error && <StatusMessage tone="error">{error}</StatusMessage>}
            {editing && (
              <Text variant="caption" muted>
                Use the arrows to change display order. Changes are saved as you
                move items.
              </Text>
            )}
            <Text muted>
              Collection:{' '}
              <Link
                to={
                  shelf.ownerId === user?.id
                    ? '/profile'
                    : `/users/${shelf.ownerId}`
                }
              >
                {owner?.name ?? 'Collector'}
              </Link>
            </Text>
            {items.length ? (
              <div className="grid visual-grid">
                {items.map((item, index) => (
                  <div key={item.id} className="stack-small">
                    <ItemCard
                      item={item}
                      ownerName={owner?.name ?? 'Collector'}
                      visual
                    />
                    {shelf.ownerId === user?.id && editing && (
                      <>
                        <Text variant="caption" muted>
                          {positions.find(
                            (position) => position.id === item.positionId,
                          )?.code ?? 'No position'}
                        </Text>
                        <ItemOrderControls
                          itemId={item.id}
                          name={item.name}
                          first={index === 0}
                          last={index === items.length - 1}
                          busy={busy}
                          onMove={(direction) => void move(item.id, direction)}
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="Your collection starts here"
                description="This shelf has no items yet."
                action={
                  shelf.ownerId === user?.id && (
                    <ButtonLink to={`/shelves/${shelfId}/add`}>
                      Add your first item
                    </ButtonLink>
                  )
                }
              />
            )}
          </div>
        )
      }
    </LoadBoundary>
  )
}
