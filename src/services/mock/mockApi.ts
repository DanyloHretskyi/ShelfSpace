import type { Comment, Item, Session, Shelf, User } from '../../domain/types'
import { CATEGORIES } from '../../domain/categories'
import { getItemNameLengthError } from '../../domain/items'
import type {
  CreateItemInput,
  ItemCounts,
  ItemMove,
  ProfileInput,
  SearchQuery,
  SearchResults,
  ShelfSpaceApi,
  CreateShelfInput,
  UpdateShelfInput,
} from '../types'
import { RegistrationValidationError, validateRegistration } from '../registration'
import { demoCredentials } from './data'
import { memorySession } from './localSession'
import type { SessionStore } from './localSession'
import { createSeedRecords, MemoryMockRepository } from './mockState'
import type { MockRepository, MockState, StoredImage, StoredItem, StoredShelf, StoredUser } from './mockState'
import { createVerifier, matchesVerifier } from './passwordVerifier'
import type { StoredImages } from './storedImages'

const copy = <T>(value: T): T => structuredClone(value)
const id = () => crypto.randomUUID()

export class MockShelfSpaceApi implements ShelfSpaceApi {
  private repository: MockRepository
  private session: SessionStore
  private images?: StoredImages

  constructor(repository: MockRepository = new MemoryMockRepository(), session = memorySession(), images?: StoredImages) {
    this.repository = repository
    this.session = session
    this.images = images
  }

  private read<T>(operation: (state: MockState) => T) {
    return this.repository.read(({ state }) => operation(state))
  }

  private async write<T>(operation: (state: MockState) => T) {
    const { result, state } = await this.repository.write(({ state }) => ({
      result: operation(state), state,
    }))
    this.images?.prune(state)
    return result
  }

  private imageUrl(image: StoredImage): string {
    return typeof image === 'string' ? image : this.images!.url(image)
  }

  private viewItem(item: StoredItem): Item {
    return { ...item, imageUrl: this.imageUrl(item.imageUrl) }
  }

  private viewShelf({ customCover, ...shelf }: StoredShelf): Shelf {
    if (!customCover) return shelf
    const coverUrl = this.imageUrl(customCover)
    return { ...shelf, coverUrl, customCoverUrl: coverUrl }
  }

  private me(state: MockState) {
    const userId = this.session.get()
    if (!userId || !state.users.some(({ id }) => id === userId)) throw new Error('Log in to your account.')
    return userId
  }

  private item(state: MockState, itemId: string) {
    const item = state.items.find((i) => i.id === itemId)
    if (!item) throw new Error('Item not found.')
    return item
  }
  private toggle(map: Map<string, Set<string>>, key: string, value: string) {
    const values = map.get(key) ?? new Set<string>()
    const active = !values.has(value)
    if (active) values.add(value)
    else values.delete(value)
    map.set(key, values)
    return active
  }
  async login(email: string, password: string): Promise<Session> {
    const normalized = email.trim().toLowerCase()
    const account = await this.repository.read(({ state, accounts }) => {
      const user = state.users.find((u) => u.email === normalized)
      return user && { userId: user.id, verifier: accounts.get(user.id) }
    })
    const valid = account?.userId === 'olena'
      ? password === demoCredentials.password
      : account?.verifier && await matchesVerifier(password, account.verifier)
    if (!account || !valid) throw new Error('Check your email and password.')
    this.session.set(account.userId)
    return { userId: account.userId }
  }

  async register(name: string, email: string, password: string): Promise<Session> {
    const normalized = email.trim().toLowerCase()
    const errors = validateRegistration(name, normalized, password)
    if (Object.keys(errors).length) throw new RegistrationValidationError(errors)
    const verifier = await createVerifier(password)
    const userId = id()
    await this.repository.write(({ state, accounts }) => {
      if (state.users.some((u) => u.email === normalized))
        throw new RegistrationValidationError({ email: 'This email is already registered.' })
      state.users.push({
        id: userId,
        name: name.trim(),
        email: normalized,
        avatarUrl: '',
        bio: '',
        interests: [],
      })
      accounts.set(userId, verifier)
    })
    this.session.set(userId)
    return { userId }
  }

