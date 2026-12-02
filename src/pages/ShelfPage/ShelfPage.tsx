import { useParams } from 'react-router-dom'
import { useRef, useState } from 'react'
import { useApi, useSession, useToast } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import type { Item } from '../../domain/types'
import {
  Breadcrumbs,
  Button,
  ButtonLink,
  EmptyState,
  ItemCard,
  ItemOrderControls,
  Text,
} from '../../ui'
import { DeleteItemDialog } from '../DeleteItemDialog'
import { LoadBoundary, NotFound, PageHeading } from '../shared'

export function ShelfPage() {
  const { shelfId = '' } = useParams()
  const api = useApi()
  const { user } = useSession()
  const showToast = useToast()
  const [busy, setBusy] = useState(false)
  const [editingShelfId, setEditingShelfId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Item>()
  const editShelfButton = useRef<HTMLButtonElement>(null)
  const editing = editingShelfId === shelfId
  const state = useLoad(`shelf-${shelfId}`, async () => {
    const shelf = await api.getShelf(shelfId)
    return {
      shelf,
      items: shelf ? await api.getItems(shelfId) : [],
      owner: shelf ? await api.getUser(shelf.ownerId) : undefined,
      positions: shelf ? await api.getPositions(shelfId) : [],
    }
  })
  async function move(itemId: string, direction: 'up' | 'down') {
    if (!editing || busy) return
    setBusy(true)
    try {
      await api.moveItem(itemId, direction)
      showToast(`Item moved ${direction}.`, 'success')
      state.reload()
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Could not reorder this item.',
        'error',
      )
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
            <Breadcrumbs
              ancestors={[
                {
                  label: owner?.name ?? 'Collector',
                  to: shelf.ownerId === user?.id
                    ? '/profile?tab=shelves'
                    : `/users/${shelf.ownerId}?tab=shelves`,
                },
              ]}
              current={shelf.title}
            />
            <PageHeading
              title={shelf.title}
              description={shelf.description}
              eyebrow={`Items: ${items.length}`}
              action={
                shelf.ownerId === user?.id && (
                  <div className="row">
                    <Button
                      ref={editShelfButton}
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
            {editing && (
              <Text variant="caption" muted>
                Use the arrows to change display order. Changes are saved as you
                move items.
              </Text>
            )}
            {items.length ? (
              <div className="grid visual-grid">
                {items.map((item, index) => {
                  const ownsItem =
                    shelf.ownerId === user?.id && item.ownerId === user?.id

                  return (
                    <div key={item.id} className="stack-small">
                      <ItemCard
                        item={item}
                        ownerName={owner?.name ?? 'Collector'}
                        visual
                        actions={
                          ownsItem
                            ? {
                                editTo: `/items/${item.id}/edit`,
                                onDelete: () => setDeleteTarget(item),
                                deleteDisabled: busy,
                              }
                            : undefined
                        }
                      />
                      {ownsItem && editing && (
                        <>
                          <Text variant="caption" muted>
                            {positions.find(
                              (position) => position.id === item.positionId,
                            )?.code ?? 'No position'}
                          </Text>
                          <ItemOrderControls
                            name={item.name}
                            first={index === 0}
                            last={index === items.length - 1}
                            busy={busy}
                            onMove={(direction) => void move(item.id, direction)}
                          />
                        </>
                      )}
                    </div>
                  )
                })}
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
            {shelf.ownerId === user?.id &&
              deleteTarget?.shelfId === shelf.id &&
              deleteTarget.ownerId === user?.id && (
                <DeleteItemDialog
                  item={deleteTarget}
                  onCancel={() => setDeleteTarget(undefined)}
                  onDeleted={() => {
                    setDeleteTarget(undefined)
                    state.reload()
                    editShelfButton.current?.focus()
                  }}
                />
              )}
          </div>
        )
      }
    </LoadBoundary>
  )
}
