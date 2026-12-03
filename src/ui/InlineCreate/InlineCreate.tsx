import { useRef, useState } from 'react'
import { Button } from '../Button/Button'
import { ImagePicker } from '../ImagePicker/ImagePicker'
import type { ImageStatus } from '../ImagePicker/ImagePicker'
import { validateImage } from '../ImagePicker/imageValidation'
import { Input } from '../Input/Input'
import { StatusMessage } from '../StatusMessage/StatusMessage'
import { Text } from '../Text/Text'
export interface CreateField {
  key: string
  label: string
  required?: boolean
  maxLength?: number
  placeholder?: string
}
export function InlineCreate({
  label,
  fields,
  imageField,
  onCreate,
  disabled = false,
}: {
  label: string
  fields: CreateField[]
  imageField?: Pick<CreateField, 'key' | 'label'>
  onCreate: (values: Record<string, string>) => Promise<void>
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [imageStatus, setImageStatus] = useState<ImageStatus>({ busy: false, error: '' })
  const trigger = useRef<HTMLButtonElement>(null)

  function cancel() {
    setOpen(false)
    setImageStatus({ busy: false, error: '' })
    trigger.current?.focus()
  }

  async function create() {
    if (busy || imageStatus.busy) return
    if (fields.some((f) => f.required && !values[f.key]?.trim())) {
      setError('Complete the required fields.')
      return
    }
    const imageError = imageField && (imageStatus.error || validateImage(values[imageField.key] ?? '', false))
    if (imageError) {
      setError(imageError)
      return
    }
    setBusy(true)
    setError('')
    try {
      await onCreate(values)
      setValues({})
      setOpen(false)
      trigger.current?.focus()
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Could not create this entry. Try again.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <div
      className="inline-create"
      onKeyDown={(event) => {
        if (!open || event.key !== 'Escape' || event.nativeEvent.isComposing)
          return
        event.preventDefault()
        event.stopPropagation()
        if (!busy && !event.repeat) cancel()
      }}
    >
      <Button
        ref={trigger}
        variant="ghost"
        disabled={disabled || busy}
        aria-expanded={open}
        onClick={() => {
          if (open) cancel()
          else setOpen(true)
          setError('')
        }}
      >
        {label}
      </Button>
      {open && (
        <div
          className="panel form"
          role="group"
          aria-label={label.replace(/^\+ /, '')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.target.type !== 'file') {
              e.preventDefault()
              e.stopPropagation()
              void create()
            }
          }}
        >
          <Text variant="h3">{label.replace(/^\+ /, '')}</Text>
          {fields.map((field, index) => (
            <Input
              key={field.key}
              label={`${field.label}${field.required ? ' *' : ''}`}
              autoFocus={index === 0}
              disabled={busy}
              maxLength={field.maxLength}
              placeholder={field.placeholder}
              value={values[field.key] ?? ''}
              onChange={(e) =>
                setValues((previous) => ({
                  ...previous,
                  [field.key]: e.target.value,
                }))
              }
            />
          ))}
          {imageField && (
            <ImagePicker
              label={imageField.label}
              value={values[imageField.key] ?? ''}
              disabled={busy}
              onChange={(value) => {
                setValues((previous) => ({ ...previous, [imageField.key]: value }))
                setError('')
              }}
              onStatusChange={setImageStatus}
            />
          )}
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
          <div className="row">
            <Button disabled={busy || imageStatus.busy} onClick={() => void create()}>
              {busy ? 'Creating…' : 'Create'}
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
        </div>
      )}
    </div>
  )
}
