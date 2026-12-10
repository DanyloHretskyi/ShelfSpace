import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import test from 'node:test'
import { InMemoryMockApi, MockShelfSpaceApi } from '../src/services/mock/mockApi'
import { applyDemoActivity, createSeedRecords, MemoryMockRepository, migrateLegacyCategories } from '../src/services/mock/mockState'
import type { MockState } from '../src/services/mock/mockState'
import { viktorDemoCollections } from '../src/services/mock/viktorCollection'
import { memorySession } from '../src/services/mock/localSession'
import { StoredImages } from '../src/services/mock/storedImages'
import { HttpShelfSpaceApi } from '../src/services/http/httpApi'
import { DEMO_EMAIL, DEMO_PASSWORD } from '../src/services/catalog'
import { CATEGORIES } from '../src/domain/categories'
import { validateImage } from '../src/ui/ImagePicker/imageValidation'
if (!globalThis.crypto)
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto })
const payload = {
  shelfId: 'books',
  name: 'New book',
  description: 'Found in Lviv.',
  category: 'Books & Comics',
  tags: ['new'],
  imageUrl: '/images/books.svg',
}
async function signedIn() {
  const api = new InMemoryMockApi()
  await api.login(DEMO_EMAIL, DEMO_PASSWORD)
  return api
}

test('the default avatar is added once to an existing demo profile with no avatar', () => {
  const { state } = createSeedRecords()
  state.demoActivityVersion = 4
  const viktor = state.users.find(({ id }) => id === 'olena')!
  viktor.avatarUrl = ''
  const before = structuredClone(state)

  assert.equal(applyDemoActivity(state), true)
  before.users.find(({ id }) => id === 'olena')!.avatarUrl = '/images/viktor-avatar.png'
  assert.deepEqual(state, { ...before, demoActivityVersion: 5 })

  viktor.avatarUrl = ''
  assert.equal(applyDemoActivity(state), false)
  assert.equal(viktor.avatarUrl, '')
})

test('adding the default demo avatar preserves a custom URL or uploaded blob', () => {
  for (const avatarUrl of ['/images/forest.svg', { id: 'custom', blob: new Blob(['avatar']) }]) {
    const { state } = createSeedRecords()
    state.demoActivityVersion = 4
    const viktor = state.users.find(({ id }) => id === 'olena')!
    viktor.avatarUrl = avatarUrl

    assert.equal(applyDemoActivity(state), true)
    assert.equal(viktor.avatarUrl, avatarUrl)
  }
})

test('adding demo activity preserves existing comments and likes and skips deleted items', () => {
  const { state } = createSeedRecords()
  delete state.demoActivityVersion
  state.items = state.items.filter(({ id }) => id !== 'camera')
  state.comments = state.comments.filter(({ id }) => id === 'comment-1')
  const existingComment = {
    id: 'existing-comment',
    itemId: 'hobbit',
    authorId: 'olena',
    text: 'My note about this edition.',
    createdAt: '2026-12-01T10:00:00Z',
  }
  state.comments.push(existingComment)
  state.reactions = new Map([['hobbit', new Set(['olena', 'marta'])]])

  assert.equal(applyDemoActivity(state), true)
  assert.deepEqual(state.comments.find(({ id }) => id === existingComment.id), existingComment)
  assert.equal(state.comments.filter(({ id }) => id === 'comment-1').length, 1)
  assert.equal(state.comments.some(({ itemId }) => itemId === 'camera'), false)
  assert.equal(state.reactions.has('camera'), false)
  const hobbitLikes = state.reactions.get('hobbit')!
  assert.equal(hobbitLikes.has('olena'), true)
  assert.equal(hobbitLikes.size, 5)

  hobbitLikes.delete('marta')
  assert.equal(applyDemoActivity(state), false)
  assert.equal(hobbitLikes.has('marta'), false)
})

test('adding demo followers preserves existing follows and skips previously applied item activity', () => {
  const { state } = createSeedRecords()
  state.demoActivityVersion = 1
  state.follows = new Map([
    ['olena', new Set(['veronika'])],
    ['marko', new Set(['olena', 'roman'])],
  ])
  state.users = state.users.filter(({ id }) => id !== 'bohdan')
  state.comments = state.comments.filter(({ id }) => id === 'comment-1')
  state.reactions.get('hobbit')!.delete('marta')

  assert.equal(applyDemoActivity(state), true)
  assert.deepEqual(state.follows.get('olena'), new Set(['veronika']))
  assert.deepEqual(state.follows.get('marko'), new Set(['olena', 'roman', 'andrii']))
  assert.equal(state.follows.has('bohdan'), false)
  assert.equal(state.comments.length, 1)
  assert.equal(state.reactions.get('hobbit')!.has('marta'), false)

  state.follows.get('marko')!.delete('andrii')
  assert.equal(applyDemoActivity(state), false)
  assert.equal(state.follows.get('marko')!.has('andrii'), false)
})

