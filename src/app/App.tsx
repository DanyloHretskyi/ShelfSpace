import { useEffect, useRef } from 'react'
import { BrowserRouter, useLocation } from 'react-router-dom'
import { ApiProvider } from './providers/ApiProvider'
import { SessionProvider } from './providers/SessionProvider'
import { ToastProvider } from './providers/ToastProvider'
import { useSession } from './providers/contexts'
import { AppRoutes } from './router'
import { Navigation, Spinner, StatusMessage } from '../ui'
function Shell() {
  const { user, loading, error, logout } = useSession()
  const { pathname } = useLocation()
  const header = useRef<HTMLElement>(null)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = header.current
    if (!element) return

    const root = document.documentElement
    const updateHeight = () =>
      root.style.setProperty('--app-header-height', `${element.offsetHeight}px`)
    updateHeight()

    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(updateHeight)
    observer?.observe(element)
    return () => {
      observer?.disconnect()
      root.style.removeProperty('--app-header-height')
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.focus()
  }, [pathname])
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header ref={header} className="app-header">
        <Navigation
          authenticated={Boolean(user)}
          onLogout={() => void logout()}
        />
      </header>
      <main id="main" tabIndex={-1} className="page" ref={main}>
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        {loading ? <Spinner /> : <AppRoutes />}
      </main>
      <footer className="footer">
        <span>© ShelfSpace · Collections with a story</span>
        <span>Learning prototype · Data resets on refresh</span>
      </footer>
    </>
  )
}
export default function App() {
  return (
    <ApiProvider>
      <ToastProvider>
        <SessionProvider>
          <BrowserRouter
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Shell />
          </BrowserRouter>
        </SessionProvider>
      </ToastProvider>
    </ApiProvider>
  )
}
