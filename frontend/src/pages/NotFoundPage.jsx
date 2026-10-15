import Logo from '../components/ui/Logo'
import Button from '../components/ui/Button'
import { getToken } from '../lib/api'

// Shown for any address that doesn't match a page, instead of jumping to Login
export default function NotFoundPage() {
  // Logged in? Send them back to their studio. Not logged in? Send them to log in.
  const loggedIn = Boolean(getToken())

  return (
    <div className="min-h-screen bg-cream px-6 md:px-12 pt-6 pb-12 flex flex-col gap-12">
      <header>
        <Logo variant="line" />
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-5 text-center">
        <p className="font-serif italic text-[110px] md:text-[140px] leading-[0.9]" aria-hidden="true">
          404
        </p>
        <span aria-hidden="true" className="w-12 h-px bg-gold" />
        <h1 className="text-[40px] md:text-[48px] leading-tight">
          This page has wandered <em>off.</em>
        </h1>
        <p className="text-muted">The link may be old, or the page may have moved.</p>
        <Button to={loggedIn ? '/dashboard' : '/login'} className="mt-2">
          {loggedIn ? 'Go to your dashboard' : 'Go to log in'}
        </Button>
      </main>

      <p className="eyebrow text-muted text-center">Marketing made simple</p>
    </div>
  )
}