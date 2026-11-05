import { useRef, useState } from 'react'
import { Button } from '../Button/Button'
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
  onCreate,
  disabled = false,
}: {
  label: string
  fields: CreateField[]
  onCreate: (values: Record<string, string>) => Promise<void>
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  async function create() {
    if (busy) return
    if (fields.some((f) => f.required && !values[f.key]?.trim())) {
      setError('Complete the required fields.')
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
    <div className="inline-create">
      <Button
        ref={trigger}
        variant="ghost"
        disabled={disabled || busy}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open)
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
            if (e.key === 'Enter') {
              e.preventDefault()
              e.stopPropagation()
              void create()
            }
            if (e.key === 'Escape' && !busy) {
              e.preventDefault()
              e.stopPropagation()
              setOpen(false)
              trigger.current?.focus()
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
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
          <div className="row">
            <Button disabled={busy} onClick={() => void create()}>
              {busy ? 'Creating…' : 'Create'}
            </Button>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                setOpen(false)
                trigger.current?.focus()
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
