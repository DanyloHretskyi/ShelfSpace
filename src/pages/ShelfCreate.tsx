import type { Shelf } from '../domain/types'
import { useApi } from '../app/providers/contexts'
import { InlineCreate } from '../ui'
export function ShelfCreate({
  onCreated,
  disabled,
  label = '+ Create new shelf',
}: {
  onCreated: (shelf: Shelf) => void
  disabled?: boolean
  label?: string
}) {
  const api = useApi()
  return (
    <InlineCreate
      label={label}
      disabled={disabled}
      fields={[
        { key: 'title', label: 'Shelf name', required: true, maxLength: 80 },
        { key: 'description', label: 'Description', maxLength: 500 },
      ]}
      imageField={{ key: 'coverUrl', label: 'Shelf image (optional)' }}
      onCreate={async (values) => {
        const shelf = await api.createShelf({
          title: values.title,
          description: values.description ?? '',
          coverUrl: values.coverUrl,
        })
        onCreated(shelf)
      }}
    />
  )
}
