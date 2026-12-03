import type { Comment, Item, Shelf, User } from '../../domain/types'
import { resolveCategory } from '../../domain/categories'
import { seedComments, seedFollows, seedItems, seedShelves, seedUsers } from './data'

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
}

export interface MockRecords {
  state: MockState
  accounts: Map<string, PasswordVerifier>
}

export interface MockRepository {
  read<T>(operation: (records: MockRecords) => T): Promise<T>
  write<T>(operation: (records: MockRecords) => T): Promise<T>
}

export function createSeedRecords(): MockRecords {
  return {
    state: {
      users: structuredClone(seedUsers),
      shelves: structuredClone(seedShelves),
      items: structuredClone(seedItems),
      comments: structuredClone(seedComments),
      saved: new Map([['olena', new Set(['coltrane', 'camera'])]]),
      follows: new Map(seedFollows.map(([id, following]) => [id, new Set(following)])),
      reactions: new Map(),
    },
    accounts: new Map(),
  }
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
