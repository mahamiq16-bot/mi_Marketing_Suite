import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import api, { saveToken } from '../lib/api'
import loginPhoto from '../assets/login-photo.jpg'

// Turn what went wrong into friendly words, from the plan's message list
function loginErrorMessage(error) {
  if (!error.response) return 'You seem to be offline. Check your connection and try again.'
  if (error.response.status === 401) return "That email and password don't match. Please try again."
  if (error.response.status === 429) return 'Too many attempts. Please wait a minute and try again.'
  if (error.response.status === 422) return 'Please enter a valid email and your password.'
  return 'Something went wrong on our side. Please try again.'
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      // Send the details to Laravel; on success it returns { user, token }
      const { data } = await api.post('/login', { email, password })
      saveToken(data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(loginErrorMessage(err))
    } finally {
      // Runs whether it worked or not, so the button never stays stuck
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      image={loginPhoto}
      photo="[Black and white photo: a shop owner turning the sign to OPEN]"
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

        {error && (
          <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">
            {error}
          </p>
        )}

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? 'Logging in…' : 'Log in'}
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