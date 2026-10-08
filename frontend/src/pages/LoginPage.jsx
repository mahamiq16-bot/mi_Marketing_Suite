import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

export default function LoginPage() {
  // What the person has typed so far
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(event) {
    // Stop the browser reloading the page, which is what a form does by default
    event.preventDefault()
    // Part 2: send these to the Laravel API
    console.log('Log in submitted for', email)
  }

  return (
    <AuthLayout
      photo="[imagenotLoading]"
      quote="“Every small business has a story worth telling.”"
      quoteLabel="The MI Studio promise"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[52px] leading-none">
            Welcome <em>back</em>
          </h1>
          <p className="text-muted">Log in to keep growing your business.</p>
        </div>

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <Button type="submit" fullWidth>
          Log in
        </Button>

        <p className="text-sm text-muted">
          New here?{' '}
          <Link to="/register" className="text-ink underline underline-offset-4">
            Create a free account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}