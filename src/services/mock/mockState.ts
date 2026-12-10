import type { Comment, Item, Shelf, User } from '../../domain/types'
import { resolveCategory } from '../../domain/categories'
import { demoAvatarUrl, seedFollows, seedItems, seedShelves, seedUsers } from './data'
import { seedAdditionalFollows, seedComments, seedReactions } from './demoActivity'
import { viktorDemoCollections } from './viktorCollection'

const DEMO_ACTIVITY_VERSION = 5

export type StoredImage = string | { id: string; blob: Blob }
export type StoredUser = Omit<User, 'avatarUrl' | 'followerCount'> & { avatarUrl: StoredImage }
export type StoredItem = Omit<Item, 'imageUrl'> & { imageUrl: StoredImage }
export type StoredShelf = Omit<Shelf, 'customCoverUrl'> & { customCover?: StoredImage }

export interface PasswordVerifier {
  salt: Uint8Array<ArrayBuffer>
  hash: ArrayBuffer
}

export interface MockState {
  users: StoredUser[]
  shelves: StoredShelf[]
  items: StoredItem[]
  comments: Comment[]
  saved: Map<string, Set<string>>
  follows: Map<string, Set<string>>
  reactions: Map<string, Set<string>>
  demoActivityVersion?: number
}

export interface MockRecords {
  state: MockState
  accounts: Map<string, PasswordVerifier>
}

export interface MockRepository {
  read<T>(operation: (records: MockRecords) => T): Promise<T>
  write<T>(operation: (records: MockRecords) => T): Promise<T>
}

function addDemoItemActivity(state: MockState, userIds: ReadonlySet<string>) {
  const itemIds = new Set(state.items.map(({ id }) => id))
  const commentIds = new Set(state.comments.map(({ id }) => id))
  for (const comment of seedComments) {
    if (itemIds.has(comment.itemId) && userIds.has(comment.authorId) && !commentIds.has(comment.id))
      state.comments.push({ ...comment })
  }

  for (const [itemId, authorIds] of Object.entries(seedReactions)) {
    if (!itemIds.has(itemId)) continue
    const reactions = state.reactions.get(itemId) ?? new Set<string>()
    for (const authorId of authorIds) {
      if (userIds.has(authorId)) reactions.add(authorId)
    }
    if (reactions.size) state.reactions.set(itemId, reactions)
  }
}

function addDemoFollows(state: MockState, userIds: ReadonlySet<string>) {
  for (const [followerId, followedIds] of Object.entries(seedAdditionalFollows)) {
    if (!userIds.has(followerId)) continue
    const following = state.follows.get(followerId) ?? new Set<string>()
    for (const followedId of followedIds) {
      if (userIds.has(followedId) && followedId !== followerId) following.add(followedId)
    }
    if (following.size) state.follows.set(followerId, following)
  }
}

function arrangeViktorCollection(state: MockState, version: number) {
  const destinations = state.shelves.filter(({ id, ownerId }) =>
    ownerId === 'olena' && ['books', 'vinyl', 'miniatures'].includes(id),
  )
  if (!destinations.length) return

  for (const { destinationId, legacyShelf, items } of viktorDemoCollections) {
    const destination = destinations.find(({ id }) => id === destinationId) ?? destinations[0]
    let order = state.items.filter(({ shelfId }) => shelfId === destination.id).length
    if (version < 3) {
      const existingIds = new Set(state.items.map(({ id }) => id))
      for (const item of items) {
        if (!existingIds.has(item.id)) {
          state.items.push({ ...structuredClone(item), shelfId: destination.id, order: order++ })
        }
      }
      continue
    }

    const shelf = state.shelves.find(({ id }) => id === legacyShelf.id)
    if (!shelf || shelf.ownerId !== legacyShelf.ownerId || shelf.title !== legacyShelf.title ||
        shelf.description !== legacyShelf.description || shelf.coverUrl !== legacyShelf.coverUrl || shelf.customCover) continue

    const legacyItems = state.items.filter(({ shelfId }) => shelfId === shelf.id)
    if (legacyItems.some(({ id }) => !items.some((item) => item.id === id))) continue

    for (const item of legacyItems.sort((a, b) => a.order - b.order)) {
      item.shelfId = destination.id
      item.order = order++
    }
    state.shelves = state.shelves.filter(({ id }) => id !== shelf.id)
  }
}

export function applyDemoActivity(state: MockState): boolean {
  const version = state.demoActivityVersion ?? 0
  if (version >= DEMO_ACTIVITY_VERSION) return false

  const userIds = new Set(state.users.map(({ id }) => id))
  if (version < 1) addDemoItemActivity(state, userIds)
  if (version < 2) addDemoFollows(state, userIds)
  if (version < 4 && userIds.has('olena')) arrangeViktorCollection(state, version)
  if (version < 5) {
    const demoUser = state.users.find(({ id }) => id === 'olena')
    if (demoUser && !demoUser.avatarUrl) demoUser.avatarUrl = demoAvatarUrl
  }
  state.demoActivityVersion = DEMO_ACTIVITY_VERSION
  return true
}

export function createSeedRecords(): MockRecords {
  const state: MockState = {
    users: structuredClone(seedUsers),
    shelves: structuredClone(seedShelves),
    items: structuredClone(seedItems),
    comments: [],
    saved: new Map([['olena', new Set([
      'coltrane', 'camera', 'andrii-find-1', 'iryna-find-1',
      'kateryna-find-1', 'taras-find-1', 'marta-find-1', 'alina-find-1',
    ])]]),
    follows: new Map(seedFollows.map(([id, following]) => [id, new Set(following)])),
    reactions: new Map(),
  }
  applyDemoActivity(state)
  return { state, accounts: new Map() }
}

const seedCategories = new Map(seedItems.map(({ id, category }) => [id, category]))
const formerSeedCategories = new Map([
  ['kind-blue', 'Memorabilia'],
  ['coltrane', 'Memorabilia'],
  ['camera', 'Memorabilia'],
  ['little-house', 'Figures & Collectibles'],
  ['andrii-find-1', 'Memorabilia'],
  ['andrii-find-2', 'Memorabilia'],
  ['kateryna-find-1', 'Tech'],
  ['kateryna-find-2', 'Tech'],
  ['taras-find-1', 'Figures & Collectibles'],
  ['taras-find-2', 'Figures & Collectibles'],
  ['roman-find-1', 'Memorabilia'],
  ['mykola-find-1', 'Games'],
  ['denys-find-1', 'Tech'],
])

export function migrateLegacyCategories(state: MockState & { categories?: string[] }): boolean {
  if (!('categories' in state)) return false

  for (const item of state.items) {
    const oldCategory = item.category.trim()
    const category = formerSeedCategories.get(item.id) === oldCategory
      ? seedCategories.get(item.id)
      : resolveCategory(oldCategory)
    if (!category && oldCategory && !item.tags.some((tag) => tag.toLowerCase() === oldCategory.toLowerCase())) {
      item.tags.push(oldCategory)
    }
    item.category = category ?? 'Other'
  }
  delete state.categories
  return true
}

export class MemoryMockRepository implements MockRepository {
  private records = createSeedRecords()

  async read<T>(operation: (records: MockRecords) => T): Promise<T> {
    return operation(this.records)
  }

  async write<T>(operation: (records: MockRecords) => T): Promise<T> {
    const next = structuredClone(this.records)
    const result = operation(next)
    this.records = next
    return result
  }
}
