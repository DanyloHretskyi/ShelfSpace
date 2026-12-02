import { useState } from 'react'
import type { ReactNode } from 'react'
import { createApi } from '../../services'
import type { ShelfSpaceApi } from '../../services/types'
import { ApiContext } from './contexts'
export function ApiProvider({ children, service }: { children: ReactNode; service?: ShelfSpaceApi }) {
  const [api] = useState(() => service ?? createApi())
  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>
}
