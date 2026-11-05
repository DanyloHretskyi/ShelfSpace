import { useState } from 'react'
import type { ReactNode } from 'react'
import { createApi } from '../../services'
import { ApiContext } from './contexts'
export function ApiProvider({ children }: { children: ReactNode }) {
  const [api] = useState(createApi)
  return <ApiContext.Provider value={api}>{children}</ApiContext.Provider>
}
