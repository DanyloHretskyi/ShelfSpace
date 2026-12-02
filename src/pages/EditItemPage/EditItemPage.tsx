import { useParams, useSearchParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import { StatusMessage } from '../../ui'
import { ItemForm } from '../ItemForm'
import { LoadBoundary, NotFound, PageHeading } from '../shared'
export function EditItemPage() {
  const { itemId = '' } = useParams()
  const [params] = useSearchParams()
  const api = useApi()
  const { user } = useSession()
  const state = useLoad(`edit-item-${itemId}`, async () => ({
    item: await api.getItem(itemId),
    shelves: await api.getShelves(user!.id),
    categories: await api.getCategories(),
  }))
  return (
    <LoadBoundary state={state}>
      {({ item, shelves, categories }) =>
        !item ? (
          <NotFound title="Item not found" />
        ) : item.ownerId !== user!.id ? (
          <StatusMessage tone="error">
            You can only edit your own items.
          </StatusMessage>
        ) : (
          <>
            <PageHeading
              title="Edit item"
              description="Update the item details or move it to another shelf."
            />
            <ItemForm
              key={itemId}
              item={item}
              initialShelfId={item.shelfId}
              shelves={shelves}
              categories={categories}
              returnToProfile={params.get('from') === 'profile'}
            />
          </>
        )
      }
    </LoadBoundary>
  )
}