test('the expanded demo collection is added once without replacing shelves or Saved items', () => {
  const { state } = createSeedRecords()
  state.demoActivityVersion = 2
  state.shelves = state.shelves.filter(({ id }) => !id.startsWith('viktor-demo-'))
  state.items = state.items.filter(({ id }) => !id.startsWith('viktor-demo-'))
  state.saved.set('olena', new Set(['camera']))
  const books = state.shelves.find(({ id }) => id === 'books')!
  books.description = 'My edited shelf.'

  assert.equal(applyDemoActivity(state), true)
  assert.equal(state.shelves.filter(({ ownerId }) => ownerId === 'olena').length, 3)
  assert.equal(state.items.filter(({ ownerId }) => ownerId === 'olena').length, 30)
  assert.equal(state.shelves.find(({ id }) => id === 'books')?.description, 'My edited shelf.')
  assert.deepEqual(state.saved.get('olena'), new Set(['camera']))

  state.items = state.items.filter(({ id }) => id !== 'viktor-demo-darkroom-1')
  assert.equal(applyDemoActivity(state), false)
  assert.equal(state.items.some(({ id }) => id === 'viktor-demo-darkroom-1'), false)
})

test('older demo shelves are consolidated without losing pictures, moved items or customized shelves', () => {
  const { state } = createSeedRecords()
  state.demoActivityVersion = 3
  for (const { legacyShelf, items } of viktorDemoCollections) {
    state.shelves.push({ ...legacyShelf })
    for (const seed of items) {
      const item = state.items.find(({ id }) => id === seed.id)!
      item.shelfId = legacyShelf.id
      item.order = seed.order
    }
  }
  const item = state.items.find(({ id }) => id === 'viktor-demo-darkroom-1')!
  const moved = state.items.find(({ id }) => id === 'viktor-demo-darkroom-3')!
  moved.shelfId = 'books'
  moved.order = 2
  item.description = 'My personal note'
  state.saved.get('olena')!.add(item.id)
  state.shelves.find(({ id }) => id === 'viktor-demo-timepieces')!.title = 'My watches'

  assert.equal(applyDemoActivity(state), true)
  assert.deepEqual(state.shelves.filter(({ ownerId }) => ownerId === 'olena').map(({ id }) => id),
    ['books', 'vinyl', 'miniatures', 'viktor-demo-timepieces'])
  assert.equal(state.items.filter(({ ownerId }) => ownerId === 'olena').length, 30)
  assert.equal(item.shelfId, 'miniatures')
  assert.equal(item.imageUrl, '/images/film-camera.webp')
  assert.equal(item.description, 'My personal note')
  assert.equal(state.saved.get('olena')!.has(item.id), true)
  assert.deepEqual([moved.shelfId, moved.order], ['books', 2])
  assert.equal(applyDemoActivity(state), false)
})

test('binary uploads, edits, and deletion survive service recreation independently of the session', async () => {
  const repository = new MemoryMockRepository()
  const session = memorySession()
  const first = new MockShelfSpaceApi(repository, session, new StoredImages())
  await first.login(DEMO_EMAIL, DEMO_PASSWORD)
  const shelf = await first.createShelf({ title: 'Persistent shelf', description: '' })
  const imageUrl = 'data:image/png;base64,AQID'
  const item = await first.createItem({ ...payload, shelfId: shelf.id, imageUrl })
  const profile = (await first.getUser('olena'))!
  await first.updateProfile({ ...profile, avatarUrl: imageUrl })
  await first.toggleSaved(item.id)
  await first.setFollowing('marko', true)

  await repository.read(({ state }) => {
    const stored = state.items.find(({ id }) => id === item.id)!.imageUrl
    assert.ok(typeof stored !== 'string' && stored.blob instanceof Blob)
    const avatar = state.users.find(({ id }) => id === 'olena')!.avatarUrl
    assert.ok(typeof avatar !== 'string' && avatar.blob instanceof Blob)
  })
  const restored = new MockShelfSpaceApi(repository, session, new StoredImages())
  assert.deepEqual(await restored.getSession(), { userId: 'olena' })
  assert.equal((await restored.getShelf(shelf.id))?.title, 'Persistent shelf')
  const upload = (await restored.getItem(item.id))!.imageUrl
  assert.match(upload, /^blob:/)
  assert.equal(validateImage(upload), '')
  assert.deepEqual(new Uint8Array(await (await fetch(upload)).arrayBuffer()), new Uint8Array([1, 2, 3]))
  assert.equal((await restored.getSaved()).find(({ id }) => id === item.id)?.imageUrl, upload)
  assert.equal(await restored.isFollowing('marko'), true)
  await restored.updateItem(item.id, { ...payload, shelfId: shelf.id, name: 'Updated', imageUrl: upload })
  assert.equal((await restored.getItem(item.id))?.imageUrl, upload)
  assert.equal((await restored.getItem(item.id))?.name, 'Updated')
  await restored.deleteItem(item.id)
  assert.equal(await new MockShelfSpaceApi(repository).getItem(item.id), undefined)
  await assert.rejects(fetch(upload))
  await restored.logout()
  assert.deepEqual(await first.getSession(), { userId: null })

  await first.resetDemoData()
  assert.equal(await first.getShelf(shelf.id), undefined)
  assert.equal((await first.getUser('olena'))?.avatarUrl, '/images/viktor-avatar.png')
  assert.equal((await restored.search({})).items.length, 52)
  await restored.resetDemoData()
})