  async logout() {
    this.session.set(null)
  }

  async getSession(): Promise<Session> {
    const userId = this.session.get()
    const exists = await this.read((state) => state.users.some(({ id }) => id === userId))
    if (!exists && userId && this.session.get() === userId) this.session.set(null)
    return { userId: exists ? userId : null }
  }

  async resetDemoData() {
    const records = createSeedRecords()
    await this.repository.write((current) => { Object.assign(current, records) })
    this.images?.prune(records.state)
    this.session.set(null)
  }

  async getUser(userId: string) {
    return this.read((state) => {
      const user = state.users.find((entry) => entry.id === userId)
      return user && copy(this.withFollowerCount(state, user))
    })
  }
  async updateProfile(input: ProfileInput) {
    const { user, followerCount } = await this.write((state) => {
      const userId = this.me(state)
      if (!input.name.trim()) throw new Error('Enter your name.')
      const user = state.users.find((u) => u.id === userId)!
      Object.assign(user, copy(input), {
        name: input.name.trim(),
        avatarUrl: this.images?.store(input.avatarUrl) ?? input.avatarUrl,
      })
      return { user: copy(user), followerCount: this.followerIds(state, userId).size }
    })
    return { ...user, avatarUrl: this.imageUrl(user.avatarUrl), followerCount }
  }
  async getShelves(ownerId?: string) {
    return this.read((state) => {
      return state.shelves.filter((s) => !ownerId || s.ownerId === ownerId).map((shelf) => this.viewShelf(shelf))
    })
  }
  async getShelf(shelfId: string) {
    return this.read((state) => {
      const shelf = state.shelves.find((s) => s.id === shelfId)
      return shelf && this.viewShelf(shelf)
    })
  }
  private ownShelf(state: MockState, shelfId: string) {
    const shelf = state.shelves.find((s) => s.id === shelfId)
    if (!shelf || shelf.ownerId !== this.me(state))
      throw new Error('You can only change your own shelves.')
    return shelf
  }
  private shelfTitle(state: MockState, ownerId: string, name: string, shelfId?: string) {
    const title = name.trim()
    if (!title || title.length > 80)
      throw new Error('Enter a shelf name of 1–80 characters.')
    if (state.shelves.some((shelf) => shelf.ownerId === ownerId && shelf.id !== shelfId &&
      shelf.title.toLowerCase() === title.toLowerCase()))
      throw new Error('You already have a shelf with this name.')
    return title
  }
  async createShelf(input: CreateShelfInput) {
    const shelf = await this.write((state) => {
      const ownerId = this.me(state)
      const title = this.shelfTitle(state, ownerId, input.title)
      const cover = input.coverUrl?.trim()
      const shelf: StoredShelf = {
        id: id(),
        ownerId,
        title,
        description: input.description.trim(),
        coverUrl: '/images/books.svg',
        customCover: cover ? this.images?.store(cover) ?? cover : undefined,
      }
      state.shelves.push(shelf)
      return copy(shelf)
    })
    return this.viewShelf(shelf)
  }
  async updateShelf(shelfId: string, input: UpdateShelfInput) {
    const shelf = await this.write((state) => {
      const shelf = this.ownShelf(state, shelfId)
      if (input.itemOrder) {
        const items = state.items.filter((item) => item.shelfId === shelfId)
        const positions = new Map(input.itemOrder.map((id, index) => [id, index]))
        if (positions.size !== input.itemOrder.length || positions.size !== items.length ||
            items.some((item) => !positions.has(item.id) || item.ownerId !== shelf.ownerId)) {
          throw new Error('The order must include each item on this shelf exactly once. Refresh the shelf if its items changed.')
        }
        for (const item of items) item.order = positions.get(item.id)!
      }
      if (input.title !== undefined)
        shelf.title = this.shelfTitle(state, shelf.ownerId, input.title, shelf.id)
      if (input.description !== undefined) shelf.description = input.description.trim()
      if (input.coverUrl !== undefined) {
        const cover = input.coverUrl.trim()
        if (cover) shelf.customCover = this.images?.store(cover) ?? cover
        else delete shelf.customCover
      }
      return copy(shelf)
    })
    return this.viewShelf(shelf)
  }
  updateShelfCover(shelfId: string, coverUrl: string) {
    return this.updateShelf(shelfId, { coverUrl })
  }
  async deleteShelf(shelfId: string): Promise<void> {
    return this.write((state) => {
      this.ownShelf(state, shelfId)
      const itemIds = new Set(
        state.items.filter((item) => item.shelfId === shelfId).map((item) => item.id),
      )
      this.removeItems(state, itemIds)
      state.shelves = state.shelves.filter((shelf) => shelf.id !== shelfId)
    })
  }
  async getCategories() {
    return [...CATEGORIES]
  }
  async getItems(shelfId?: string) {
    return this.read((state) => {
      return copy(
        state.items
          .filter((i) => !shelfId || i.shelfId === shelfId)
          .sort(
            (a, b) => a.order - b.order || b.createdAt.localeCompare(a.createdAt),
          )
          .map((item) => this.viewItem(item)),
      )
    })
  }
  async getItem(itemId: string) {
    return this.read((state) => {
      const item = state.items.find((i) => i.id === itemId)
      return item && copy(this.viewItem(item))
    })
  }
  async createItem(input: CreateItemInput): Promise<Item> {
    const item = await this.write((state) => {
      const userId = this.me(state)
      this.validateItem(state, input)
      const item: StoredItem = {
        ...copy(input),
        imageUrl: this.images?.store(input.imageUrl) ?? input.imageUrl,
        name: input.name.trim(),
        description: input.description?.trim() ?? '',
        id: id(),
        ownerId: userId,
        order: state.items.filter((i) => i.shelfId === input.shelfId).length,
        createdAt: new Date().toISOString(),
      }
      state.items.push(item)
      return copy(item)
    })
    return this.viewItem(item)
  }
  private validateItem(state: MockState, input: CreateItemInput, previousName?: string) {
    this.ownShelf(state, input.shelfId)
    if (
      ![input.imageUrl, input.name, input.category].every(
        (v) => typeof v === 'string' && v.trim(),
      )
    )
      throw new Error('Complete the required item fields.')
    const nameError = getItemNameLengthError(input.name, previousName)
    if (nameError) throw new Error(nameError)
    if (!CATEGORIES.includes(input.category))
      throw new Error('Select a category from the list.')
  }
  async updateItem(itemId: string, input: CreateItemInput): Promise<Item> {
    const item = await this.write((state) => {
      const item = this.item(state, itemId)
      if (item.ownerId !== this.me(state))
        throw new Error('You can only edit your own items.')
      this.validateItem(state, input, item.name)
      const previousShelf = item.shelfId
      const order =
        previousShelf === input.shelfId
          ? item.order
          : state.items.filter((i) => i.shelfId === input.shelfId).length
      Object.assign(item, copy(input), {
        imageUrl: this.images?.store(input.imageUrl) ?? input.imageUrl,
        name: input.name.trim(),
        description: input.description?.trim() ?? item.description,
        order,
      })
      if (previousShelf !== item.shelfId) this.normalizeOrder(state, previousShelf)
      return copy(item)
    })
    return this.viewItem(item)
  }
  async deleteItem(itemId: string): Promise<void> {
    return this.write((state) => {
      const userId = this.me(state)
      const item = this.item(state, itemId)
      if (item.ownerId !== userId)
        throw new Error('You can only delete your own items.')

      this.removeItems(state, new Set([itemId]))
      this.normalizeOrder(state, item.shelfId)
    })
  }
  private removeItems(state: MockState, itemIds: ReadonlySet<string>) {
    if (!itemIds.size) return
    state.items = state.items.filter((item) => !itemIds.has(item.id))
    state.comments = state.comments.filter((comment) => !itemIds.has(comment.itemId))
    for (const itemId of itemIds) state.reactions.delete(itemId)
    for (const savedItems of state.saved.values()) {
      for (const itemId of itemIds) savedItems.delete(itemId)
    }
  }
  private itemsInOrder(state: MockState, shelfId: string) {
    return state.items
      .filter((i) => i.shelfId === shelfId)
      .sort((a, b) => a.order - b.order)
  }
  private normalizeOrder(state: MockState, shelfId: string) {
    this.itemsInOrder(state, shelfId).forEach((item, index) => { item.order = index })
  }
  async moveItem(itemId: string, move: ItemMove) {
    return this.write((state) => {
      const item = this.item(state, itemId)
      if (item.ownerId !== this.me(state))
        throw new Error('You can only reorder your own items.')
      this.ownShelf(state, item.shelfId)
      const items = this.itemsInOrder(state, item.shelfId)
      const index = items.indexOf(item)
      if (typeof move === 'number' && (!Number.isInteger(move) || move < 1 || move > items.length))
        throw new Error(`Enter a position from 1 to ${items.length}.`)
      const next = typeof move === 'number' ? move - 1 : index + (move === 'up' ? -1 : 1)
      if (next >= 0 && next < items.length && next !== index) {
        items.splice(index, 1)
        items.splice(next, 0, item)
      }
      items.forEach((entry, position) => { entry.order = position })
    })
  }
  async search(query: SearchQuery): Promise<SearchResults> {
    return this.read((state) => {
      const keyword = query.keyword?.trim().toLocaleLowerCase('en') ?? ''
      const match = (values: string[]) =>
        values.join(' ').toLocaleLowerCase('en').includes(keyword)
      const items = state.items.filter(
        (i) =>
          match([i.name, i.description, ...i.tags]) &&
          (!query.category || i.category === query.category) &&
          (!query.tag ||
            i.tags.some((t) =>
              t
                .toLocaleLowerCase('en')
                .includes(query.tag!.trim().toLocaleLowerCase('en')),
            )),
      )
      const filtered = Boolean(query.category || query.tag)
      const counts = this.readItemCounts(state, items.map(({ id }) => id))
      const savedItems = state.saved.get(this.session.get() ?? '')

      return copy({
        items: items.map((item) => this.viewItem(item)),
        itemActivity: Object.fromEntries(
          items.map(({ id }) => [
            id,
            { ...counts[id], saved: savedItems?.has(id) ?? false },
          ] as const),
        ),
        shelves: state.shelves
          .filter((s) => match([s.title, s.description]) && (!filtered || items.some((i) => i.shelfId === s.id)))
          .map((shelf) => this.viewShelf(shelf)),
        users: state.users
          .filter(
            (u) =>
              match([u.name, u.bio, ...u.interests]) &&
              (!filtered || items.some((i) => i.ownerId === u.id)),
          )
          .map((user) => this.withFollowerCount(state, user)),
      })
    })
  }
  async getSaved() {
    return this.read((state) => {
      const userId = this.me(state)
      const saved = state.saved.get(userId)
      return copy(state.items.filter((item) => saved?.has(item.id)).map((item) => this.viewItem(item)))
    })
  }
  async getSocialState(itemId: string) {
    return this.read((state) => {
      this.item(state, itemId)
      return {
        saved: Boolean(state.saved.get(this.session.get() ?? '')?.has(itemId)),
        reacted: Boolean(
          state.reactions.get(itemId)?.has(this.session.get() ?? ''),
        ),
        reactionCount: state.reactions.get(itemId)?.size ?? 0,
      }
    })
  }
  private readItemCounts(state: MockState, itemIds: string[]): Record<string, ItemCounts> {
    const ids = new Set(itemIds)
    const commentCounts = new Map<string, number>()
    for (const { itemId } of state.comments) {
      if (ids.has(itemId))
        commentCounts.set(itemId, (commentCounts.get(itemId) ?? 0) + 1)
    }

    return Object.fromEntries(
      [...ids].map((id) => [
        id,
        {
          commentCount: commentCounts.get(id) ?? 0,
          reactionCount: state.reactions.get(id)?.size ?? 0,
        },
      ] as const),
    )
  }
  async getItemCounts(itemIds: string[]) {
    return this.read((state) => {
      return this.readItemCounts(state, itemIds)
    })
  }
  async toggleSaved(itemId: string) {
    return this.write((state) => {
      const userId = this.me(state)
      this.item(state, itemId)
      return this.toggle(state.saved, userId, itemId)
    })
  }
  private followerIds(state: MockState, userId: string) {
    const followers = new Set<string>()
    for (const [followerId, following] of state.follows) {
      if (following.has(userId)) followers.add(followerId)
    }
    return followers
  }
  private withFollowerCount(state: MockState, user: StoredUser): User {
    return { ...user, avatarUrl: this.imageUrl(user.avatarUrl), followerCount: this.followerIds(state, user.id).size }
  }
  private collectorSummaries(state: MockState, ids: ReadonlySet<string> | undefined) {
    return state.users
      .filter((user) => ids?.has(user.id))
      .map(({ id, name, avatarUrl }) => ({ id, name, avatarUrl: this.imageUrl(avatarUrl) }))
  }
  async getFollowers(userId: string) {
    return this.read((state) => {
      return this.collectorSummaries(state, this.followerIds(state, userId))
    })
  }
  async getFollowing(userId: string) {
    return this.read((state) => {
      return this.collectorSummaries(state, state.follows.get(userId))
    })
  }
  async isFollowing(userId: string) {
    return this.read((state) => {
      return state.follows.get(this.session.get() ?? '')?.has(userId) ?? false
    })
  }
  private updateFollow(state: MockState, followerId: string, userId: string, active: boolean) {
    if (userId === followerId || !state.users.some((user) => user.id === userId))
      throw new Error('You cannot follow this profile.')

    const following = state.follows.get(followerId) ?? new Set<string>()
    if (active) following.add(userId)
    else following.delete(userId)
    state.follows.set(followerId, following)
  }
  async setFollowing(userId: string, active: boolean) {
    return this.write((state) => {
      this.updateFollow(state, this.me(state), userId, active)
    })
  }
  async toggleFollow(userId: string) {
    return this.write((state) => {
      const followerId = this.me(state)
      const active = !state.follows.get(followerId)?.has(userId)
      this.updateFollow(state, followerId, userId, active)
      return active
    })
  }
  async toggleReaction(itemId: string) {
    return this.write((state) => {
      const userId = this.me(state)
      this.item(state, itemId)
      return this.toggle(state.reactions, itemId, userId)
    })
  }
  async getComments(itemId: string) {
    return this.read((state) => {
      this.item(state, itemId)
      return copy(state.comments.filter((c) => c.itemId === itemId))
    })
  }
  async addComment(itemId: string, text: string): Promise<Comment> {
    return this.write((state) => {
      const authorId = this.me(state)
      this.item(state, itemId)
      if (!text.trim()) throw new Error('Write a comment.')
      const comment = {
        id: id(),
        itemId,
        authorId,
        text: text.trim(),
        createdAt: new Date().toISOString(),
      }
      state.comments.push(comment)
      return copy(comment)
    })
  }
}

export { MockShelfSpaceApi as InMemoryMockApi }
