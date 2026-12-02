import { createContext, useContext } from 'react'
import type { User } from '../../domain/types'
import type { ShelfSpaceApi } from '../../services/types'
import type { ToastProps } from '../../ui/Toast/Toast'
export const ApiContext = createContext<ShelfSpaceApi | null>(null)
export const SessionContext = createContext<{
  user: User | null
  loading: boolean
  error: string
  refresh: () => Promise<void>
  logout: () => Promise<void>
} | null>(null)
export const ToastContext = createContext<
  ((message: string, tone: ToastProps['tone']) => void) | null
>(null)
export function useApi() {
  const api = useContext(ApiContext)
  if (!api) throw new Error('ApiProvider is missing')
  return api
}
export function useSession() {
  const session = useContext(SessionContext)
  if (!session) throw new Error('SessionProvider is missing')
  return session
}
export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) throw new Error('ToastProvider is missing')
  return showToast
}
