import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Logo from '../ui/Logo'
import api, { clearToken } from '../../lib/api'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history', label: 'History' },
  { to: '/budget', label: 'Budget' },
  { to: '/learn', label: 'Learn' },
]

// The link style, with an underline on the page you're on
function linkClass({ isActive }) {
  return `eyebrow py-1 border-b transition-colors ${
    isActive ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
  }`
}

export default function AppLayout() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  async function logOut() {
    // Tell Laravel to delete this token, then forget it here too
    await api.post('/logout').catch(() => {})
    clearToken()
    navigate('/logged-out')
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-12 py-5">
          <Link to="/dashboard" aria-label="MI Studio dashboard">
            <Logo variant="line" />
          </Link>

          {/* Phones: a Menu button shows and hides the links */}
          <button
            type="button"
            className="eyebrow md:hidden min-h-11 px-3 border border-line"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>

          <nav
            id="main-nav"
            aria-label="Main"
            className={`${menuOpen ? 'flex' : 'hidden'} md:flex w-full md:w-auto flex-col md:flex-row gap-4 md:gap-7`}
          >
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClass} onClick={() => setMenuOpen(false)}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className={`${menuOpen ? 'flex' : 'hidden'} md:flex gap-6`}>
            <NavLink to="/settings" className={linkClass}>
              Settings
            </NavLink>
            <button type="button" onClick={logOut} className="eyebrow py-1 text-muted hover:text-ink cursor-pointer">
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* The current page appears here */}
      <main className="flex-1 w-full max-w-295 mx-auto px-6 md:px-12 py-10 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}