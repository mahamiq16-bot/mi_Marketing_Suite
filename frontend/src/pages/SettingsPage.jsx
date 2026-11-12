import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import Input from '../components/ui/Input'
import Chip from '../components/ui/Chip'
import Button from '../components/ui/Button'
import { CURRENCIES, DEFAULT_CURRENCY } from '../lib/currency'

// The same choices as the setup wizard
const INDUSTRIES = [
  'Food and bakery',
  'Clothing and fashion',
  'Beauty and salon',
  'Café and restaurant',
  'Handmade and crafts',
  'Other',
]
const TONES = ['Friendly', 'Professional', 'Playful']

// "Saffron Bakes" becomes "SB" for the circle
function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

// Turn a saved profile into the form's starting values
function toForm(profile) {
  const known = INDUSTRIES.includes(profile.industry)
  return {
    business_name: profile.business_name ?? '',
    // A typed industry (not one of the chips) shows as "Other" with the text filled in
    industry: known ? profile.industry : 'Other',
    otherIndustry: known ? '' : profile.industry ?? '',
    description: profile.description ?? '',
    target_audience: profile.target_audience ?? '',
    target_area: profile.target_area ?? '',
    // Match the tone chip even if it was saved in small letters
    brand_tone: TONES.find((t) => t.toLowerCase() === String(profile.brand_tone).toLowerCase()) ?? profile.brand_tone ?? '',
    // The database sends "15000.00"; Number() turns it into 15000
    monthly_budget: profile.monthly_budget == null ? '' : String(Number(profile.monthly_budget)),
    currency: profile.currency || DEFAULT_CURRENCY,
  }
}

// Check the whole form in the browser first, with the same friendly words as the setup wizard
function check(form, industry) {
  const found = {}
  if (!form.business_name.trim()) found.business_name = 'Please enter your business name.'
  if (!industry) found.industry = 'Please tell us what industry your business is in.'
  if (form.target_audience.trim().length < 3) {
    found.target_audience = 'Please tell us a little more (at least 3 characters).'
  }
  if (form.description.length > 1000) found.description = 'Please keep your description under 1,000 characters.'
  if (form.target_area.length > 255) found.target_area = 'Please keep the area under 255 characters.'
  if (!form.brand_tone) found.brand_tone = 'Please choose how your brand should sound.'
  const budget = form.monthly_budget.trim()
  if (budget !== '' && (Number.isNaN(Number(budget)) || Number(budget) < 0)) {
    found.monthly_budget = 'Your monthly budget must be a number, for example 20000.'
  }
  return found
}

