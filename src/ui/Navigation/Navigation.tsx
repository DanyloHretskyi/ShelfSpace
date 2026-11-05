import { Link, NavLink } from 'react-router-dom'
import { Button } from '../Button/Button'
import { Icon } from '../Icon/Icon'
export function Navigation({
  authenticated,
  onLogout,
}: {
  authenticated: boolean
  onLogout?: () => void
}) {
  return (
    <nav className="nav" aria-label="Main navigation">
      <div className="nav-inner">
        <Link to="/explore" className="brand">
          <span className="brand-symbol" aria-hidden="true">
            ▥
          </span>
          ShelfSpace
        </Link>
        <div className="nav-links">
          {authenticated ? (
            <>
              <NavLink className="nav-link" to="/explore">
                Search
              </NavLink>
              <NavLink className="nav-link" to="/profile">
                Profile
              </NavLink>
              <NavLink
                className="nav-link nav-icon"
                to="/saved"
                aria-label="Saved items"
                title="Saved items"
              >
                <Icon name="bookmark" />
              </NavLink>
              <Button
                variant="ghost"
                className="nav-icon"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
              >
                <Icon name="logout" />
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
