import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
export function Navigation({
  authenticated,
  onLogout,
}: {
  authenticated: boolean
  onLogout?: () => void
}) {
  const { key } = useLocation()
  const linksId = useId()
  const navigation = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const [openLocation, setOpenLocation] = useState<string>()
  const menuOpen = authenticated && openLocation === key

  useEffect(() => {
    setOpenLocation(undefined)
  }, [key, authenticated])

  useEffect(() => {
    if (!menuOpen) return

    function dismissOutside(event: PointerEvent) {
      if (!navigation.current?.contains(event.target as Node))
        setOpenLocation(undefined)
    }

    document.addEventListener('pointerdown', dismissOutside)
    return () => document.removeEventListener('pointerdown', dismissOutside)
  }, [menuOpen])

  function closeMenu() {
    if (!menuOpen) return
    setOpenLocation(undefined)
    toggle.current?.focus()
  }

  return (
    <nav
      ref={navigation}
      className="nav"
      aria-label="Main navigation"
      onBlur={(event) => {
        if (menuOpen && !event.currentTarget.contains(event.relatedTarget))
          setOpenLocation(undefined)
      }}
      onKeyDown={(event) => {
        if (!menuOpen || event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        closeMenu()
      }}
    >
      <div className="nav-inner">
        <Link
          to="/explore"
          className="brand"
          onClick={() => setOpenLocation(undefined)}
        >
          <img className="brand-symbol" src="/images/shelfspace-mark.webp" alt="" width={30} height={30} />
          ShelfSpace
        </Link>
        {authenticated && (
          <Button
            ref={toggle}
            variant="ghost"
            className="nav-menu-toggle"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls={linksId}
            onClick={() => setOpenLocation(menuOpen ? undefined : key)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </Button>
        )}
        <div
          id={linksId}
          className="nav-links"
          data-menu-open={authenticated ? menuOpen : undefined}
        >
          {authenticated ? (
            <>
              <NavLink className="nav-link" to="/explore" onClick={closeMenu}>
                Search
              </NavLink>
              <NavLink className="nav-link" to="/profile" onClick={closeMenu}>
                Profile
              </NavLink>
              <Button
                variant="ghost"
                className="nav-icon"
                onClick={() => {
                  closeMenu()
                  onLogout?.()
                }}
                aria-label="Log out"
                title="Log out"
              >
                <Icon name="logout" />
                <span className="nav-menu-label">Log out</span>
              </Button>
            </>
          ) : (
            <NavLink className="nav-link" to="/login">
              Log in
            </NavLink>
          )}
        </div>
      </div>
    </nav>
  )
}
