import type { ShelfSpaceApi } from './types'
import { IndexedDbMockRepository } from './mock/indexedDb'
import { browserSession } from './mock/localSession'
import { MockShelfSpaceApi } from './mock/mockApi'
import { StoredImages } from './mock/storedImages'

export const createApi = (): ShelfSpaceApi =>
  new MockShelfSpaceApi(new IndexedDbMockRepository(), browserSession, new StoredImages())
