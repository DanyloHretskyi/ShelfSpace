import type { Comment, Item, Shelf, User } from '../../domain/types'
import { CATEGORIES } from '../catalog'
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
  categories: string[]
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
      categories: [...CATEGORIES],
      saved: new Map([['olena', new Set(['coltrane', 'camera'])]]),
      follows: new Map(seedFollows.map(([id, following]) => [id, new Set(following)])),
      reactions: new Map(),
    },
    accounts: new Map(),
  }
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
