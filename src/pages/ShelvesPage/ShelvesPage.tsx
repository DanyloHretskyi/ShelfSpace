import { useNavigate } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import { EmptyState } from '../../ui'
import { LoadBoundary, PageHeading, ShelvesGrid } from '../shared'
import { ShelfCreate } from '../ShelfCreate'
export function ShelvesPage() {
  const api = useApi()
  const { user } = useSession()
  const navigate = useNavigate()
  const state = useLoad(`shelves-${user!.id}`, async () => ({
    shelves: await api.getShelves(user!.id),
    items: await api.getItems(),
  }))
  return (
    <LoadBoundary state={state}>
      {({ shelves, items }) => (
        <div className="stack">
          <PageHeading
            title="My shelves"
            eyebrow="Your personal collection"
            description="A home for the things and stories you want to keep."
          />
          <ShelfCreate
            onCreated={(shelf) => navigate(`/shelves/${shelf.id}`)}
          />
          {shelves.length ? (
            <ShelvesGrid shelves={shelves} items={items} />
          ) : (
            <EmptyState
              title="Make room for your first find"
              description="Create a shelf to start organizing your collection."
            />
          )}
        </div>
      )}
    </LoadBoundary>
  )
}
