import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import api from '../lib/api'
import loginPhoto from '../assets/login-photo.jpg'

// The same shape check as the login page: something@something.something
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Step 1 of a password reset: the owner types their email and we send a link
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    // Check the box first, so people get our friendly words
    const value = email.trim()
    if (!value) return setEmailError('Please enter your email address.')
    if (!EMAIL_SHAPE.test(value)) return setEmailError('Please enter a valid email, for example name@business.com.')
    setEmailError('')

    setLoading(true)
    try {
      const { data } = await api.post('/forgot-password', { email: value })
      // The same message for every email, so nobody can find out who has an account
      setSent(data.message)
    } catch (err) {
      if (!err.response) setError('You seem to be offline. Check your connection and try again.')
      else if (err.response.status === 429) setError('Too many attempts. Please wait a minute and try again.')
      else if (err.response.status === 422) setEmailError(err.response.data?.errors?.email?.[0] ?? 'Please check your email.')
      else setError('Something went wrong on our side. Please try again.')
    } finally {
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
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-[52px] leading-none">
            Forgot your <em>password?</em>
          </h1>
          <p className="text-muted">Type the email you signed up with. We'll send you a link to choose a new one.</p>
        </div>

        {sent ? (
          <p role="status" className="text-[14px] bg-cream px-4 py-3 leading-relaxed">
            {sent} The link works for 60 minutes. If you don't see it, check your spam folder.
          </p>
        ) : (
          <>
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={emailError}
              required
            />

            {error && (
              <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">
                {error}
              </p>
            )}

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Sending…' : 'Send me a reset link'}
            </Button>
          </>
        )}

        <p className="text-sm text-muted">
          Remembered it?{' '}
          <Link to="/login" className="text-ink underline underline-offset-4">
            Back to log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}