// Same rules as the backend, so people see the message before anything is sent
function checkName(name) {
  if (!name.trim()) return 'Please enter your name.'
  if (name.trim().length > 255) return 'Please keep your name under 255 characters.'
  return ''
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Account name form (separate from the business profile)
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameSaved, setNameSaved] = useState(false)

  // Load the account and the business profile together
  useEffect(() => {
    Promise.all([api.get('/user'), api.get('/profiles')])
      .then(([userRes, profilesRes]) => {
        if (profilesRes.data.length === 0) {
          navigate('/setup', { replace: true })
          return
        }
        setUser(userRes.data)
        setName(userRes.data.name ?? '')
        setProfile(profilesRes.data[0])
        setForm(toForm(profilesRes.data[0]))
      })
      .catch(() => setErrors({ form: "We couldn't load your settings. Please refresh the page." }))
  }, [navigate])

  if (!form) {
    return errors.form ? (
      <p role="alert" className="text-error">
        {errors.form}
      </p>
    ) : (
      <p className="text-muted">One moment…</p>
    )
  }

  // The industry we actually send: a chip, or what they typed after choosing Other
  const industry = form.industry === 'Other' ? form.otherIndustry.trim() : form.industry

  // Any change hides the old "saved" message
  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setSaved(false)
  }

  function choose(field, value) {
    setForm({ ...form, [field]: value })
    setErrors({ ...errors, [field]: undefined })
    setSaved(false)
  }

  async function saveName(event) {
    event.preventDefault()
    const problem = checkName(name)
    setNameError(problem)
    if (problem) return

    setSavingName(true)
    try {
      // Laravel trims, checks and saves the name, then sends back the updated user
      const { data } = await api.put('/user', { name: name.trim() })
      setUser(data.user)
      setName(data.user.name)
      setNameSaved(true)
    } catch (err) {
      if (err.response?.status === 422) {
        setNameError(err.response.data?.errors?.name?.[0] ?? 'Please enter your name.')
      } else if (!err.response) {
        setNameError('You seem to be offline. Check your connection and try again.')
      } else {
        setNameError('Something went wrong on our side. Please try again.')
      }
    } finally {
      setSavingName(false)
    }
  }

  async function save(event) {
    event.preventDefault()
    const found = check(form, industry)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      const { data } = await api.put(`/profiles/${profile.id}`, {
        business_name: form.business_name.trim(),
        industry,
        description: form.description.trim() || null,
        target_audience: form.target_audience.trim(),
        target_area: form.target_area.trim() || null,
        brand_tone: form.brand_tone,
        monthly_budget: form.monthly_budget.trim() === '' ? null : Number(form.monthly_budget),
        currency: form.currency,
      })
      setProfile(data)
      setSaved(true)
    } catch (err) {
      const serverErrors = err.response?.data?.errors
      if (err.response?.status === 422 && serverErrors) {
        // Laravel sends { field: ['message'] }; keep the first message for each field
        const fromServer = {}
        for (const [field, messages] of Object.entries(serverErrors)) fromServer[field] = messages[0]
        setErrors(fromServer)
      } else if (!err.response) {
        setErrors({ form: 'You seem to be offline. Check your connection and try again.' })
      } else {
        setErrors({ form: 'Something went wrong on our side. Your changes are still here; please try again.' })
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-9">
      <h1 className="text-[44px] md:text-[52px] leading-none">
        Your <em>settings</em>
      </h1>

      <div className="flex flex-wrap gap-12 items-start">
        {/* Account: the name can be changed here, the email is shown only (solid box) */}
        <section aria-labelledby="account-heading" className="flex-[1_1_220px] max-w-70 bg-paper border border-line border-t-ink p-5 flex flex-col gap-4">
          <h2 id="account-heading" className="eyebrow font-sans">
            Account
          </h2>

          <form onSubmit={saveName} noValidate className="flex flex-col gap-3">
            <Input
              label="Name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setNameError('')
                setNameSaved(false)
              }}
              error={nameError}
            />
            <div className="flex flex-col gap-3">
              <Button type="submit" disabled={savingName || name.trim() === (user?.name ?? '')}>
                {savingName ? 'Saving…' : 'Save name'}
              </Button>
              <p role="status" aria-live="polite">
                {nameSaved && (
                  <span className="flex items-center gap-2.5 px-4.5 py-3 bg-ink text-paper text-[14px]">
                    <span className="text-mint">✓</span>
                    Your name is updated.
                  </span>
                )}
              </p>
            </div>
          </form>

          <div className="flex flex-col gap-1">
            <p className="eyebrow text-muted">Email</p>
            <p className="break-all">{user?.email}</p>
          </div>
        </section>

        {/* Business profile: every tool reads this (solid box) */}
        <form
          onSubmit={save}
          noValidate
          aria-labelledby="profile-heading"
          className="flex-[999_1_520px] min-w-0 bg-paper border border-line p-7 flex flex-col gap-7"
        >
          <div className="flex items-center gap-5 pb-6 border-b border-line">
            <div className="w-18 h-18 shrink-0 rounded-full border border-ink flex items-center justify-center font-serif italic text-[28px]">
              {initials(form.business_name)}
            </div>
            <div className="flex flex-col gap-1">
              <h2 id="profile-heading" className="text-[30px] leading-none">
                Business profile
              </h2>
              <p className="text-muted text-[14px]">Every tool reads this, so keep it up to date.</p>
            </div>
          </div>

          <Input
            label="Business name"
            name="business_name"
            value={form.business_name}
            onChange={update}
            error={errors.business_name}
          />

          <fieldset className="flex flex-col gap-3">
            <legend className="eyebrow text-muted mb-3">Your industry</legend>
            <div className="flex flex-wrap gap-2">
              {INDUSTRIES.map((item) => (
                <Chip key={item} selected={form.industry === item} onClick={() => choose('industry', item)}>
                  {item}
                </Chip>
              ))}
            </div>
            {form.industry === 'Other' && (
              <Input
                label="Type your industry"
                name="otherIndustry"
                value={form.otherIndustry}
                onChange={update}
              />
            )}
            {errors.industry && <p className="text-[13px] text-error">{errors.industry}</p>}
          </fieldset>

          <Input
            label="What do you sell?"
            name="description"
            value={form.description}
            onChange={update}
            hint="For example: home-baked cakes and buns"
            error={errors.description}
          />

          <Input
            label="Who buys from you?"
            name="target_audience"
            value={form.target_audience}
            onChange={update}
            hint="For example: young families"
            error={errors.target_audience}
          />

          <Input
            label="Where are your customers? (optional)"
            name="target_area"
            value={form.target_area}
            onChange={update}
            hint="A city, area or neighbourhood, for example: Lahore, DHA and Gulberg. Leave empty if you sell everywhere."
            error={errors.target_area}
          />

          <fieldset className="flex flex-col gap-3">
            <legend className="eyebrow text-muted mb-3">Brand tone</legend>
            <div className="flex flex-wrap gap-2">
              {TONES.map((tone) => (
                <Chip key={tone} selected={form.brand_tone === tone} onClick={() => choose('brand_tone', tone)}>
                  {tone}
                </Chip>
              ))}
            </div>
            {errors.brand_tone && <p className="text-[13px] text-error">{errors.brand_tone}</p>}
          </fieldset>

          <fieldset className="flex flex-col gap-3">
            <legend className="eyebrow text-muted mb-3">Currency</legend>
            <div className="flex flex-wrap gap-2">
              {CURRENCIES.map((c) => (
                <Chip key={c.code} selected={form.currency === c.code} onClick={() => choose('currency', c.code)}>
                  <span title={c.label}>{c.code}</span>
                  <span className="sr-only"> ({c.label})</span>
                </Chip>
              ))}
            </div>
            {errors.currency && <p className="text-[13px] text-error">{errors.currency}</p>}
          </fieldset>

          <Input
            label={`Monthly marketing budget, ${form.currency} (optional)`}
            name="monthly_budget"
            type="number"
            min="0"
            inputMode="numeric"
            value={form.monthly_budget}
            onChange={update}
            hint="Leave empty if you're not sure."
            error={errors.monthly_budget}
          />

          {errors.form && (
            <p role="alert" className="text-error">
              {errors.form}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
            <p role="status" aria-live="polite">
              {saved && (
                <span className="flex items-center gap-2.5 px-4.5 py-3 bg-ink text-paper text-[14px]">
                  <span className="text-mint">✓</span>
                  Your profile is updated. New content will use it.
                </span>
              )}
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}