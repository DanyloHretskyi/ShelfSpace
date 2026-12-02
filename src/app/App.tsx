import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, useLocation } from 'react-router-dom'
import { ApiProvider } from './providers/ApiProvider'
import { SessionProvider } from './providers/SessionProvider'
import { ToastProvider } from './providers/ToastProvider'
import { useApi, useSession, useToast } from './providers/contexts'
import { AppRoutes } from './router'
import { Button, ConfirmationDialog, Navigation, Spinner, StatusMessage } from '../ui'
import type { ShelfSpaceApi } from '../services/types'
function Shell() {
  const { user, loading, error, logout, refresh } = useSession()
  const api = useApi()
  const showToast = useToast()
  const [confirmReset, setConfirmReset] = useState(false)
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
        <div className="row">
          <span>Learning prototype</span>
          {api.resetDemoData && (
            <Button variant="ghost" onClick={() => setConfirmReset(true)}>
              Reset demo data
            </Button>
          )}
        </div>
      </footer>
      {confirmReset && api.resetDemoData && (
        <ConfirmationDialog
          title="Reset demo data?"
          description="This removes changes and uploads in this browser, restores the demo data, and signs you out."
          confirmLabel="Reset demo data"
          busyLabel="Resetting…"
          errorMessage="Could not reset demo data. Try again."
          destructive
          onConfirm={() => api.resetDemoData!()}
          onConfirmed={() => {
            setConfirmReset(false)
            void refresh()
            showToast('Demo data restored.', 'success')
          }}
          onCancel={() => setConfirmReset(false)}
        />
      )}
    </>
  )
}
export default function App({ service }: { service?: ShelfSpaceApi }) {
  return (
    <ApiProvider service={service}>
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
