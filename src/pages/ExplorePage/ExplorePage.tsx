import { useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi, useSession } from '../../app/providers/contexts'
import { useLoad } from '../../app/useLoad'
import {
  Button,
  EmptyState,
  Input,
  ProfilePreview,
  Select,
  Text,
  ResultGroup,
} from '../../ui'
import { ItemsGrid, LoadBoundary, PageHeading, ShelvesGrid } from '../shared'
export function ExplorePage() {
  const api = useApi()
  const { user } = useSession()
  const [params, setParams] = useSearchParams()
  const [keyword, setKeyword] = useState(params.get('keyword') ?? '')
  const [category, setCategory] = useState(params.get('category') ?? '')
  const [tag, setTag] = useState(params.get('tag') ?? '')
  const categories = useLoad('categories', () => api.getCategories())
  const state = useLoad(`explore-${params}`, async () => {
    const results = await api.search({
      keyword: params.get('keyword') ?? '',
      category: params.get('category') ?? '',
      tag: params.get('tag') ?? '',
    })
    const allItems = await api.getItems()
    const owners = await Promise.all(
      [...new Set(allItems.map((i) => i.ownerId))].map((id) => api.getUser(id)),
    )
    return {
      ...results,
      allItems,
      owners: owners.filter((u) => u !== undefined),
    }
  })
  function submit(e: FormEvent) {
    e.preventDefault()
    setParams({ keyword, category, tag })
  }
  return (
    <>
      <PageHeading
        title="Find something special"
        eyebrow="Search"
        description="Collections, finds, and people connected by a shared passion."
      />
      <form onSubmit={submit} className="panel filters">
        <Input
          label="Search"
          placeholder="Name, story, or collector…"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <Select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {(categories.data ?? []).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Input
          label="Tag"
          placeholder="For example, jazz"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        />
        <Button type="submit">Search</Button>
      </form>
      <section className="section">
        <LoadBoundary state={state}>
          {({ items, shelves, users, allItems, owners }) =>
            items.length + shelves.length + users.length === 0 ? (
              <EmptyState
                title="No results found"
                description="Try different words or remove the filters."
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setKeyword('')
                      setCategory('')
                      setTag('')
                      setParams({})
                    }}
                  >
                    Reset filters
                  </Button>
                }
              />
            ) : (
              <div className="stack">
                <ResultGroup title="Items" count={items.length}>
                  {items.length ? (
                    <ItemsGrid items={items} users={owners} />
                  ) : (
                    <Text muted>No items match this search.</Text>
                  )}
                </ResultGroup>
                <ResultGroup title="Shelves" count={shelves.length}>
                  {shelves.length ? (
                    <ShelvesGrid shelves={shelves} items={allItems} />
                  ) : (
                    <Text muted>No shelves match this search.</Text>
                  )}
                </ResultGroup>
                <ResultGroup title="Collectors" count={users.length}>
                  {users.length ? (
                    <div className="grid">
                      {users.map((u) => (
                        <div className="panel" key={u.id}>
                          <ProfilePreview
                            name={u.name}
                            avatarUrl={u.avatarUrl}
                            caption={`${u.followerCount} followers`}
                            to={
                              u.id === user?.id ? '/profile' : `/users/${u.id}`
                            }
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Text muted>No collectors match this search.</Text>
                  )}
                </ResultGroup>
              </div>
            )
          }
        </LoadBoundary>
      </section>
    </>
  )
}