test('local registrations retain only a salted password verifier and reset removes the account', async () => {
  const repository = new MemoryMockRepository()
  const session = memorySession()
  const first = new MockShelfSpaceApi(repository, session)
  const email = 'persisted-account@example.test'
  const password = 'registration-password'
  const { userId } = await first.register('Local collector', email, password)
  await repository.read(({ accounts }) => {
    const verifier = accounts.get(userId!)!
    assert.deepEqual(Object.keys(verifier).sort(), ['hash', 'salt'])
    assert.equal(verifier.salt.length, 16)
    assert.equal(verifier.hash.byteLength, 32)
  })

  const next = new MockShelfSpaceApi(repository, session)
  assert.deepEqual(await next.getSession(), { userId })
  await next.logout()
  await assert.rejects(next.login(email, 'incorrect'), /Check your email and password/)
  assert.deepEqual(await next.login(email, password), { userId })
  await next.resetDemoData()
  assert.deepEqual(await next.getSession(), { userId: null })
  await assert.rejects(next.login(email, password), /Check your email and password/)
  await repository.read(({ accounts }) => assert.equal(accounts.size, 0))
})

test('custom shelf covers survive service recreation, appear in search, and can only be edited by the owner', async () => {
  const repository = new MemoryMockRepository()
  const session = memorySession()
  const owner = new MockShelfSpaceApi(repository, session, new StoredImages())
  await owner.login(DEMO_EMAIL, DEMO_PASSWORD)
  const coverUrl = 'data:image/png;base64,AQID'
  const shelf = await owner.createShelf({ title: 'Cover test shelf', description: '', coverUrl })
  assert.match(shelf.coverUrl, /^blob:/)
  await repository.read(({ state }) => {
    const stored = state.shelves.find(({ id }) => id === shelf.id)!
    assert.ok(typeof stored.customCover === 'object' && stored.customCover.blob instanceof Blob)
    assert.equal(stored.coverUrl, '/images/books.svg')
  })

  const viewer = new MockShelfSpaceApi(repository, memorySession(), new StoredImages())
  await viewer.register('Cover viewer', 'cover-viewer@example.test', 'cover-test-password')
  const restored = (await viewer.getShelf(shelf.id))!.coverUrl
  assert.deepEqual(new Uint8Array(await (await fetch(restored)).arrayBuffer()), new Uint8Array([1, 2, 3]))
  assert.equal((await viewer.getShelves('olena')).find(({ id }) => id === shelf.id)?.coverUrl, restored)
  assert.equal((await viewer.search({ keyword: 'Cover test shelf' })).shelves[0].coverUrl, restored)
  await assert.rejects(viewer.updateShelfCover(shelf.id, '/images/record.svg'), /own shelves/)
  await assert.rejects(viewer.updateShelf(shelf.id, { title: 'Not mine' }), /own shelves/)
  await assert.rejects(owner.updateShelf(shelf.id, { title: ' stories on paper ', description: 'Discard' }), /already have/)
  assert.equal((await viewer.getShelf(shelf.id))?.description, '')

  const replacement = 'https://example.test/cover.jpg'
  await owner.updateShelf(shelf.id, {
    title: ' Renamed cover test shelf ', description: ' Updated notes. ', coverUrl: replacement,
  })
  const updated = (await viewer.getShelf(shelf.id))!
  assert.equal(updated.title, 'Renamed cover test shelf')
  assert.equal(updated.description, 'Updated notes.')
  assert.equal(updated.coverUrl, replacement)
  await assert.rejects(fetch(shelf.coverUrl))
  await owner.updateShelfCover(shelf.id, '')
  assert.equal((await viewer.getShelf(shelf.id))?.coverUrl, '/images/books.svg')
  await owner.updateShelfCover('vinyl', replacement)
  assert.equal((await owner.updateShelfCover('vinyl', '')).coverUrl, '/images/vinyl.svg')
  await viewer.resetDemoData()
})

test('numeric moves shift intervening items and reject invalid or unauthorized positions', async () => {
  const repository = new MemoryMockRepository()
  const owner = new MockShelfSpaceApi(repository)
  await owner.login(DEMO_EMAIL, DEMO_PASSWORD)
  const shelf = await owner.createShelf({ title: 'Numeric order', description: '' })
  const items = []
  for (const name of ['A', 'B', 'C', 'D', 'E']) items.push(await owner.createItem({ ...payload, shelfId: shelf.id, name }))
  await owner.moveItem(items[4].id, 2)
  const viewer = new MockShelfSpaceApi(repository)
  const order = async () => (await viewer.getItems(shelf.id)).map(({ name, order }) => [name, order + 1])
  const shifted = [['A', 1], ['E', 2], ['B', 3], ['C', 4], ['D', 5]]
  assert.deepEqual(await order(), shifted)
  for (const invalid of [0, -1, 6, 2.5, Number.NaN])
    await assert.rejects(owner.moveItem(items[4].id, invalid), /position from 1 to 5/)
  await viewer.register('Order viewer', 'order-viewer@example.test', 'order-test-password')
  await assert.rejects(viewer.moveItem(items[4].id, 4), /own items/)
  assert.deepEqual(await order(), shifted)
  await owner.moveItem(items[4].id, 5)
  assert.deepEqual(await order(), [['A', 1], ['B', 2], ['C', 3], ['D', 4], ['E', 5]])
})

