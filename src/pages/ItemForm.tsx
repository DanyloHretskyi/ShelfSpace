import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Item, Shelf } from '../domain/types'
import type { CreateItemInput } from '../services/types'
import { useApi, useToast } from '../app/providers/contexts'
import { useLoad } from '../app/useLoad'
import {
  Button,
  ImagePicker,
  InlineCreate,
  Input,
  Select,
  StatusMessage,
  Text,
  Textarea,
  type ToastProps,
} from '../ui'
import type { ImageStatus } from '../ui/ImagePicker/ImagePicker'
import { validateImage } from '../ui/ImagePicker/imageValidation'
import { ShelfCreate } from './ShelfCreate'

const profileItemsPath = '/profile?tab=items'

export function ItemForm({
  initialShelfId,
  shelves: initialShelves,
  categories: initialCategories,
  item,
  returnToProfile = false,
}: {
  initialShelfId?: string
  shelves: Shelf[]
  categories: string[]
  item?: Item
  returnToProfile?: boolean
}) {
  const api = useApi()
  const navigate = useNavigate()
  const showToast = useToast()
  const openedFromProfile = returnToProfile || !initialShelfId
  const [form, setForm] = useState({
    imageUrl: item?.imageUrl ?? '',
    name: item?.name ?? '',
    description: item?.description ?? '',
    category: item?.category ?? '',
    tags: item?.tags.join(', ') ?? '',
    shelfId: initialShelfId ?? '',
    positionId: item?.positionId ?? '',
  })
  const [shelves, setShelves] = useState(initialShelves)
  const [categories, setCategories] = useState(initialCategories)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [imageStatus, setImageStatus] = useState<ImageStatus>({
    busy: false,
    error: '',
  })
  const errorRef = useRef<HTMLDivElement>(null)
  const positions = useLoad(`positions-${form.shelfId}`, () =>
    form.shelfId ? api.getPositions(form.shelfId) : Promise.resolve([]),
  )
  const positionsUnavailable = !form.shelfId || positions.loading
  const change = (key: keyof typeof form, value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }))
  function returnWithToast(to: string, message: string, tone: ToastProps['tone']) {
    showToast(message, tone)
    navigate(to)
  }
  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy || imageStatus.busy || positions.loading) return
    const next: Record<string, string> = {}
    for (const key of ['name', 'description', 'category', 'shelfId'] as const)
      if (!form[key].trim()) next[key] = 'This field is required.'
    const imageError = imageStatus.error || validateImage(form.imageUrl)
    if (imageError) next.imageUrl = imageError
    setErrors(next)
    setError('')
    if (Object.keys(next).length) {
      requestAnimationFrame(() => errorRef.current?.focus())
      return
    }
    setBusy(true)
    try {
      const input: CreateItemInput = {
        ...form,
        imageUrl: form.imageUrl.trim(),
        positionId: form.positionId || undefined,
        tags: [
          ...new Set(
            form.tags
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean),
          ),
        ],
      }
      const saved = item
        ? await api.updateItem(item.id, input)
        : await api.createItem(input)
      const message = item
        ? `Item “${saved.name}” updated.`
        : openedFromProfile
          ? `“${saved.name}” added to your collection.`
          : `Item “${saved.name}” added to the shelf.`
      returnWithToast(
        openedFromProfile ? profileItemsPath : `/shelves/${saved.shelfId}`,
        message,
        'success',
      )
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save this item.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="panel form" onSubmit={submit} noValidate>
      {Object.keys(errors).length > 0 && (
        <div ref={errorRef} tabIndex={-1}>
          <StatusMessage tone="error">
            Check the highlighted fields, then save your item again.
          </StatusMessage>
        </div>
      )}
      <div className="form-grid">
        <div className="stack">
          <ImagePicker
            value={form.imageUrl}
            onChange={(value) => change('imageUrl', value)}
            label="Item image *"
            error={errors.imageUrl}
            onStatusChange={setImageStatus}
            disabled={busy}
          />
          <Text variant="caption" muted>
            Choose one image source. A local upload never needs a URL.
          </Text>
        </div>
        <div className="form">
          <Input
            label="Name *"
            value={form.name}
            onChange={(e) => change('name', e.target.value)}
            error={errors.name}
            maxLength={120}
          />
          <Textarea
            label="Description *"
            value={form.description}
            onChange={(e) => change('description', e.target.value)}
            error={errors.description}
            maxLength={3000}
          />
          <div className="stack-small">
            <Select
              label="Category *"
              value={form.category}
              disabled={busy}
              onChange={(e) => change('category', e.target.value)}
              error={errors.category}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </Select>
            <InlineCreate
              label="+ Add custom category"
              disabled={busy}
              fields={[
                {
                  key: 'name',
                  label: 'Category name',
                  required: true,
                  maxLength: 60,
                },
              ]}
              onCreate={async (values) => {
                const category = await api.createCategory(values.name)
                setCategories((previous) => [...previous, category])
                change('category', category)
              }}
            />
          </div>
          <Input
            label="Tags"
            value={form.tags}
            onChange={(e) => change('tags', e.target.value)}
            hint="Separate tags with commas."
          />
          <div className="stack-small">
            <Select
              label="Shelf *"
              value={form.shelfId}
              disabled={busy}
              onChange={(e) =>
                setForm((previous) => ({
                  ...previous,
                  shelfId: e.target.value,
                  positionId: '',
                }))
              }
              error={errors.shelfId}
            >
              {!initialShelfId && (
                <option value="" disabled>
                  Select a shelf
                </option>
              )}
              {shelves.map((shelf) => (
                <option key={shelf.id} value={shelf.id}>
                  {shelf.title}
                </option>
              ))}
            </Select>
            <ShelfCreate
              disabled={busy}
              onCreated={(shelf) => {
                setShelves((previous) => [...previous, shelf])
                setForm((previous) => ({
                  ...previous,
                  shelfId: shelf.id,
                  positionId: '',
                }))
              }}
            />
          </div>
          <div className="stack-small">
            <Select
              label="Position"
              value={form.positionId}
              disabled={busy || positionsUnavailable || Boolean(positions.error)}
              onChange={(e) => change('positionId', e.target.value)}
              hint="Optional. Positions label a location; move controls set display order."
            >
              <option value="">
                {positions.loading ? 'Loading positions…' : 'No position'}
              </option>
              {!positions.loading &&
                positions.data?.map((position) => (
                  <option key={position.id} value={position.id}>
                    {position.code}
                    {position.label ? ` — ${position.label}` : ''}
                  </option>
                ))}
            </Select>
            {positions.error && (
              <StatusMessage tone="error">
                {positions.error}
                <Button variant="ghost" onClick={positions.reload}>
                  Retry
                </Button>
              </StatusMessage>
            )}
            <InlineCreate
              label="+ Add new position"
              disabled={busy || positionsUnavailable}
              fields={[
                {
                  key: 'code',
                  label: 'Short code',
                  placeholder: 'A1',
                  required: true,
                  maxLength: 12,
                },
                {
                  key: 'label',
                  label: 'Label (optional)',
                  placeholder: 'Top left',
                  maxLength: 80,
                },
              ]}
              onCreate={async (values) => {
                const position = await api.createPosition(form.shelfId, {
                  code: values.code,
                  label: values.label,
                })
                change('positionId', position.id)
                positions.reload()
              }}
            />
          </div>
        </div>
      </div>
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      <div className="form-actions">
        <Button
          type="submit"
          disabled={busy || imageStatus.busy || positions.loading}
        >
          {busy ? 'Saving…' : item ? 'Save changes' : 'Save item'}
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() =>
            returnWithToast(
              openedFromProfile ? profileItemsPath : `/shelves/${initialShelfId}`,
              item ? 'Changes canceled.' : 'Changes canceled. No item was saved.',
              'neutral',
            )
          }
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
