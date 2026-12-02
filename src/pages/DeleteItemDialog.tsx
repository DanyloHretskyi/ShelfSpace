import { useApi, useToast } from '../app/providers/contexts'
import type { Item } from '../domain/types'
import { ConfirmationDialog } from '../ui'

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
  return (
    <ConfirmationDialog
      title="Delete item?"
      description={`“${item.name}” will be permanently removed from its shelf.`}
      confirmLabel="Delete item"
      busyLabel="Deleting…"
      errorMessage="Could not delete this item. Try again."
      destructive
      onCancel={onCancel}
      onConfirm={() => api.deleteItem(item.id)}
      onConfirmed={() => {
        showToast(`Item “${item.name}” deleted.`, 'success')
        onDeleted()
      }}
    />
  )
}