test('shelf settings and full item order are saved together or rejected together', async () => {
  const repository = new MemoryMockRepository()
  const owner = new MockShelfSpaceApi(repository)
  await owner.login(DEMO_EMAIL, DEMO_PASSWORD)
  const shelf = await owner.createShelf({ title: 'Ordered together', description: '' })
  const first = await owner.createItem({ ...payload, shelfId: shelf.id })
  const second = await owner.createItem({ ...payload, shelfId: shelf.id })
  const order = async () => (await owner.getItems(shelf.id)).map(({ id }) => id)

  await assert.rejects(owner.updateShelf(shelf.id, { description: 'Discard', itemOrder: [first.id, first.id] }), /exactly once/)
  await assert.rejects(owner.updateShelf(shelf.id, { description: 'Discard', itemOrder: ['hobbit', first.id] }), /exactly once/)
  await assert.rejects(owner.updateShelf(shelf.id, { title: '', itemOrder: [second.id, first.id] }), /shelf name/)
  assert.equal((await owner.getShelf(shelf.id))?.description, '')
  assert.deepEqual(await order(), [first.id, second.id])

  const viewer = new MockShelfSpaceApi(repository)
  await viewer.register('Shelf order viewer', 'shelf-order-viewer@example.test', 'order-test-password')
  await assert.rejects(viewer.updateShelf(shelf.id, { itemOrder: [second.id, first.id] }), /own shelves/)
  await owner.updateShelf(shelf.id, { description: 'Saved with order', itemOrder: [second.id, first.id] })

  assert.equal((await viewer.getShelf(shelf.id))?.description, 'Saved with order')
  assert.deepEqual((await viewer.getItems(shelf.id)).map(({ id, order }) => [id, order]), [[second.id, 0], [first.id, 1]])
})
test('wrong credentials leave the session unauthenticated; login and logout work', async () => {
  const api = new InMemoryMockApi()
  await assert.rejects(api.login(DEMO_EMAIL, 'wrong'), {
    message: 'Check your email and password.',
  })
  assert.equal((await api.getSession()).userId, null)
  assert.equal(
    (await api.login(DEMO_EMAIL.toUpperCase(), DEMO_PASSWORD)).userId,
    'olena',
  )
  await api.logout()
  assert.equal((await api.getSession()).userId, null)
  await assert.rejects(api.createItem(payload), /Log in/)
})
test('invalid and unauthorized items are rejected without modifying a shelf; valid items appear', async () => {
  const api = await signedIn()
  const before = (await api.getItems('books')).length
  await assert.rejects(api.createItem({ ...payload, name: ' ' }), /required/)
  await assert.rejects(api.createItem({ ...payload, shelfId: 'jazz' }), /own/)
  await assert.rejects(
    api.createItem({ ...payload, shelfId: 'unknown' }),
    /own/,
  )
  assert.equal((await api.getItems('books')).length, before)
  const item = await api.createItem(payload)
  assert.equal(item.ownerId, 'olena')
  assert.equal((await api.getItems('books')).length, before + 1)
  assert.equal((await api.getItem(item.id))?.name, payload.name)
  assert.equal((await new InMemoryMockApi().getItems('books')).length, before)
})
test('items can omit, add, and clear their description', async () => {
  const api = await signedIn()
  const { description, ...requiredFields } = payload
  const item = await api.createItem(requiredFields)
  assert.equal(item.description, '')

  const described = await api.updateItem(item.id, {
    ...requiredFields,
    description,
  })
  assert.equal(described.description, description)
  const edited = await api.updateItem(item.id, {
    ...requiredFields,
    name: 'Renamed book',
  })
  assert.equal(edited.description, description)

  await api.updateItem(item.id, { ...requiredFields, description: '  ' })
  assert.equal((await api.getItem(item.id))?.description, '')
})
test('item names accept 50 characters and reject longer names on create and rename', async () => {
  const api = await signedIn()
  const name = 'A'.repeat(50)
  const invalid = { ...payload, name: `${name}A` }
  const before = (await api.getItems('books')).length

  await assert.rejects(api.createItem(invalid), /50 characters or fewer/)
  assert.equal((await api.getItems('books')).length, before)
  const item = await api.createItem({ ...payload, name: ` ${name} ` })
  assert.equal(item.name, name)

  await assert.rejects(api.updateItem(item.id, invalid), /50 characters or fewer/)
  assert.equal((await api.getItem(item.id))?.name, name)
  const updated = await api.updateItem(item.id, { ...payload, name: 'B'.repeat(50) })
  assert.equal(updated.name, 'B'.repeat(50))
})
test('an existing long item name is preserved when its description changes', async () => {
  const repository = new MemoryMockRepository()
  const name = 'Previous title '.repeat(5).trim()
  await repository.write(({ state }) => {
    state.items.find(({ id }) => id === 'hobbit')!.name = name
  })
  const api = new MockShelfSpaceApi(repository)
  await api.login(DEMO_EMAIL, DEMO_PASSWORD)

  const updated = await api.updateItem('hobbit', { ...payload, name })
  assert.equal(updated.name, name)
  assert.equal(updated.description, payload.description)
})
test('registration starts with no shelves, validates credentials, and rejects duplicate email', async () => {
  const api = new InMemoryMockApi()
  await assert.rejects(api.register('', 'broken', 'short'), {
    name: 'RegistrationValidationError',
    fields: {
      name: 'Enter your name.',
      email: 'Enter a valid email address.',
      password: 'Use at least 8 characters.',
    },
  })
  const session = await api.register(
    'New collector',
    'new@example.com',
    'password123',
  )
  assert.deepEqual(await api.getShelves(session.userId!), [])
  await assert.rejects(
    api.register('Another', 'NEW@example.com', 'password123'),
    {
      name: 'RegistrationValidationError',
      fields: { email: 'This email is already registered.' },
    },
  )
  const shelf = await api.createShelf({ title: 'Books to keep', description: '' })
  await api.createItem({ ...payload, shelfId: shelf.id })
  await api.updateProfile({
    name: 'New name',
    avatarUrl: '',
    bio: 'Collecting',
    interests: ['Books & Comics'],
  })
  assert.equal((await api.getUser(session.userId!))?.name, 'New name')
})
test('saved items, follow counts, reactions, and comments toggle correctly and are user scoped', async () => {
  const api = await signedIn()
  assert.equal(await api.toggleSaved('hobbit'), true)
  assert.ok((await api.getSaved()).some((i) => i.id === 'hobbit'))
  assert.equal(await api.toggleSaved('hobbit'), false)
  const before = (await api.getUser('marko'))!.followerCount
  assert.equal(await api.toggleFollow('marko'), true)
  assert.equal(await api.isFollowing('marko'), true)
  assert.equal((await api.getUser('marko'))!.followerCount, before + 1)
  assert.equal(await api.toggleFollow('marko'), false)
  assert.equal((await api.getUser('marko'))!.followerCount, before)
  await assert.rejects(api.toggleFollow('olena'))
  const startingLikes = (await api.getSocialState('coltrane')).reactionCount
  assert.equal(startingLikes, 5)
  await api.toggleReaction('coltrane')
  assert.equal((await api.getSocialState('coltrane')).reactionCount, startingLikes + 1)
  await api.toggleReaction('coltrane')
  assert.equal((await api.getSocialState('coltrane')).reactionCount, startingLikes)
  await assert.rejects(api.addComment('coltrane', ' '))
  const comment = await api.addComment('coltrane', 'Wonderful!')
  assert.equal(comment.authorId, 'olena')
  assert.ok(
    (await api.getComments('coltrane')).some((c) => c.id === comment.id),
  )
  await api.register('New user', 'other@example.com', 'password123')
  assert.deepEqual(await api.getSaved(), [])
})
test('followers, following, and counts agree across accounts and repeated requests', async () => {
  const api = new InMemoryMockApi()
  const before = (await api.getFollowers('olena')).length
  await assert.rejects(api.setFollowing('olena', true), /Log in/)
  const { userId } = await api.register(
    'New collector',
    'follower@example.test',
    'password123',
  )
  assert.ok(userId)
  assert.deepEqual(await api.getFollowing(userId), [])
  assert.deepEqual(await api.getFollowers(userId), [])
  await assert.rejects(api.setFollowing(userId, true), /cannot follow/)
  await assert.rejects(api.setFollowing('unknown', true), /cannot follow/)

  await api.setFollowing('olena', true)
  await api.setFollowing('olena', true)
  assert.equal(await api.isFollowing('olena'), true)
  assert.deepEqual((await api.getFollowing(userId)).map((user) => user.id), [
    'olena',
  ])

  await api.login(DEMO_EMAIL, DEMO_PASSWORD)
  const followers = await api.getFollowers('olena')
  assert.equal(followers.length, before + 1)
  assert.deepEqual(followers.find((user) => user.id === userId), {
    id: userId,
    name: 'New collector',
    avatarUrl: '',
  })
  assert.equal((await api.getUser('olena'))?.followerCount, followers.length)
  assert.equal(
    (await api.search({ keyword: 'Viktor' })).users[0]?.followerCount,
    followers.length,
  )
  assert.equal(await api.isFollowing(userId), false)

  await api.login('follower@example.test', 'password123')
  await api.setFollowing('olena', false)
  await api.setFollowing('olena', false)
  assert.equal(await api.isFollowing('olena'), false)
  assert.deepEqual(await api.getFollowing(userId), [])
  assert.equal((await api.getFollowers('olena')).length, before)
})
test('only the item owner can delete it and the shelf order stays contiguous', async () => {
  const api = new InMemoryMockApi()
  const remaining = (await api.getItems('books')).length - 1
  await assert.rejects(api.deleteItem('hobbit'), /Log in/)
  await api.register('Another Collector', 'other@example.test', 'password123')
  await api.toggleSaved('hobbit')
  await api.toggleReaction('hobbit')
  await api.addComment('hobbit', 'I enjoyed this edition.')
  await assert.rejects(api.deleteItem('hobbit'), /only delete your own items/)
  assert.ok(await api.getItem('hobbit'))

  await api.login(DEMO_EMAIL, DEMO_PASSWORD)
  await api.deleteItem('hobbit')
  assert.equal(await api.getItem('hobbit'), undefined)
  assert.deepEqual((await api.getItems('books')).map((item) => item.order),
    Array.from({ length: remaining }, (_, order) => order))
  assert.equal((await api.createItem(payload)).order, remaining)
  assert.deepEqual((await api.search({ keyword: 'Hobbit' })).items, [])
  await assert.rejects(api.getComments('hobbit'), /Item not found/)
  await assert.rejects(api.getSocialState('hobbit'), /Item not found/)
  await assert.rejects(api.deleteItem('hobbit'), /Item not found/)

  await api.login('other@example.test', 'password123')
  assert.deepEqual(await api.getSaved(), [])
  assert.ok(await api.getItem('coltrane'))
})
test('only the shelf owner can delete a shelf and its item activity', async () => {
  const repository = new MemoryMockRepository()
  const owner = new MockShelfSpaceApi(repository)
  const viewer = new MockShelfSpaceApi(repository)
  await assert.rejects(owner.deleteShelf('books'), /Log in/)
  await owner.login(DEMO_EMAIL, DEMO_PASSWORD)
  await viewer.register('Shelf viewer', 'shelf-viewer@example.test', 'password123')
  await viewer.toggleSaved('hobbit')
  await viewer.toggleReaction('hobbit')
  await viewer.addComment('hobbit', 'I saved this edition.')
  await assert.rejects(viewer.deleteShelf('books'), /own shelves/)
  assert.ok(await owner.getShelf('books'))
  assert.ok(await owner.getItem('hobbit'))

  await owner.deleteShelf('books')
  assert.equal(await owner.getShelf('books'), undefined)
  assert.deepEqual(await owner.getItems('books'), [])
  assert.equal(await owner.getItem('hobbit'), undefined)
  assert.equal(await owner.getItem('forest'), undefined)
  assert.deepEqual(await viewer.getSaved(), [])
  assert.ok(await owner.getShelf('vinyl'))
  assert.ok(await owner.getItem('kind-blue'))
  await repository.read(({ state }) => {
    for (const id of ['hobbit', 'forest']) {
      assert.equal(state.comments.some((comment) => comment.itemId === id), false)
      assert.equal(state.reactions.has(id), false)
    }
  })

  const emptyShelf = await owner.createShelf({ title: 'An empty shelf', description: '' })
  await owner.deleteShelf(emptyShelf.id)
  assert.equal(await owner.getShelf(emptyShelf.id), undefined)
})
test('demo data fills every search group and both profile connection lists', async () => {
  const api = await signedIn()
  const { items, shelves, users } = await api.search({})
  assert.deepEqual([items.length, shelves.length, users.length], [52, 20, 18])
  assert.deepEqual(
    shelves.filter(({ ownerId }) => ownerId === 'olena')
      .map(({ id }) => [id, items.filter(({ shelfId }) => shelfId === id).length]),
    [['books', 11], ['vinyl', 10], ['miniatures', 9]],
  )
  assert.equal(items.filter(({ ownerId }) => ownerId === 'olena').length, 30)
  assert.equal((await api.getSaved()).length, 8)

  const owners = new Set(users.map(({ id }) => id))
  const shelfOwners = new Map(shelves.map(({ id, ownerId }) => [id, ownerId]))
  for (const shelf of shelves) assert.ok(owners.has(shelf.ownerId))
  for (const item of items) assert.equal(shelfOwners.get(item.shelfId), item.ownerId)

  const followers = new Set((await api.getFollowers('olena')).map(({ id }) => id))
  const following = new Set((await api.getFollowing('olena')).map(({ id }) => id))
  assert.deepEqual([followers.size, following.size], [14, 14])
  assert.ok([...followers].some((id) => following.has(id)))
  assert.ok([...followers].some((id) => !following.has(id)))
  assert.ok([...following].some((id) => !followers.has(id)))
})

