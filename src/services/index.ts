import type { ShelfSpaceApi } from './types'
import { InMemoryMockApi } from './mock/mockApi'
export const createApi = (): ShelfSpaceApi => new InMemoryMockApi()
