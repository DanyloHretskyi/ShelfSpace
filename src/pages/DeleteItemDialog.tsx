import { useEffect, useId, useRef, useState } from 'react'
import { useApi, useToast } from '../app/providers/contexts'
import type { Item } from '../domain/types'
import { Button, StatusMessage, Text } from '../ui'

export function DeleteItemDialog({
  item,
  onCancel,
  onDeleted,
}: {
  item: Pick<Item, 'id' | 'name'>
  onCancel: () => void
  onDeleted: () => void
}) {
  const api = useApi()
  const showToast = useToast()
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

  function cancel() {
    dialog.current?.close()
    trigger.current?.focus()
    onCancel()
  }

  async function remove() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await api.deleteItem(item.id)
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Could not delete this item. Try again.',
      )
      setBusy(false)
      return
    }
    if (!dialog.current) return
    dialog.current.close()
    showToast(`Item “${item.name}” deleted.`, 'success')
    onDeleted()
  }

  return (
    <dialog
      ref={dialog}
      className="delete-item-dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) cancel()
      }}
    >
      <div className="stack">
        <Text variant="h2" id={`${id}-title`}>
          Delete item?
        </Text>
        <Text id={`${id}-description`}>
          “{item.name}” will be permanently removed from its shelf.
        </Text>
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        <div className="row">
          <Button
            ref={cancelButton}
            variant="secondary"
            disabled={busy}
            onClick={cancel}
          >
            Cancel
          </Button>
          <Button
            variant="secondary"
            className="item-delete"
            disabled={busy}
            onClick={() => void remove()}
          >
            {busy ? 'Deleting…' : 'Delete item'}
          </Button>
        </div>
      </div>
    </dialog>
  )
}