test('search combines keyword, category, and tag; read results cannot mutate seed data', async () => {
  const api = await signedIn()
  assert.deepEqual(
    (
      await api.search({
        keyword: 'Coltrane',
        category: 'Vinyl & Music',
        tag: 'jazz',
      })
    ).items.map((i) => i.id),
    ['coltrane'],
  )
  assert.equal(
    (await api.search({ keyword: 'no-such-object' })).items.length,
    0,
  )
  assert.equal(await api.getItem('missing'), undefined)
  assert.equal(await api.getShelf('missing'), undefined)
  const user = (await api.getUser('olena'))!
  user.name = 'Changed externally'
  assert.notEqual((await api.getUser('olena'))!.name, user.name)
})
test('search returns current activity counts and the signed-in collector’s bookmark', async () => {
  const api = await signedIn()
  const query = { keyword: 'Hobbit' }
  assert.deepEqual((await api.search(query)).itemActivity, {
    hobbit: { saved: false, reactionCount: 4, commentCount: 3 },
  })

  await api.toggleSaved('hobbit')
  await api.toggleReaction('hobbit')
  await api.addComment('hobbit', 'A favorite edition.')
  assert.deepEqual((await api.search(query)).itemActivity.hobbit, {
    saved: true,
    reactionCount: 5,
    commentCount: 4,
  })
  assert.deepEqual(await api.getItemCounts(['hobbit', 'forest']), {
    hobbit: { reactionCount: 5, commentCount: 4 },
    forest: { reactionCount: 3, commentCount: 2 },
  })

  await api.register('Another collector', 'activity@example.test', 'password123')
  assert.deepEqual((await api.search(query)).itemActivity.hobbit, {
    saved: false,
    reactionCount: 5,
    commentCount: 4,
  })
})
test('future HTTP adapter encodes routes, sends JSON, handles no-content and failure responses', async () => {
  const original = globalThis.fetch
  const calls: { url: string; init?: RequestInit }[] = []
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), init })
    return new Response(JSON.stringify({ userId: 'olena' }), { status: 200 })
  }
  try {
    const api = new HttpShelfSpaceApi('/api')
    await api.login('demo', 'password')
    assert.equal(calls[0].url, '/api/auth/login')
    assert.equal(calls[0].init?.credentials, 'include')
    assert.deepEqual(JSON.parse(calls[0].init?.body as string), {
      email: 'demo',
      password: 'password',
    })
    await api.getShelf('a/b')
    assert.equal(calls[1].url, '/api/shelves/a%2Fb')
    await api.getFollowers('a/b')
    assert.equal(calls.at(-1)?.url, '/api/users/a%2Fb/followers')
    await api.getFollowing('a/b')
    assert.equal(calls.at(-1)?.url, '/api/users/a%2Fb/followed-users')
    await api.getItemCounts(['a/b', 'books'])
    assert.equal(calls.at(-1)?.url, '/api/items/counts')
    assert.equal(calls.at(-1)?.init?.method, 'POST')
    assert.deepEqual(JSON.parse(calls.at(-1)?.init?.body as string), {
      itemIds: ['a/b', 'books'],
    })
    globalThis.fetch = async (input, init) => {
      calls.push({ url: String(input), init })
      return new Response(null, { status: 204 })
    }
    await api.logout()
    assert.equal(await api.deleteItem('a/b'), undefined)
    assert.equal(calls.at(-1)?.url, '/api/items/a%2Fb')
    assert.equal(calls.at(-1)?.init?.method, 'DELETE')
    assert.equal(await api.deleteShelf('a/b'), undefined)
    assert.equal(calls.at(-1)?.url, '/api/shelves/a%2Fb')
    assert.equal(calls.at(-1)?.init?.method, 'DELETE')
    await api.setFollowing('a/b', true)
    assert.equal(calls.at(-1)?.url, '/api/users/a%2Fb/follow')
    assert.equal(calls.at(-1)?.init?.method, 'PUT')
    await api.setFollowing('a/b', false)
    assert.equal(calls.at(-1)?.url, '/api/users/a%2Fb/follow')
    assert.equal(calls.at(-1)?.init?.method, 'DELETE')
    globalThis.fetch = async () => new Response(null, { status: 500 })
    await assert.rejects(api.getItems(), /500/)
  } finally {
    globalThis.fetch = original
  }
})

