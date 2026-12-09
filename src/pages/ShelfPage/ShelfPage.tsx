import { useNavigate, useParams } from 'react-router-dom'
import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useApi, useSession, useToast } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import type { Item, Shelf } from '../../domain/types'
import type { ItemMove, UpdateShelfInput } from '../../services/types'
import {
  Breadcrumbs,
  Button,
  ButtonLink,
  EmptyState,
  Icon,
  ImagePicker,
  Input,
  ItemCard,
  ItemOrderControls,
  StatusMessage,
  Text,
  Textarea,
} from '../../ui'
import type { ImageStatus } from '../../ui/ImagePicker/ImagePicker'
import { validateImage } from '../../ui/ImagePicker/imageValidation'
import { DeleteItemDialog } from '../DeleteItemDialog'
import { DeleteShelfDialog } from '../DeleteShelfDialog'
import { LoadBoundary, NotFound } from '../shared'

export function ShelfPage() {
  const { shelfId = '' } = useParams()
  const navigate = useNavigate()
  const api = useApi()
  const { user } = useSession()
  const showToast = useToast()
  const [busy, setBusy] = useState(false)
  const [editingShelfId, setEditingShelfId] = useState<string | null>(null)
  const [deleteShelfId, setDeleteShelfId] = useState<string>()
  const [deleteTarget, setDeleteTarget] = useState<Item>()
  const settingsId = useId()
  const editShelfButton = useRef<HTMLButtonElement>(null)
  const editing = editingShelfId === shelfId
  const state = useLoad(`shelf-${shelfId}`, async () => {
    const shelf = await api.getShelf(shelfId)
    const items = shelf ? await api.getItems(shelfId) : []
    const [owner, counts] = await Promise.all([
      shelf && api.getUser(shelf.ownerId),
      items.length ? api.getItemCounts(items.map(({ id }) => id)) : undefined,
    ])
    return { shelf, items, owner, counts }
  })
  async function move(itemId: string, move: ItemMove) {
    if (!editing || busy) return
    setBusy(true)
    try {
      await api.moveItem(itemId, move)
      showToast(
        typeof move === 'number' ? `Item moved to position ${move}.` : `Item moved ${move === 'up' ? 'left' : 'right'}.`,
        'success',
      )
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
  async function saveShelf(input: UpdateShelfInput) {
    setBusy(true)
    try {
      const shelf = await api.updateShelf(shelfId, input)
      state.reload()
      showToast('Shelf updated.', 'success')
      return shelf
    } finally {
      setBusy(false)
    }
  }
  function finishEditing() {
    setEditingShelfId(null)
    editShelfButton.current?.focus()
  }
  return (
    <LoadBoundary state={state}>
      {({ shelf, items, owner, counts }) =>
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
            <header className="shelf-heading">
              <img className="shelf-cover" src={shelf.coverUrl} alt="" />
              <div>
                <div className="shelf-heading-top row">
                  <div className="eyebrow">Items: {items.length}</div>
                  {shelf.ownerId === user?.id && (
                    <div className="item-card-actions" role="group" aria-label="Shelf actions">
                      <Button
                        ref={editShelfButton}
                        variant="secondary"
                        disabled={busy}
                        aria-label={editing ? 'Done editing' : 'Edit shelf'}
                        title={editing ? 'Done editing' : 'Edit shelf'}
                        aria-pressed={editing}
                        type={editing ? 'submit' : 'button'}
                        form={editing ? settingsId : undefined}
                        value={editing ? 'done' : undefined}
                        onClick={editing ? undefined : (event) => {
                          // This button becomes a submit button before the click's default action.
                          event.preventDefault()
                          setEditingShelfId(shelfId)
                        }}
                      >
                        <Icon name="edit" />
                      </Button>
                      <Button
                        variant="secondary"
                        className="item-delete"
                        disabled={busy}
                        aria-label="Delete shelf"
                        title="Delete shelf"
                        onClick={() => setDeleteShelfId(shelf.id)}
                      >
                        <Icon name="trash" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="page-heading">
                  <div className="stack-small">
                    <Text variant="h1">{shelf.title}</Text>
                    {shelf.description && <Text muted>{shelf.description}</Text>}
                  </div>
                  {shelf.ownerId === user?.id && (
                    <ButtonLink to={`/shelves/${shelfId}/add`}>
                      + Add item
                    </ButtonLink>
                  )}
                </div>
              </div>
            </header>
            {shelf.ownerId === user?.id && editing && (
              <>
                <ShelfSettingsForm
                  key={shelf.id}
                  id={settingsId}
                  shelf={shelf}
                  busy={busy}
                  onSave={saveShelf}
                  onExit={finishEditing}
                />
                {items.length > 0 && (
                  <Text variant="caption" muted>
                    Use the arrows or enter a position. Item order saves as you make changes.
                  </Text>
                )}
              </>
            )}
            {items.length ? (
              <div className="grid visual-grid item-grid">
                {items.map((item, index) => {
                  const ownsItem =
                    shelf.ownerId === user?.id && item.ownerId === user?.id

                  return (
                    <div key={item.id} className="stack-small">
                      <ItemCard
                        item={item}
                        ownerName={owner?.name ?? 'Collector'}
                        visual
                        counts={counts?.[item.id]}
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
                        <ItemOrderControls
                          name={item.name}
                          position={index + 1}
                          total={items.length}
                          busy={busy}
                          onMove={(direction) => void move(item.id, direction)}
                        />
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
            {shelf.ownerId === user?.id && deleteShelfId === shelf.id && (
              <DeleteShelfDialog
                shelf={shelf}
                itemCount={items.length}
                onCancel={() => setDeleteShelfId(undefined)}
                onDeleted={() => {
                  setDeleteShelfId(undefined)
                  navigate('/profile?tab=shelves', { replace: true })
                }}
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

function shelfSettings(shelf: Shelf) {
  return { title: shelf.title, description: shelf.description, coverUrl: shelf.customCoverUrl ?? '' }
}

function ShelfSettingsForm({ id, shelf, busy, onSave, onExit }: {
  id: string
  shelf: Shelf
  busy: boolean
  onSave: (input: UpdateShelfInput) => Promise<Shelf>
  onExit: () => void
}) {
  const [saved, setSaved] = useState(() => shelfSettings(shelf))
  const [draft, setDraft] = useState(saved)
  const [status, setStatus] = useState<ImageStatus>({ busy: false, error: '' })
  const [error, setError] = useState('')
  const changed = draft.title !== saved.title || draft.description !== saved.description || draft.coverUrl !== saved.coverUrl

  function change(field: keyof typeof draft, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }))
    setError('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const submitter = (event.nativeEvent as SubmitEvent).submitter
    const done = submitter?.getAttribute('value') === 'done'
    if (busy || status.busy) return
    if (!changed && !status.error) {
      if (done) onExit()
      return
    }
    const validation = !draft.title.trim()
      ? 'Enter a shelf name.'
      : status.error || validateImage(draft.coverUrl, false)
    setError(validation)
    if (validation) return
    try {
      const updated = shelfSettings(await onSave(draft))
      setSaved(updated)
      setDraft(updated)
      if (done) onExit()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Could not save the shelf.')
    }
  }

  return (
    <form id={id} aria-label="Shelf settings" className="panel form shelf-settings" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="stack-small">
          <Input label="Shelf name" required maxLength={80} value={draft.title}
            onChange={(event) => change('title', event.target.value)} disabled={busy} />
          <Textarea label="Shelf description" maxLength={500} value={draft.description}
            onChange={(event) => change('description', event.target.value)} disabled={busy} rows={2} />
        </div>
        <ImagePicker
          key={saved.coverUrl}
          label="Shelf image (optional)"
          value={draft.coverUrl}
          onChange={(value) => change('coverUrl', value)}
          onStatusChange={setStatus}
          disabled={busy}
        />
      </div>
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      <div className="row">
        <Button type="submit" variant="secondary" disabled={busy || status.busy || !changed}>
          Save shelf changes
        </Button>
        <Button variant="ghost" onClick={onExit} disabled={busy}>Cancel</Button>
      </div>
    </form>
  )
}
