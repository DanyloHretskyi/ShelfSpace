import { useApi, useToast } from '../app/providers/contexts'
import type { Shelf } from '../domain/types'
import { ConfirmationDialog } from '../ui'

export function DeleteShelfDialog({
  shelf,
  itemCount,
  onCancel,
  onDeleted,
}: {
  shelf: Pick<Shelf, 'id' | 'title'>
  itemCount: number
  onCancel: () => void
  onDeleted: () => void
}) {
  const api = useApi()
  const showToast = useToast()
  const count = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`

  return (
    <ConfirmationDialog
      title="Delete shelf?"
      description={`“${shelf.title}” and all items on it will be permanently deleted. This shelf currently contains ${count}.`}
      confirmLabel="Delete shelf"
      busyLabel="Deleting…"
      errorMessage="Could not delete this shelf. Try again."
      destructive
      onCancel={onCancel}
      onConfirm={() => api.deleteShelf(shelf.id)}
      onConfirmed={() => {
        showToast(`Shelf “${shelf.title}” deleted.`, 'success')
        onDeleted()
      }}
    />
  )
}
