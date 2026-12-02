import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../../domain/types'
import { SessionContext, useApi, useToast } from './contexts'
export function SessionProvider({ children }: { children: ReactNode }) {
  const api = useApi()
  const showToast = useToast()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const refresh = useCallback(async () => {
    setError('')
    try {
      const session = await api.getSession()
      setUser(
        session.userId ? ((await api.getUser(session.userId)) ?? null) : null,
      )
    } catch (e) {
      setUser(null)
      setError(e instanceof Error ? e.message : 'Could not load your session.')
    } finally {
      setLoading(false)
    }
  }, [api])
  useEffect(() => {
    void refresh()
  }, [refresh])
  const logout = async () => {
    try {
      await api.logout()
      setUser(null)
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not log out.', 'error')
    }
  }
  return (
    <SessionContext.Provider value={{ user, loading, error, refresh, logout }}>
      {children}
    </SessionContext.Provider>
  )
}
