import { useApi } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import { ButtonLink, EmptyState } from '../../ui'
import { ItemsGrid, LoadBoundary, PageHeading } from '../shared'
export function SavedPage() {
  const api = useApi()
  const state = useLoad('saved', async () => {
    const items = await api.getSaved()
    const users = await Promise.all(
      [...new Set(items.map((i) => i.ownerId))].map((id) => api.getUser(id)),
    )
    return { items, users: users.filter((u) => u !== undefined) }
  })
  return (
    <>
      <PageHeading
        title="Saved items"
        eyebrow="Your shortlist"
        description="Finds from other collectors you want to revisit."
      />
      <LoadBoundary state={state}>
        {({ items, users }) =>
          items.length ? (
            <ItemsGrid
              items={items}
              users={users}
              savedIds={items.map((i) => i.id)}
            />
          ) : (
            <EmptyState
              title="Save your first find"
              description="Open an item in Search and select Save."
              action={<ButtonLink to="/explore">Go to Search</ButtonLink>}
            />
          )
        }
      </LoadBoundary>
    </>
  )
}
