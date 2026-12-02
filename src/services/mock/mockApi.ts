import type { Comment, Item, Session, User } from '../../domain/types'
import type {
  CreateItemInput,
  ProfileInput,
  SearchQuery,
  ShelfSpaceApi,
  CreateShelfInput,
  CreatePositionInput,
} from '../types'
import {
  demoCredentials,
  seedComments,
  seedFollows,
  seedItems,
  seedShelves,
  seedUsers,
  seedPositions,
} from './data'
import { CATEGORIES } from '../catalog'
import {
  RegistrationValidationError,
  validateRegistration,
} from '../registration'

const copy = <T>(value: T): T => structuredClone(value)
const id = () => crypto.randomUUID()

export class InMemoryMockApi implements ShelfSpaceApi {
  private users = copy(seedUsers)
  private shelves = copy(seedShelves)
  private items = copy(seedItems)
  private comments = copy(seedComments)
  private positions = copy(seedPositions)
  private categories = [...CATEGORIES]
  private session: Session = { userId: null }
  private credentials = new Map([
    [demoCredentials.email, demoCredentials.password],
  ])
  private saved = new Map<string, Set<string>>([
    ['olena', new Set(['coltrane', 'camera'])],
  ])
  private follows = new Map<string, Set<string>>(
    seedFollows.map(([userId, following]) => [userId, new Set(following)]),
  )
  private reactions = new Map<string, Set<string>>()
  private me() {
    if (!this.session.userId) throw new Error('Log in to your account.')
    return this.session.userId
  }
  private item(itemId: string) {
    const item = this.items.find((i) => i.id === itemId)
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
  async login(email: string, password: string) {
    const normalized = email.trim().toLowerCase()
    const user = this.users.find((u) => u.email === normalized)
    if (!user || this.credentials.get(normalized) !== password)
      throw new Error('Check your email and password.')
    this.session = { userId: user.id }
    return copy(this.session)
  }
  async register(name: string, email: string, password: string) {
    const normalized = email.trim().toLowerCase()
    const errors = validateRegistration(name, normalized, password)
    if (Object.keys(errors).length) throw new RegistrationValidationError(errors)
    if (this.users.some((u) => u.email === normalized))
      throw new RegistrationValidationError({
        email: 'This email is already registered.',
      })
    const userId = id()
    this.users.push({
      id: userId,
      name: name.trim(),
      email: normalized,
      avatarUrl: '',
      bio: '',
      interests: [],
    })
    this.credentials.set(normalized, password)
    this.shelves.push({
      id: id(),
      ownerId: userId,
      title: 'My first shelf',
      description: 'The beginning of my collection.',
      coverUrl: '/images/books.svg',
    })
    this.session = { userId }
    return copy(this.session)
  }
  async logout() {
    this.session = { userId: null }
  }
  async getSession() {
    return copy(this.session)
  }
  async getUser(userId: string) {
    const user = this.users.find((entry) => entry.id === userId)
    return user && copy(this.withFollowerCount(user))
  }
  async updateProfile(input: ProfileInput) {
    const userId = this.me()
    if (!input.name.trim()) throw new Error('Enter your name.')
    const user = this.users.find((u) => u.id === userId)!
    Object.assign(user, copy(input), { name: input.name.trim() })
    return copy(this.withFollowerCount(user))
  }
  async getShelves(ownerId?: string) {
    return copy(this.shelves.filter((s) => !ownerId || s.ownerId === ownerId))
  }
  async getShelf(shelfId: string) {
    return copy(this.shelves.find((s) => s.id === shelfId))
  }
  private ownShelf(shelfId: string) {
    const shelf = this.shelves.find((s) => s.id === shelfId)
    if (!shelf || shelf.ownerId !== this.me())
      throw new Error('You can only change your own shelves.')
    return shelf
  }
  async createShelf(input: CreateShelfInput) {
    const ownerId = this.me()
    const title = input.title.trim()
    if (!title || title.length > 80)
      throw new Error('Enter a shelf name of 1–80 characters.')
    if (
      this.shelves.some(
        (s) =>
          s.ownerId === ownerId &&
          s.title.toLowerCase() === title.toLowerCase(),
      )
    )
      throw new Error('You already have a shelf with this name.')
    const shelf = {
      id: id(),
      ownerId,
      title,
      description: input.description.trim(),
      coverUrl: '/images/books.svg',
    }
    this.shelves.push(shelf)
    return copy(shelf)
  }
  async getPositions(shelfId: string) {
    if (!this.shelves.some((s) => s.id === shelfId))
      throw new Error('Shelf not found.')
    return copy(this.positions.filter((p) => p.shelfId === shelfId))
  }
  async createPosition(shelfId: string, input: CreatePositionInput) {
    this.ownShelf(shelfId)
    const code = input.code.trim()
    if (!code || code.length > 12)
      throw new Error('Enter a position code of 1–12 characters.')
    if (
      this.positions.some(
        (p) =>
          p.shelfId === shelfId && p.code.toLowerCase() === code.toLowerCase(),
      )
    )
      throw new Error('This shelf already has that position code.')
    const position = { id: id(), shelfId, code, label: input.label?.trim() }
    this.positions.push(position)
    return copy(position)
  }
  async getCategories() {
    return copy(this.categories)
  }
  async createCategory(name: string) {
    this.me()
    const category = name.trim()
    if (!category || category.length > 60)
      throw new Error('Enter a category name of 1–60 characters.')
    if (this.categories.some((c) => c.toLowerCase() === category.toLowerCase()))
      throw new Error('This category already exists. Select it from the list.')
    this.categories.push(category)
    return category
  }
  async getItems(shelfId?: string) {
    return copy(
      this.items
        .filter((i) => !shelfId || i.shelfId === shelfId)
        .sort(
          (a, b) => a.order - b.order || b.createdAt.localeCompare(a.createdAt),
        ),
    )
  }
  async getItem(itemId: string) {
    return copy(this.items.find((i) => i.id === itemId))
  }
  async createItem(input: CreateItemInput): Promise<Item> {
    const userId = this.me()
    this.validateItem(input)
    const item = {
      ...copy(input),
      name: input.name.trim(),
      description: input.description?.trim() ?? '',
      id: id(),
      ownerId: userId,
      order: this.items.filter((i) => i.shelfId === input.shelfId).length,
      createdAt: new Date().toISOString(),
    }
    this.items.push(item)
    return copy(item)
  }
  private validateItem(input: CreateItemInput) {
    this.ownShelf(input.shelfId)
    if (
      ![input.imageUrl, input.name, input.category].every(
        (v) => typeof v === 'string' && v.trim(),
      )
    )
      throw new Error('Complete the required item fields.')
    if (!this.categories.includes(input.category))
      throw new Error('Select an existing category or add a custom category.')
    if (
      input.positionId &&
      !this.positions.some(
        (p) => p.id === input.positionId && p.shelfId === input.shelfId,
      )
    )
      throw new Error('Select a position belonging to the selected shelf.')
  }
  async updateItem(itemId: string, input: CreateItemInput): Promise<Item> {
    const item = this.item(itemId)
    if (item.ownerId !== this.me())
      throw new Error('You can only edit your own items.')
    this.validateItem(input)
    const previousShelf = item.shelfId
    const order =
      previousShelf === input.shelfId
        ? item.order
        : this.items.filter((i) => i.shelfId === input.shelfId).length
    Object.assign(item, copy(input), {
      name: input.name.trim(),
      description: input.description?.trim() ?? item.description,
      order,
    })
    if (previousShelf !== item.shelfId) this.normalizeOrder(previousShelf)
    return copy(item)
  }
  async deleteItem(itemId: string): Promise<void> {
    const userId = this.me()
    const item = this.item(itemId)
    if (item.ownerId !== userId)
      throw new Error('You can only delete your own items.')

    this.items = this.items.filter((entry) => entry.id !== itemId)
    this.comments = this.comments.filter((comment) => comment.itemId !== itemId)
    this.reactions.delete(itemId)
    for (const savedItems of this.saved.values()) savedItems.delete(itemId)
    this.normalizeOrder(item.shelfId)
  }
  private normalizeOrder(shelfId: string) {
    this.items
      .filter((i) => i.shelfId === shelfId)
      .sort((a, b) => a.order - b.order)
      .forEach((item, index) => {
        item.order = index
      })
  }
  async moveItem(itemId: string, direction: 'up' | 'down') {
    const item = this.item(itemId)
    if (item.ownerId !== this.me())
      throw new Error('You can only reorder your own items.')
    this.normalizeOrder(item.shelfId)
    const items = this.items
      .filter((i) => i.shelfId === item.shelfId)
      .sort((a, b) => a.order - b.order)
    const index = items.findIndex((i) => i.id === itemId)
    const next = index + (direction === 'up' ? -1 : 1)
    if (next < 0 || next >= items.length) return
    ;[items[index].order, items[next].order] = [
      items[next].order,
      items[index].order,
    ]
  }
  async search(query: SearchQuery) {
    const keyword = query.keyword?.trim().toLocaleLowerCase('en') ?? ''
    const match = (values: string[]) =>
      values.join(' ').toLocaleLowerCase('en').includes(keyword)
    const items = this.items.filter(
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
    return copy({
      items,
      shelves: this.shelves.filter(
        (s) =>
          match([s.title, s.description]) &&
          (!filtered || items.some((i) => i.shelfId === s.id)),
      ),
      users: this.users
        .filter(
          (u) =>
            match([u.name, u.bio, ...u.interests]) &&
            (!filtered || items.some((i) => i.ownerId === u.id)),
        )
        .map((user) => this.withFollowerCount(user)),
    })
  }
  async getSaved() {
    const userId = this.me()
    return copy(this.items.filter((i) => this.saved.get(userId)?.has(i.id)))
  }
  async getSocialState(itemId: string) {
    this.item(itemId)
    return {
      saved: Boolean(this.saved.get(this.session.userId ?? '')?.has(itemId)),
      reacted: Boolean(
        this.reactions.get(itemId)?.has(this.session.userId ?? ''),
      ),
      reactionCount: this.reactions.get(itemId)?.size ?? 0,
    }
  }
  async toggleSaved(itemId: string) {
    const userId = this.me()
    this.item(itemId)
    return this.toggle(this.saved, userId, itemId)
  }
  private followerIds(userId: string) {
    const followers = new Set<string>()
    for (const [followerId, following] of this.follows) {
      if (following.has(userId)) followers.add(followerId)
    }
    return followers
  }
  private withFollowerCount(user: Omit<User, 'followerCount'>): User {
    return { ...user, followerCount: this.followerIds(user.id).size }
  }
  private collectorSummaries(ids: ReadonlySet<string> | undefined) {
    return this.users
      .filter((user) => ids?.has(user.id))
      .map(({ id, name, avatarUrl }) => ({ id, name, avatarUrl }))
  }
  async getFollowers(userId: string) {
    return this.collectorSummaries(this.followerIds(userId))
  }
  async getFollowing(userId: string) {
    return this.collectorSummaries(this.follows.get(userId))
  }
  async isFollowing(userId: string) {
    return this.follows.get(this.session.userId ?? '')?.has(userId) ?? false
  }
  private updateFollow(followerId: string, userId: string, active: boolean) {
    if (userId === followerId || !this.users.some((user) => user.id === userId))
      throw new Error('You cannot follow this profile.')

    const following = this.follows.get(followerId) ?? new Set<string>()
    if (active) following.add(userId)
    else following.delete(userId)
    this.follows.set(followerId, following)
  }
  async setFollowing(userId: string, active: boolean) {
    this.updateFollow(this.me(), userId, active)
  }
  async toggleFollow(userId: string) {
    const followerId = this.me()
    const active = !this.follows.get(followerId)?.has(userId)
    this.updateFollow(followerId, userId, active)
    return active
  }
  async toggleReaction(itemId: string) {
    const userId = this.me()
    this.item(itemId)
    return this.toggle(this.reactions, itemId, userId)
  }
  async getComments(itemId: string) {
    this.item(itemId)
    return copy(this.comments.filter((c) => c.itemId === itemId))
  }
  async addComment(itemId: string, text: string): Promise<Comment> {
    const authorId = this.me()
    this.item(itemId)
    if (!text.trim()) throw new Error('Write a comment.')
    const comment = {
      id: id(),
      itemId,
      authorId,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    }
    this.comments.push(comment)
    return copy(comment)
  }
}
