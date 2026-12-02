import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '../Button/Button'
import { Input } from '../Input/Input'
import { Avatar } from '../Avatar/Avatar'
import { Text } from '../Text/Text'
import { isUploadedImage } from './imageValidation'

export interface ImageStatus {
  busy: boolean
  error: string
}
export function ImagePicker({
  value,
  onChange,
  label = 'Item image',
  error,
  avatarName,
  disabled = false,
  onStatusChange,
}: {
  value: string
  onChange: (value: string) => void
  label?: string
  error?: string
  avatarName?: string
  disabled?: boolean
  onStatusChange?: (status: ImageStatus) => void
}) {
  const [mode, setMode] = useState<'upload' | 'url'>(
    value && !isUploadedImage(value) ? 'url' : 'upload',
  )
  const [fileValue, setFileValue] = useState(isUploadedImage(value) ? value : '')
  const [urlValue, setUrlValue] = useState(isUploadedImage(value) ? '' : value)
  const [localError, setLocalError] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState('')
  const reader = useRef<FileReader | null>(null)
  const groupId = useId()
  useEffect(
    () => () => {
      if (reader.current?.readyState === FileReader.LOADING)
        reader.current.abort()
    },
    [],
  )
  function status(next: ImageStatus) {
    setBusy(next.busy)
    setLocalError(next.error)
    onStatusChange?.(next)
  }
  function switchMode(next: 'upload' | 'url') {
    if (reader.current?.readyState === FileReader.LOADING)
      reader.current.abort()
    setMode(next)
    setFailed('')
    status({ busy: false, error: '' })
    onChange(next === 'upload' ? fileValue : urlValue)
  }
  function upload(file?: File) {
    if (!file) return
    if (reader.current?.readyState === FileReader.LOADING)
      reader.current.abort()
    setFailed('')
    setFileValue('')
    onChange('')
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      status({
        busy: false,
        error: 'Choose a JPG, PNG, or WebP image up to 5 MB.',
      })
      return
    }
    status({ busy: true, error: '' })
    const next = new FileReader()
    reader.current = next
    next.onload = () => {
      const result = String(next.result)
      setFileValue(result)
      onChange(result)
      status({ busy: false, error: '' })
    }
    next.onerror = () =>
      status({
        busy: false,
        error: 'Could not read this image. Please try again.',
      })
    next.readAsDataURL(file)
  }
  const message = localError || error
  return (
    <div
      className="image-picker stack-small"
      role="group"
      aria-labelledby={groupId}
    >
      <Text variant="h3" id={groupId}>
        {label}
      </Text>
      <div className="row">
        <Button
          variant="secondary"
          disabled={disabled || busy}
          aria-pressed={mode === 'upload'}
          onClick={() => switchMode('upload')}
        >
          Upload image
        </Button>
        <Button
          variant="secondary"
          disabled={disabled || busy}
          aria-pressed={mode === 'url'}
          onClick={() => switchMode('url')}
        >
          Image URL
        </Button>
      </div>
      {mode === 'upload' ? (
        <Input
          key="upload"
          label="Choose image file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={disabled || busy}
          onChange={(e) => upload(e.target.files?.[0])}
          hint={
            busy
              ? 'Reading image…'
              : 'JPG, PNG, or WebP, up to 5 MB. No URL is needed.'
          }
          error={message}
        />
      ) : (
        <Input
          key="url"
          label="Image URL"
          value={urlValue}
          disabled={disabled}
          placeholder="https://example.com/image.jpg"
          onChange={(e) => {
            setUrlValue(e.target.value)
            onChange(e.target.value)
            setFailed('')
            status({ busy: false, error: '' })
          }}
          hint="No upload is needed. Try /images/books.svg for a local demo."
          error={message}
        />
      )}
      {avatarName ? (
        <Avatar name={avatarName} src={value} size={96} />
      ) : (
        value && (
          <img
            className="image-preview"
            src={value}
            alt="Item image preview"
            onError={() => {
              setFailed(value)
              status({
                busy: false,
                error:
                  'Could not load the image. Check the URL or choose another file.',
              })
            }}
            onLoad={() => {
              if (localError) status({ busy: false, error: '' })
            }}
          />
        )
      )}
      {failed === value && value && (
        <Text variant="caption" muted>
          Preview unavailable.
        </Text>
      )}
      {avatarName && value && (
        <Text variant="caption" muted>
          Avatar preview. Initials appear if the image cannot load.
        </Text>
      )}
      {value && (
        <Button
          variant="ghost"
          disabled={disabled || busy}
          onClick={() => {
            onChange('')
            setFileValue('')
            setUrlValue('')
            setFailed('')
            status({ busy: false, error: '' })
          }}
        >
          Remove image
        </Button>
      )}
    </div>
  )
}
