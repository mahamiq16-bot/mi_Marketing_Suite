import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/layout/AuthLayout'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import api, { saveToken } from '../lib/api'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  // One handler for all four fields: it uses the field's name to know what to update
  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  // Check what we can in the browser first, so people get instant feedback
  function checkForm() {
    const found = {}
    if (form.password.length < 8) found.password = 'Please use at least 8 characters.'
    if (form.confirm !== form.password) found.confirm = "The two passwords don't match."
    return found
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = checkForm()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      const { data } = await api.post('/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        password_confirmation: form.confirm,
      })
      saveToken(data.token)
      // Day 25: this will go to the setup wizard instead
      navigate('/dashboard')
    } catch (err) {
      const status = err.response?.status
      const serverErrors = err.response?.data?.errors ?? {}

      if (!err.response) {
        setErrors({ form: 'You seem to be offline. Check your connection and try again.' })
      } else if (status === 422 && serverErrors.email) {
        setErrors({ email: 'An account with this email already exists. Try logging in.' })
      } else if (status === 422) {
        setErrors({ form: 'Please check your details and try again.' })
      } else if (status === 429) {
        setErrors({ form: 'Too many attempts. Please wait a minute and try again.' })
      } else {
        setErrors({ form: 'Something went wrong on our side. Please try again.' })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      photo="[Black and white photo: a florist wrapping a bouquet]"
      quote="“Tell us once. We'll remember your voice.”"
      quoteLabel="Five tools · No prompts"
      accent="bg-mint"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-2">
          <h1 className="text-[52px] leading-none">
            Create your <em>studio</em>
          </h1>
          <p className="text-muted">Free to use. Set up in under two minutes.</p>
        </div>

        <Input label="Your name" name="name" autoComplete="name" value={form.name} onChange={update} required />
        <Input
          label="Email address"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update}
          error={errors.email}
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={update}
          hint="At least 8 characters"
          error={errors.password}
          required
        />
        <Input
          label="Type your password again"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={update}
          error={errors.confirm}
          required
        />

        {errors.form && (
          <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">
            {errors.form}
          </p>
        )}

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? 'Creating your studio…' : 'Create my account'}
        </Button>

        <p className="text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-ink underline underline-offset-4">
            Log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}