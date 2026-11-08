import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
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

// Check the boxes in the browser first, so people get our friendly words instead of Chrome's popup
function checkFields(email, password) {
  const found = {}
  if (!email.trim()) found.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    found.email = 'Please enter a valid email, for example name@business.com.'
  }
  if (!password) found.password = 'Please enter your password.'
  return found
}

export default function LoginPage() {
  const navigate = useNavigate()
  // ?expired=1 means the app sent us here because the old login ran out (after 7 days)
  const [searchParams] = useSearchParams()
  const expired = searchParams.get('expired') === '1'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({}) // messages under the email and password boxes
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const found = checkFields(email, password)
    setFieldErrors(found)
    if (Object.keys(found).length > 0) return

    setLoading(true)

    try {
      // Send the details to Laravel; on success it returns { user, token }
      const { data } = await api.post('/login', { email: email.trim(), password })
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
      quote={'\u201CEvery small business has a story worth telling.\u201D'}
      quoteLabel="The MI Studio promise"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[52px] leading-none">
            Welcome <em>back</em>
          </h1>
          <p className="text-muted">Log in to keep growing your business.</p>
        </div>

        {expired && !error && (
          <p role="status" className="text-[14px] bg-cream px-4 py-3">
            Your login has expired. Please log in again to keep going.
          </p>
        )}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
          required
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          required
        />

        <p className="text-sm text-muted -mt-3">
          <Link to="/forgot-password" className="text-ink underline underline-offset-4">
            Forgot your password?
          </Link>
        </p>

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