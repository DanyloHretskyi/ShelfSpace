import type { Item, Shelf, User } from '../domain/types'
import type { SortOrder } from '../ui/SortSelect/SortSelect'

const nameOrders = ['name-asc', 'name-desc'] as const
export const itemOrders = ['newest', 'oldest', ...nameOrders] as const
export const shelfOrders = [...itemOrders, 'most-items'] as const

const names = new Intl.Collator('en', { sensitivity: 'base', numeric: true })

function compareNames(a: string, b: string, order: SortOrder) {
  return order === 'name-desc' ? names.compare(b, a) : names.compare(a, b)
}

export function sortItems(items: Item[], order: SortOrder) {
  if (order === 'newest' || order === 'oldest') {
    const direction = order === 'oldest' ? 1 : -1
    return [...items].sort((a, b) =>
      direction * (Date.parse(a.createdAt) - Date.parse(b.createdAt)) || names.compare(a.name, b.name),
    )
  }
  return [...items].sort((a, b) => compareNames(a.name, b.name, order))
}

export function sortShelves(shelves: Shelf[], items: Item[], order: SortOrder) {
  // Shelves have no timestamp. The service returns them in insertion order.
  if (order === 'newest') return [...shelves].reverse()
  if (order === 'oldest') return shelves
  if (order === 'most-items') {
    const counts = new Map<string, number>()
    for (const { shelfId } of items) counts.set(shelfId, (counts.get(shelfId) ?? 0) + 1)
    return [...shelves].sort((a, b) =>
      (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || names.compare(a.title, b.title),
    )
  }
  return [...shelves].sort((a, b) => compareNames(a.title, b.title, order))
}

export function sortCollectors(collectors: User[], order: SortOrder) {
  // Collectors have no dates, so date options fall back to Name A–Z.
  return [...collectors].sort((a, b) => compareNames(a.name, b.name, order))
}
