import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import Logo from '../ui/Logo'
import api, { clearToken } from '../../lib/api'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history', label: 'History' },
  { to: '/budget', label: 'Budget' },
  { to: '/learn', label: 'Learn' },
]

// Map the industry string saved in the profile to a CSS data-industry value
function industrySlug(industry = '') {
  const map = {
    'Food and bakery':       'food-and-bakery',
    'Clothing and fashion':  'clothing-and-fashion',
    'Beauty and salon':      'beauty-and-salon',
    'Café and restaurant':   'cafe-and-restaurant',
    'Handmade and crafts':   'handmade-and-crafts',
  }
  return map[industry] ?? 'other'
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem('mi-theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Storage can be blocked (private window); fall back to the computer's setting
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export default function AppLayout() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [theme, setTheme] = useState(getInitialTheme)

  // Apply dark/light theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('mi-theme', theme)
    } catch {
      // Storage can be blocked; the theme still works for this visit
    }
  }, [theme])

  // Load profile and apply industry theme
  useEffect(() => {
    api.get('/profiles').then(({ data }) => {
      const industry = data[0]?.industry ?? ''
      document.documentElement.setAttribute('data-industry', industrySlug(industry))
    }).catch(() => {})
  }, [])

  function toggleTheme() {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  }

  // The link style — active link uses accent colour via nav-active class
  function linkClass({ isActive }) {
    return `eyebrow py-1 border-b transition-colors ${
      isActive
        ? 'nav-active border-ink text-ink'
        : 'border-transparent text-muted hover:text-ink'
    }`
  }

  async function logOut() {
    await api.post('/logout').catch(() => {})
    clearToken()
    navigate('/logged-out')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hidden when printing, so a printed certificate shows on its own */}
      <header className="border-b border-line print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-12 py-5">
          <Link to="/dashboard" aria-label="MI Studio dashboard">
            <Logo variant="line" />
          </Link>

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

          <div className={`${menuOpen ? 'flex' : 'hidden'} md:flex items-center gap-6`}>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="eyebrow py-1 text-muted hover:text-ink cursor-pointer"
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            <NavLink to="/settings" className={linkClass}>
              Settings
            </NavLink>
            <button type="button" onClick={logOut} className="eyebrow py-1 text-muted hover:text-ink cursor-pointer">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-295 mx-auto px-6 md:px-12 py-10 md:py-12">
        <Outlet />
      </main>
    </div>
  )
}