import { useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi, useSession, useToast } from '../../app/providers/contexts'
import { useFollowCollector } from '../../app/useFollowCollector'
import { useLoad } from '../../app/useLoad'
import type { Item } from '../../domain/types'
import { resolveCategory } from '../../domain/categories'
import {
  Button,
  CategorySelect,
  EmptyState,
  Input,
  CollectorCard,
  ConfirmationDialog,
  Icon,
  Text,
  ResultGroup,
  SortSelect,
} from '../../ui'
import type { SortOrder } from '../../ui/SortSelect/SortSelect'
import { itemOrders, sortCollectors, sortItems, sortShelves } from '../contentSort'
import { ItemsGrid, LoadBoundary, PageHeading, ShelvesGrid } from '../shared'

const RESULT_BATCH_SIZE = 8

export function ExplorePage() {
  const api = useApi()
  const { user } = useSession()
  const showToast = useToast()
  const [params, setParams] = useSearchParams()
  const appliedCategory = resolveCategory(params.get('category') ?? '') ?? ''
  const [keyword, setKeyword] = useState(params.get('keyword') ?? '')
  const [category, setCategory] = useState(appliedCategory)
  const [tag, setTag] = useState(params.get('tag') ?? '')
  const [sortOrder, setSortOrder] = useState<SortOrder>(itemOrders[0])
  const [bookmarks, setBookmarks] = useState<
    Record<string, { saved?: boolean; busy: boolean }>
  >({})
  const state = useLoad(`explore-${user?.id}-${params}`, async () => {
    const [results, allItems, following] = await Promise.all([
      api.search({
        keyword: params.get('keyword') ?? '',
        category: appliedCategory,
        tag: params.get('tag') ?? '',
      }),
      api.getItems(),
      user ? api.getFollowing(user.id) : Promise.resolve([]),
    ])
    const owners = await Promise.all(
      [...new Set(allItems.map((i) => i.ownerId))].map((id) => api.getUser(id)),
    )
    return {
      ...results,
      allItems,
      owners: owners.filter((u) => u !== undefined),
      followedIds: new Set(following.map(({ id }) => id)),
    }
  })
  const { getFollowAction, unfollowConfirmation } = useFollowCollector(state.reload)
  function submit(e: FormEvent) {
    e.preventDefault()
    setParams({ keyword, category, tag })
  }
  function resetSearch() {
    setKeyword('')
    setCategory('')
    setTag('')
    setSortOrder(itemOrders[0])
    if (params.size) setParams({})
  }
  async function toggleBookmark(item: Item) {
    const bookmark = bookmarks[item.id]
    if (bookmark?.busy) return

    setBookmarks((previous) => ({
      ...previous,
      [item.id]: { ...previous[item.id], busy: true },
    }))
    let saved = bookmark?.saved
    try {
      saved = await api.toggleSaved(item.id)
      showToast(
        saved
          ? `Item “${item.name}” saved.`
          : `Item “${item.name}” removed from Saved.`,
        'success',
      )
    } catch (e) {
      showToast(
        e instanceof Error ? e.message : 'Could not update Saved items.',
        'error',
      )
    } finally {
      setBookmarks((previous) => ({
        ...previous,
        [item.id]: { saved, busy: false },
      }))
    }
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
        <CategorySelect
          label="Category"
          value={category}
          onChange={setCategory}
        />
        <Input
          label="Tag"
          placeholder="For example, jazz"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        />
        <SortSelect subject="search results" orders={itemOrders} value={sortOrder} onChange={setSortOrder} />
        <div className="search-filter-actions">
          <Button type="submit">Search</Button>
          <Button
            variant="secondary"
            className="search-reset"
            aria-label="Reset search"
            title="Reset search"
            onClick={resetSearch}
          >
            <Icon name="reset" />
          </Button>
        </div>
      </form>
      <section className="section">
        <LoadBoundary state={state}>
          {({ items, shelves, users, allItems, owners, itemActivity, followedIds }) =>
            items.length + shelves.length + users.length === 0 ? (
              <EmptyState
                title="No results found"
                description="Try different words or remove the filters."
                action={
                  <Button
                    variant="secondary"
                    onClick={resetSearch}
                  >
                    Reset filters
                  </Button>
                }
              />
            ) : (
              <div className="stack">
                <SearchResultGroup
                  title="Items"
                  results={sortItems(items, sortOrder)}
                  emptyMessage="No items match this search."
                >
                  {(visibleItems) => (
                    <ItemsGrid
                      className="search-item-grid"
                      items={visibleItems}
                      users={owners}
                      detailsForItem={(item) => ({
                        counts: itemActivity[item.id],
                        saved:
                          bookmarks[item.id]?.saved ?? itemActivity[item.id]?.saved,
                        bookmark: {
                          busy: bookmarks[item.id]?.busy,
                          onToggle: () => void toggleBookmark(item),
                        },
                      })}
                    />
                  )}
                </SearchResultGroup>
                <SearchResultGroup
                  title="Shelves"
                  results={sortShelves(shelves, allItems, sortOrder)}
                  emptyMessage="No shelves match this search."
                >
                  {(visibleShelves) => (
                    <ShelvesGrid shelves={visibleShelves} items={allItems} searchResults />
                  )}
                </SearchResultGroup>
                <SearchResultGroup
                  title="Collectors"
                  results={sortCollectors(users, sortOrder)}
                  emptyMessage="No collectors match this search."
                >
                  {(visibleUsers) => (
                    <div className="grid collector-results">
                      {visibleUsers.map((u) => (
                        <CollectorCard
                          key={u.id}
                          name={u.name}
                          avatarUrl={u.avatarUrl}
                          caption={`${u.followerCount} followers`}
                          to={
                            u.id === user?.id
                              ? '/profile'
                              : `/users/${encodeURIComponent(u.id)}`
                          }
                          follow={getFollowAction(u, followedIds.has(u.id))}
                        />
                      ))}
                    </div>
                  )}
                </SearchResultGroup>
              </div>
            )
          }
        </LoadBoundary>
      </section>
      {unfollowConfirmation && <ConfirmationDialog {...unfollowConfirmation} />}
    </>
  )
}

function SearchResultGroup<T>({
  title,
  results,
  emptyMessage,
  children,
}: {
  title: string
  results: T[]
  emptyMessage: string
  children: (visibleResults: T[]) => ReactNode
}) {
  const [visibleCount, setVisibleCount] = useState(RESULT_BATCH_SIZE)
  const content = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (visibleCount > RESULT_BATCH_SIZE) {
      // Each result card contributes one link. Continue keyboard navigation at the new batch.
      const firstNewResult = visibleCount - RESULT_BATCH_SIZE
      const links = content.current?.querySelectorAll<HTMLAnchorElement>('a[href]')
      links?.[firstNewResult]?.focus()
    }
  }, [visibleCount])

  return (
    <ResultGroup title={title} count={results.length}>
      {results.length ? (
        <div className="stack-small" ref={content}>
          {children(results.slice(0, visibleCount))}
          {visibleCount < results.length && (
            <Button
              className="search-results-more"
              variant="secondary"
              aria-label={`Show more ${title.toLowerCase()}`}
              onClick={() => setVisibleCount((count) => count + RESULT_BATCH_SIZE)}
            >
              Show more
            </Button>
          )}
        </div>
      ) : (
        <Text muted>{emptyMessage}</Text>
      )}
    </ResultGroup>
  )
}
