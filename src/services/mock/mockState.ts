import type { Comment, Item, Shelf, User } from '../../domain/types'
import { CATEGORIES } from '../catalog'
import { seedFollows, seedItems, seedShelves, seedUsers } from './data'
import { seedAdditionalFollows, seedComments, seedReactions } from './demoActivity'

const DEMO_ACTIVITY_VERSION = 2

export type StoredImage = string | { id: string; blob: Blob }
export type StoredUser = Omit<User, 'avatarUrl' | 'followerCount'> & { avatarUrl: StoredImage }
export type StoredItem = Omit<Item, 'imageUrl'> & { imageUrl: StoredImage }

export interface PasswordVerifier {
  salt: Uint8Array<ArrayBuffer>
  hash: ArrayBuffer
}

export interface MockState {
  users: StoredUser[]
  shelves: Shelf[]
  items: StoredItem[]
  comments: Comment[]
  categories: string[]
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

export function applyDemoActivity(state: MockState): boolean {
  const version = state.demoActivityVersion ?? 0
  if (version >= DEMO_ACTIVITY_VERSION) return false

  const userIds = new Set(state.users.map(({ id }) => id))
  if (version < 1) addDemoItemActivity(state, userIds)
  if (version < 2) addDemoFollows(state, userIds)
  state.demoActivityVersion = DEMO_ACTIVITY_VERSION
  return true
}

export function createSeedRecords(): MockRecords {
  const state: MockState = {
    users: structuredClone(seedUsers),
    shelves: structuredClone(seedShelves),
    items: structuredClone(seedItems),
    comments: [],
    categories: [...CATEGORIES],
    saved: new Map([['olena', new Set(['coltrane', 'camera'])]]),
    follows: new Map(seedFollows.map(([id, following]) => [id, new Set(following)])),
    reactions: new Map(),
  }
  applyDemoActivity(state)
  return { state, accounts: new Map() }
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
