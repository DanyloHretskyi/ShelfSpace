import type {
  Comment,
  Item,
  Session,
  Shelf,
  User,
} from '../domain/types'

export type CreateItemInput = Omit<
  Item,
  'id' | 'ownerId' | 'createdAt' | 'order' | 'description'
> & { description?: string }
export type CreateShelfInput = Pick<Shelf, 'title' | 'description'> & { coverUrl?: string }
export type UpdateShelfInput = Partial<CreateShelfInput> & { itemOrder?: string[] }
export type ItemMove = 'up' | 'down' | number
export type ProfileInput = Pick<
  User,
  'name' | 'avatarUrl' | 'bio' | 'interests'
>
export interface SearchQuery {
  keyword?: string
  category?: string
  tag?: string
}
export interface SearchResults {
  items: Item[]
  shelves: Shelf[]
  users: User[]
  itemActivity: Record<string, ItemActivity>
}
export interface SocialState {
  saved: boolean
  reacted: boolean
  reactionCount: number
}
export interface ItemCounts {
  commentCount: number
  reactionCount: number
}
export interface ItemActivity extends ItemCounts {
  saved: boolean
}
export type CollectorSummary = Pick<User, 'id' | 'name' | 'avatarUrl'>

export interface ShelfSpaceApi {
  resetDemoData?(): Promise<void>
  login(email: string, password: string): Promise<Session>
  register(name: string, email: string, password: string): Promise<Session>
  logout(): Promise<void>
  getSession(): Promise<Session>
  getUser(id: string): Promise<User | undefined>
  updateProfile(input: ProfileInput): Promise<User>
  getShelves(ownerId?: string): Promise<Shelf[]>
  getShelf(id: string): Promise<Shelf | undefined>
  createShelf(input: CreateShelfInput): Promise<Shelf>
  updateShelf(id: string, input: UpdateShelfInput): Promise<Shelf>
  updateShelfCover(id: string, coverUrl: string): Promise<Shelf>
  deleteShelf(id: string): Promise<void>
  getCategories(): Promise<string[]>
  getItems(shelfId?: string): Promise<Item[]>
  getItem(id: string): Promise<Item | undefined>
  createItem(input: CreateItemInput): Promise<Item>
  updateItem(id: string, input: CreateItemInput): Promise<Item>
  deleteItem(id: string): Promise<void>
  moveItem(id: string, move: ItemMove): Promise<void>
  search(query: SearchQuery): Promise<SearchResults>
  getSaved(): Promise<Item[]>
  getSocialState(itemId: string): Promise<SocialState>
  getItemCounts(itemIds: string[]): Promise<Record<string, ItemCounts>>
  getFollowers(userId: string): Promise<CollectorSummary[]>
  getFollowing(userId: string): Promise<CollectorSummary[]>
  isFollowing(userId: string): Promise<boolean>
  setFollowing(userId: string, following: boolean): Promise<void>
  toggleSaved(itemId: string): Promise<boolean>
  toggleFollow(userId: string): Promise<boolean>
  toggleReaction(itemId: string): Promise<boolean>
  getComments(itemId: string): Promise<Comment[]>
  addComment(itemId: string, text: string): Promise<Comment>
}
