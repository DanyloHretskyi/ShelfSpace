import type { Item, Shelf } from '../domain/types'
// A decodable 2x2 PNG used by upload interaction stories and integration tests.
export const sampleImageBase64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEUlEQVR4AWM8AQQMQMDEAAUAMKYDJOk+9mYAAAAASUVORK5CYII='
export const storyItem: Item = {
  id: 'example',
  shelfId: 'books',
  ownerId: 'olena',
  name: 'The Hobbit. Illustrated edition',
  description: 'The story of a favorite edition.',
  category: 'Books & Comics',
  tags: ['fantasy'],
  imageUrl: '/images/books.svg',
  createdAt: '2026-10-28T12:00:00Z',
  order: 0,
}
export const storyShelf: Shelf = {
  id: 'books',
  ownerId: 'olena',
  title: 'Stories on paper',
  description: 'Favorite editions.',
  coverUrl: '/images/books.svg',
}
