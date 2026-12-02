import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '../Button/Button'
import { StatusMessage } from '../StatusMessage/StatusMessage'
import { Text } from '../Text/Text'

export interface ConfirmationDialogProps {
  title: string
  description: string
  confirmLabel: string
  busyLabel: string
  errorMessage: string
  destructive?: boolean
  onConfirm: () => Promise<void>
  onConfirmed: () => void
  onCancel: () => void
}

export function ConfirmationDialog({
  title,
  description,
  confirmLabel,
  busyLabel,
  errorMessage,
  destructive = false,
  onConfirm,
  onConfirmed,
  onCancel,
}: ConfirmationDialogProps) {
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const cancelButton = useRef<HTMLButtonElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current!
    if (!trigger.current && document.activeElement instanceof HTMLElement)
      trigger.current = document.activeElement
    element.showModal()
    cancelButton.current?.focus()
    return () => {
      if (element.open) element.close()
    }
  }, [])

  function dismiss(onDismiss: () => void) {
    if (!dialog.current) return
    dialog.current.close()
    trigger.current?.focus()
    onDismiss()
  }

  async function confirm() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (e) {
      setError(e instanceof Error ? e.message : errorMessage)
      setBusy(false)
      return
    }
    dismiss(onConfirmed)
  }

  return (
    <dialog
      ref={dialog}
      className="confirmation-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) dismiss(onCancel)
      }}
    >
      <div className="stack">
        <Text variant="h2" id={`${id}-title`}>
          {title}
        </Text>
        <Text id={`${id}-description`}>{description}</Text>
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        <div className="row">
          <Button
            ref={cancelButton}
            variant="secondary"
            disabled={busy}
            onClick={() => dismiss(onCancel)}
          >
            Cancel
          </Button>
          <Button
            variant={destructive ? 'secondary' : 'primary'}
            className={destructive ? 'item-delete' : undefined}
            disabled={busy}
            onClick={() => void confirm()}
          >
            {busy ? busyLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