test('custom shelves are owned, validated, and can store items', async () => {
  const api = await signedIn()
  const shelf = await api.createShelf({
    title: '  Favorites  ',
    description: 'Special finds',
  })
  assert.equal(shelf.title, 'Favorites')
  assert.equal(shelf.ownerId, 'olena')
  assert.deepEqual(await api.getItems(shelf.id), [])
  await assert.rejects(
    api.createShelf({ title: 'favorites', description: '' }),
    /already/,
  )
  await assert.rejects(api.createShelf({ title: ' ', description: '' }))
  const item = await api.createItem({ ...payload, shelfId: shelf.id })
  assert.deepEqual(await api.getItems(shelf.id), [item])
  assert.equal(
    (await api.getShelves('olena')).some((s) => s.id === shelf.id),
    true,
  )
})
test('only system categories can be saved and edited and search uses the selected category', async () => {
  const api = await signedIn()
  assert.deepEqual(await api.getCategories(), CATEGORIES)
  assert.ok((await api.getItems()).every((item) => CATEGORIES.includes(item.category)))
  const item = await api.createItem({ ...payload, category: 'Trading Cards', tags: [] })
  assert.equal((await api.getItem(item.id))?.category, 'Trading Cards')
  assert.ok((await api.search({ category: 'Trading Cards' })).items.some(({ id }) => id === item.id))
  await api.updateItem(item.id, { ...payload, category: 'Cameras' })
  assert.equal((await api.getItem(item.id))?.category, 'Cameras')
  await assert.rejects(
    api.createItem({ ...payload, category: 'Fountain pens' }),
    /category/,
  )
  await assert.rejects(
    api.updateItem(item.id, { ...payload, category: 'Fountain pens' }),
    /category/,
  )
  assert.equal((await api.getItem(item.id))?.category, 'Cameras')
})

