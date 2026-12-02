import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Item, Shelf } from '../domain/types'
import type { CreateItemInput } from '../services/types'
import { useApi, useToast } from '../app/providers/contexts'
import { useCancelOnEscape } from '../app/useCancelOnEscape'
import {
  Button,
  ImagePicker,
  InlineCreate,
  Input,
  Select,
  StatusMessage,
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
  useCancelOnEscape(cancel, busy)

  const change = (key: keyof typeof form, value: string) =>
    setForm((previous) => ({ ...previous, [key]: value }))
  function returnWithToast(to: string, message: string, tone: ToastProps['tone']) {
    showToast(message, tone)
    navigate(to)
  }
  function cancel() {
    returnWithToast(
      openedFromProfile ? profileItemsPath : `/shelves/${initialShelfId}`,
      item ? 'Changes canceled.' : 'Changes canceled. No item was saved.',
      'neutral',
    )
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || imageStatus.busy) return
    const next: Record<string, string> = {}
    for (const key of ['name', 'shelfId', 'category'] as const)
      if (!form[key].trim()) next[key] = 'This field is required.'
    const imageError = imageStatus.error || validateImage(form.imageUrl)
    if (imageError) next.imageUrl = imageError
    setErrors(next)
    setError('')
    if (Object.keys(next).length) {
      const formElement = event.currentTarget
      requestAnimationFrame(() => {
        formElement
          .querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')
          ?.focus()
      })
      return
    }
    setBusy(true)
    try {
      const input: CreateItemInput = {
        ...form,
        imageUrl: form.imageUrl.trim(),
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
    <form className="panel form item-form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="form">
          <ImagePicker
            value={form.imageUrl}
            onChange={(value) => change('imageUrl', value)}
            label="Item image *"
            error={errors.imageUrl}
            onStatusChange={setImageStatus}
            disabled={busy}
          />
          <Textarea
            label="Description (optional)"
            value={form.description}
            onChange={(e) => change('description', e.target.value)}
            maxLength={3000}
            rows={3}
          />
        </div>
        <div className="form">
          <Input
            label="Name *"
            value={form.name}
            onChange={(e) => change('name', e.target.value)}
            error={errors.name}
            maxLength={120}
          />
          <div className="stack-small">
            <Select
              label="Shelf *"
              value={form.shelfId}
              disabled={busy}
              onChange={(e) => change('shelfId', e.target.value)}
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
                change('shelfId', shelf.id)
              }}
            />
          </div>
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
        </div>
      </div>
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
      <div className="form-actions">
        <Button
          type="submit"
          disabled={busy || imageStatus.busy}
        >
          {busy ? 'Saving…' : item ? 'Save changes' : 'Save item'}
        </Button>
        <Button
          variant="secondary"
          disabled={busy}
          onClick={cancel}
          aria-keyshortcuts="Escape"
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}
