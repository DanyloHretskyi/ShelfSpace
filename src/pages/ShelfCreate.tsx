import type { Shelf } from '../domain/types'
import { useApi } from '../app/providers/contexts'
import { InlineCreate } from '../ui'
export function ShelfCreate({
  onCreated,
  disabled,
}: {
  onCreated: (shelf: Shelf) => void
  disabled?: boolean
}) {
  const api = useApi()
  return (
    <InlineCreate
      label="+ Create new shelf"
      disabled={disabled}
      fields={[
        { key: 'title', label: 'Shelf name', required: true, maxLength: 80 },
        { key: 'description', label: 'Description', maxLength: 500 },
      ]}
      onCreate={async (values) => {
        const shelf = await api.createShelf({
          title: values.title,
          description: values.description ?? '',
        })
        onCreated(shelf)
      }}
    />
  )
}
