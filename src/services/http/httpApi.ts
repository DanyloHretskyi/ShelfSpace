import type {
  Comment,
  Item,
  Session,
  Shelf,
  User,
} from '../../domain/types'
import { CATEGORIES } from '../../domain/categories'
import type {
  CollectorSummary,
  CreateItemInput,
  ItemCounts,
  ItemMove,
  ProfileInput,
  SearchQuery,
  SearchResults,
  ShelfSpaceApi,
  SocialState,
  CreateShelfInput,
  UpdateShelfInput,
} from '../types'

// Future REST adapter; deliberately not selected by createApi().
export class HttpShelfSpaceApi implements ShelfSpaceApi {
  private baseUrl: string
  constructor(baseUrl = '/api') {
    this.baseUrl = baseUrl
  }
  private async request<T>(
    path: string,
    method = 'GET',
    body?: unknown,
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      credentials: 'include',
      headers:
        body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    if (!response.ok) throw new Error(`Request failed (${response.status}).`)
    return response.status === 204
      ? (undefined as T)
      : (response.json() as Promise<T>)
  }
  login(email: string, password: string) {
    return this.request<Session>('/auth/login', 'POST', { email, password })
  }
  register(name: string, email: string, password: string) {
    return this.request<Session>('/auth/register', 'POST', {
      name,
      email,
      password,
    })
  }
  logout() {
    return this.request<void>('/auth/logout', 'POST')
  }
  getSession() {
    return this.request<Session>('/auth/session')
  }
  getUser(id: string) {
    return this.request<User | undefined>(`/users/${encodeURIComponent(id)}`)
  }
  updateProfile(input: ProfileInput) {
    return this.request<User>('/users/me', 'PATCH', input)
  }
  getShelves(ownerId?: string) {
    return this.request<Shelf[]>(
      `/shelves${ownerId ? `?ownerId=${encodeURIComponent(ownerId)}` : ''}`,
    )
  }
  getShelf(id: string) {
    return this.request<Shelf | undefined>(`/shelves/${encodeURIComponent(id)}`)
  }
  createShelf(input: CreateShelfInput) {
    return this.request<Shelf>('/shelves', 'POST', input)
  }
  updateShelf(id: string, input: UpdateShelfInput) {
    return this.request<Shelf>(`/shelves/${encodeURIComponent(id)}`, 'PATCH', input)
  }
  updateShelfCover(id: string, coverUrl: string) {
    return this.updateShelf(id, { coverUrl })
  }
  deleteShelf(id: string) {
    return this.request<void>(`/shelves/${encodeURIComponent(id)}`, 'DELETE')
  }
  async getCategories() {
    return [...CATEGORIES]
  }
  getItems(shelfId?: string) {
    return this.request<Item[]>(
      `/items${shelfId ? `?shelfId=${encodeURIComponent(shelfId)}` : ''}`,
    )
  }
  getItem(id: string) {
    return this.request<Item | undefined>(`/items/${encodeURIComponent(id)}`)
  }
  createItem(input: CreateItemInput) {
    return this.request<Item>('/items', 'POST', input)
  }
  updateItem(id: string, input: CreateItemInput) {
    return this.request<Item>(
      `/items/${encodeURIComponent(id)}`,
      'PATCH',
      input,
    )
  }
  deleteItem(id: string) {
    return this.request<void>(`/items/${encodeURIComponent(id)}`, 'DELETE')
  }
  moveItem(id: string, move: ItemMove) {
    return this.request<void>(
      `/items/${encodeURIComponent(id)}/order`,
      'PATCH',
      typeof move === 'number' ? { position: move } : { direction: move },
    )
  }
  search(query: SearchQuery) {
    const params = new URLSearchParams()
    Object.entries(query).forEach(([key, value]) => {
      if (value) params.set(key, value)
    })
    return this.request<SearchResults>(`/search?${params}`)
  }
  getSaved() {
    return this.request<Item[]>('/users/me/saved')
  }
  getSocialState(id: string) {
    return this.request<SocialState>(`/items/${encodeURIComponent(id)}/social`)
  }
  getItemCounts(itemIds: string[]) {
    return this.request<Record<string, ItemCounts>>('/items/counts', 'POST', {
      itemIds,
    })
  }
  getFollowers(id: string) {
    return this.request<CollectorSummary[]>(
      `/users/${encodeURIComponent(id)}/followers`,
    )
  }
  getFollowing(id: string) {
    return this.request<CollectorSummary[]>(
      `/users/${encodeURIComponent(id)}/followed-users`,
    )
  }
  isFollowing(id: string) {
    return this.request<boolean>(`/users/${encodeURIComponent(id)}/following`)
  }
  setFollowing(id: string, following: boolean) {
    return this.request<void>(
      `/users/${encodeURIComponent(id)}/follow`,
      following ? 'PUT' : 'DELETE',
    )
  }
  toggleSaved(id: string) {
    return this.request<boolean>(
      `/items/${encodeURIComponent(id)}/saved`,
      'POST',
    )
  }
  toggleFollow(id: string) {
    return this.request<boolean>(
      `/users/${encodeURIComponent(id)}/follow`,
      'POST',
    )
  }
  toggleReaction(id: string) {
    return this.request<boolean>(
      `/items/${encodeURIComponent(id)}/reaction`,
      'POST',
    )
  }
  getComments(id: string) {
    return this.request<Comment[]>(`/items/${encodeURIComponent(id)}/comments`)
  }
  addComment(id: string, text: string) {
    return this.request<Comment>(
      `/items/${encodeURIComponent(id)}/comments`,
      'POST',
      { text },
    )
  }
}
