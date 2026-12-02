import { useParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import { StatusMessage } from '../../ui'
import { ItemForm } from '../ItemForm'
import { LoadBoundary, NotFound, PageHeading } from '../shared'
export function AddItemPage() {
  const { shelfId } = useParams()
  const api = useApi()
  const { user } = useSession()
  const state = useLoad(`add-${shelfId ?? ''}`, async () => ({
    shelf: shelfId ? await api.getShelf(shelfId) : undefined,
    shelves: await api.getShelves(user!.id),
    categories: await api.getCategories(),
  }))
  return (
    <LoadBoundary state={state}>
      {({ shelf, shelves, categories }) =>
        shelfId && !shelf ? (
          <NotFound title="Shelf not found" />
        ) : shelf && shelf.ownerId !== user!.id ? (
          <StatusMessage tone="error">
            You can only add items to your own shelves.
          </StatusMessage>
        ) : (
          <>
            <PageHeading
              title="Add item"
              description="Tell the story of your new find. Fields marked * are required."
              eyebrow={shelf?.title}
            />
            <ItemForm
              initialShelfId={shelfId}
              shelves={shelves}
              categories={categories}
            />
          </>
        )
      }
    </LoadBoundary>
  )
}