test('stored legacy categories migrate in place and preserve user details and custom labels', async () => {
  const repository = new MemoryMockRepository()
  const api = new MockShelfSpaceApi(repository)
  await api.login(DEMO_EMAIL, DEMO_PASSWORD)
  const item = await api.createItem(payload)
  const savedItem = await api.createItem({ ...payload, name: 'Saved custom item', tags: ['travel', 'fountain pens'] })
  await api.toggleSaved(savedItem.id)

  await repository.write(({ state }) => {
    const legacy: MockState & { categories?: string[] } = state
    legacy.categories = ['Tech', 'Games', 'Coins', 'Fountain pens']
    const before = new Map(state.items.map((item) => [item.id, item]))
    before.get('camera')!.category = 'Memorabilia'
    before.get('kind-blue')!.category = 'TradING Cards'
    before.get('mykola-find-1')!.category = 'Games'
    before.get('oksana-find-1')!.category = 'Coins'
    before.get('hobbit')!.category = 'Games'
    before.get('forest')!.category = 'Tech'
    before.get(item.id)!.category = 'Fountain pens'
    before.get(savedItem.id)!.category = 'Fountain pens'
    assert.equal(migrateLegacyCategories(legacy), true)
    assert.equal(migrateLegacyCategories(legacy), false)
    assert.ok(!Object.hasOwn(legacy, 'categories'))
    assert.equal(state.items.length, before.size)
  })

  assert.equal((await api.getItem('camera'))?.category, 'Cameras')
  assert.equal((await api.getItem('kind-blue'))?.category, 'Trading Cards')
  assert.equal((await api.getItem('mykola-find-1'))?.category, 'Board Games')
  assert.equal((await api.getItem('oksana-find-1'))?.category, 'Coins & Currency')
  assert.equal((await api.getItem('hobbit'))?.category, 'Video Games')
  assert.equal((await api.getItem('forest'))?.category, 'Tech & Gadgets')
  assert.deepEqual(await api.getItem(item.id), { ...item, category: 'Other', tags: ['new', 'Fountain pens'] })
  assert.deepEqual((await api.getSaved()).find(({ id }) => id === savedItem.id),
    { ...savedItem, category: 'Other' })
  assert.equal((await api.search({ category: 'Other', tag: 'Fountain pens' })).items.length, 2)
})
test('item order can move both ways, respects boundaries, and stays valid when moving shelves', async () => {
  const api = await signedIn()
  const books = await api.getItems('books')
  const records = await api.getItems('vinyl')
  const item = await api.createItem(payload)
  assert.deepEqual(
    (await api.getItems('books')).map((i) => i.id),
    [...books.map(({ id }) => id), item.id],
  )
  await api.moveItem(item.id, 'down')
  assert.equal((await api.getItems('books')).at(-1)?.id, item.id)
  await api.moveItem(item.id, 3)
  await api.moveItem(item.id, 'up')
  await api.moveItem(item.id, 'up')
  await api.moveItem(item.id, 'up')
  assert.equal((await api.getItems('books'))[0].id, item.id)
  await api.moveItem(item.id, 'down')
  assert.equal((await api.getItems('books'))[1].id, item.id)
  await assert.rejects(api.moveItem('coltrane', 'up'), /own/)
  await assert.rejects(api.updateItem('coltrane', payload), /own/)
  await api.updateItem(item.id, {
    ...payload,
    shelfId: 'vinyl',
  })
  assert.equal((await api.getItem(item.id))?.shelfId, 'vinyl')
  assert.deepEqual(
    (await api.getItems('books')).map((i) => i.order),
    books.map(({ order }) => order),
  )
  assert.deepEqual(
    (await api.getItems('vinyl')).map((i) => i.order),
    [...records.map(({ order }) => order), records.length],
  )
})
test('images require one valid source; avatars can be empty or use upload or URL', () => {
  assert.match(validateImage(''), /Upload/)
  assert.equal(validateImage('', false), '')
  assert.equal(validateImage('https://example.com/image.jpg'), '')
  assert.equal(validateImage('/images/books.svg'), '')
  assert.equal(validateImage('data:image/png;base64,AAAA'), '')
  assert.match(validateImage('javascript:alert(1)'), /valid/)
  assert.match(validateImage('https://'), /valid/)
  assert.match(validateImage('not a url'), /valid/)
})

test('profile avatar upload and URL values survive saving until the mock is reset', async () => {
  const api = await signedIn()
  const profile = {
    name: 'Viktor Shchur',
    bio: 'A focused collection.',
    interests: ['Books'],
  }
  const uploaded = 'data:image/png;base64,AAAA'
  await api.updateProfile({ ...profile, avatarUrl: uploaded })
  assert.equal((await api.getUser('olena'))?.avatarUrl, uploaded)
  await api.updateProfile({
    ...profile,
    avatarUrl: 'https://example.com/avatar.png',
  })
  assert.equal(
    (await api.getUser('olena'))?.avatarUrl,
    'https://example.com/avatar.png',
  )
  await api.updateProfile({ ...profile, avatarUrl: '' })
  assert.equal((await api.getUser('olena'))?.avatarUrl, '')
  await assert.rejects(
    api.updateProfile({ ...profile, name: ' ', avatarUrl: '' }),
  )
})
