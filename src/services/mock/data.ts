import type { Comment, Item, Shelf, User } from '../../domain/types'
import { demoCollections } from './demoCollections'

const demoCollectorIds = demoCollections.map(({ id }) => id)

export const demoCredentials = {
  email: 'demo@shelfspace.app',
  password: 'ShelfSpace123',
}
// Local illustrations keep this prototype independent of external image services.
export const seedUsers: Omit<User, 'followerCount'>[] = [
  {
    id: 'olena',
    name: 'Viktor Shchur',
    email: demoCredentials.email,
    avatarUrl: '',
    bio: 'Collecting things with a story: old editions, warm vinyl sounds, and small worlds on my shelves.',
    interests: ['Books & Comics', 'Vinyl', 'Vintage'],
  },
  {
    id: 'marko',
    name: 'Marko Lisovyi',
    email: 'marko@example.com',
    avatarUrl: '',
    bio: 'Music on vinyl. Stories in the details.',
    interests: ['Memorabilia', 'Figures & Collectibles'],
  },
  {
    id: 'sofia',
    name: 'Sofia Melnyk',
    email: 'sofia@example.com',
    avatarUrl: '',
    bio: 'Paper treasures and objects from the last century.',
    interests: ['Books & Comics', 'Memorabilia'],
  },
  ...demoCollections.map(({ id, name, description, category, tags }) => ({
    id,
    name,
    email: `${id}@example.test`,
    avatarUrl: '',
    bio: description,
    interests: [category, ...tags],
  })),
]
export const seedFollows: [string, string[]][] = [
  ['olena', ['sofia', ...demoCollectorIds.slice(0, -2)]],
  ['marko', ['olena']],
  ['sofia', ['marko']],
  // Offset the lists so the demo shows both mutual and one-way follows.
  ...demoCollectorIds.map((id, index): [string, string[]] => [
    id,
    [
      ...(index >= 2 ? ['olena'] : []),
      demoCollectorIds[(index + 1) % demoCollectorIds.length],
    ],
  ]),
]

export const seedShelves: Shelf[] = [
  {
    id: 'books',
    ownerId: 'olena',
    title: 'Stories on paper',
    description: 'Favorite editions I always come back to.',
    coverUrl: '/images/books.svg',
  },
  {
    id: 'vinyl',
    ownerId: 'olena',
    title: 'Warm sounds',
    description: 'Records for slow evenings.',
    coverUrl: '/images/vinyl.svg',
  },
  {
    id: 'miniatures',
    ownerId: 'olena',
    title: 'Little worlds',
    description: 'Room for future finds.',
    coverUrl: '/images/miniature.svg',
  },
  {
    id: 'jazz',
    ownerId: 'marko',
    title: 'Jazz after midnight',
    description: 'Improvisation preserved on vinyl.',
    coverUrl: '/images/vinyl.svg',
  },
  {
    id: 'vintage',
    ownerId: 'sofia',
    title: 'Objects that remember',
    description: 'Small witnesses to great stories.',
    coverUrl: '/images/camera.svg',
  },
  ...demoCollections.map(({ id, shelf, description, image }) => ({
    id: `${id}-shelf`,
    ownerId: id,
    title: shelf,
    description,
    coverUrl: `/images/${image}.svg`,
  })),
]
export const seedItems: Item[] = [
  {
    id: 'hobbit',
    shelfId: 'books',
    ownerId: 'olena',
    name: 'The Hobbit. Illustrated edition',
    description:
      'My first journey to Middle-earth. An illustrated edition worth revisiting.',
    category: 'Books & Comics',
    tags: ['fantasy', 'illustrations'],
    imageUrl: '/images/books.svg',
    order: 0,
    createdAt: '2026-10-28T12:00:00Z',
  },
  {
    id: 'forest',
    order: 1,
    shelfId: 'books',
    ownerId: 'olena',
    name: 'The Forest Song',
    description: 'Lesya Ukrainka. A special edition from a book fair in Lviv.',
    category: 'Books & Comics',
    tags: ['Ukrainian', 'poetry'],
    imageUrl: '/images/forest.svg',
    createdAt: '2026-10-25T12:00:00Z',
  },
  {
    id: 'kind-blue',
    order: 0,
    shelfId: 'vinyl',
    ownerId: 'olena',
    name: 'Miles Davis — Kind of Blue',
    description:
      'The record that started my jazz collection. Warm sound and a little crackle.',
    category: 'Memorabilia',
    tags: ['jazz', 'classics'],
    imageUrl: '/images/vinyl.svg',
    createdAt: '2026-10-20T12:00:00Z',
  },
  {
    id: 'coltrane',
    order: 0,
    shelfId: 'jazz',
    ownerId: 'marko',
    name: 'John Coltrane — Blue Train',
    description:
      'A reissue of the legendary 1957 session. Found in a small record shop.',
    category: 'Memorabilia',
    tags: ['jazz', 'classics'],
    imageUrl: '/images/record.svg',
    createdAt: '2026-11-01T12:00:00Z',
  },
  {
    id: 'camera',
    order: 0,
    shelfId: 'vintage',
    ownerId: 'sofia',
    name: 'Film camera, 1978',
    description:
      'A mechanical camera from the family archive. Still working and keeping our stories.',
    category: 'Memorabilia',
    tags: ['photography', 'retro'],
    imageUrl: '/images/camera.svg',
    createdAt: '2026-10-30T12:00:00Z',
  },
  {
    id: 'little-house',
    order: 1,
    shelfId: 'vintage',
    ownerId: 'sofia',
    name: 'Little house by the forest',
    description:
      'A handmade ceramic miniature brought home from a trip to the Carpathians.',
    category: 'Figures & Collectibles',
    tags: ['handmade', 'Ukrainian'],
    imageUrl: '/images/miniature.svg',
    createdAt: '2026-10-22T12:00:00Z',
  },
  ...demoCollections.flatMap(({ id, category, tags, image, items }) =>
    items.map((name, order) => ({
      id: `${id}-find-${order + 1}`,
      shelfId: `${id}-shelf`,
      ownerId: id,
      name,
      description: '',
      category,
      tags: [...tags],
      imageUrl: `/images/${image}.svg`,
      order,
      createdAt: '2026-11-06T12:00:00Z',
    })),
  ),
]
export const seedComments: Comment[] = [
  {
    id: 'comment-1',
    itemId: 'coltrane',
    authorId: 'sofia',
    text: 'Wonderful find! The cover is special too.',
    createdAt: '2026-11-02T10:00:00Z',
  },
]
