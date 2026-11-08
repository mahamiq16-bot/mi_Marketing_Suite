import { useState, useEffect } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import api from '../lib/api'
import loginPhoto from '../assets/login-photo.jpg'

// Step 2 of a password reset: the owner picks a new password using the link from their email.
// The link looks like /reset-password?token=abc123&email=name@example.com
export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmError, setConfirmError] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Pull the token and email from the URL the user clicked in their email
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''

  // If the link is missing either value, there is nothing we can do
  const linkBroken = !token || !email

  useEffect(() => {
    document.title = 'Choose a new password · MI Studio'
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    // Simple checks before we bother the server
    if (password.length < 8) return setPasswordError('Your password must be at least 8 characters.')
    setPasswordError('')
    if (password !== passwordConfirmation) return setConfirmError('The two passwords do not match.')
    setConfirmError('')

    setLoading(true)
    try {
      const { data } = await api.post('/reset-password', {
        token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      })
      // Go to login with a small confirmation message
      navigate('/login?reset=1', { state: { message: data.message } })
    } catch (err) {
      if (!err.response) setError('You seem to be offline. Check your connection and try again.')
      else if (err.response.status === 422) {
        const errs = err.response.data?.errors ?? {}
        if (errs.password) setPasswordError(errs.password[0])
        else if (errs.email) setError(errs.email[0])
        else setError('Please check the form and try again.')
      } else if (err.response.status === 400) {
        // The token has expired or was already used
        setError('This link has expired or already been used. Please request a new one.')
      } else {
        setError('Something went wrong on our side. Please try again.')
      }
    } finally {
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
            Choose a new <em>password</em>
          </h1>
          <p className="text-muted">Pick something you haven't used before. At least 8 characters.</p>
        </div>

        {linkBroken ? (
          <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3 leading-relaxed">
            This link is incomplete. Please go back to your email and click the full link, or{' '}
            <Link to="/forgot-password" className="underline underline-offset-4">
              request a new one
            </Link>
            .
          </p>
        ) : (
          <>
            <Input
              label="New password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={passwordError}
              required
            />
            <Input
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              error={confirmError}
              required
            />

            {error && (
              <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">
                {error}
              </p>
            )}

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Saving…' : 'Save new password'}
            </Button>
          </>
        )}

        <p className="text-sm text-muted">
          <Link to="/login" className="text-ink underline underline-offset-4">
            Back to log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}