export interface User {
  id: string
  name: string
  email: string
  avatarUrl: string
  bio: string
  interests: string[]
  followerCount: number
}
export interface Shelf {
  id: string
  ownerId: string
  title: string
  description: string
  coverUrl: string
}
export interface Item {
  id: string
  shelfId: string
  ownerId: string
  name: string
  description: string
  category: string
  tags: string[]
  imageUrl: string
  positionId?: string
  order: number
  createdAt: string
}
export interface ShelfPosition {
  id: string
  shelfId: string
  code: string
  label?: string
}
export interface Comment {
  id: string
  itemId: string
  authorId: string
  text: string
  createdAt: string
}
export interface Session {
  userId: string | null
}
