import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../components/ui/Logo'
import Input from '../components/ui/Input'
import Chip from '../components/ui/Chip'
import Button from '../components/ui/Button'
import api from '../lib/api'
import { CURRENCIES, DEFAULT_CURRENCY } from '../lib/currency'

const INDUSTRIES = [
  'Food and bakery',
  'Clothing and fashion',
  'Beauty and salon',
  'Café and restaurant',
  'Handmade and crafts',
  'Other',
]
const TONES = ['Friendly', 'Professional', 'Playful']

// The three steps: which API fields each one asks for, plus its tutor's tip
const STEPS = [
  {
    label: 'About your business',
    title: 'About your',
    em: 'business',
    fields: ['business_name', 'industry'],
    tip: 'Use the name your customers already know you by.',
  },
  {
    label: 'Your customers',
    title: 'Who buys',
    em: 'from you?',
    fields: ['description', 'target_audience', 'target_area'],
    tip: 'The clearer you describe your buyers, the better your ads will speak to them.',
  },
  {
    label: 'Your voice',
    title: 'How should you',
    em: 'sound?',
    fields: ['brand_tone', 'currency', 'monthly_budget'],
    tip: "Pick the tone you'd use when talking to a regular customer.",
  },
]

// Check one step in the browser, so people get instant, friendly feedback
function checkStep(step, form, industry) {
  const found = {}
  if (step === 0) {
    if (!form.business_name.trim()) found.business_name = 'Please enter your business name.'
    if (!industry) found.industry = 'Please tell us what industry your business is in.'
  }
  if (step === 1) {
    if (form.target_audience.trim().length < 3) {
      found.target_audience = 'Please tell us a little more (at least 3 characters).'
    }
    if (form.description.length > 1000) {
      found.description = 'Please keep your description under 1,000 characters.'
    }
    if (form.target_area.length > 255) {
      found.target_area = 'Please keep the area under 255 characters.'
    }
  }
  if (step === 2) {
    if (!form.brand_tone) found.brand_tone = 'Please choose how your brand should sound.'
    const budget = form.monthly_budget.trim()
    if (budget !== '' && (Number.isNaN(Number(budget)) || Number(budget) < 0)) {
      found.monthly_budget = 'Your monthly budget must be a number, for example 20000.'
    }
  }
  return found
}

export default function SetupPage() {
  const navigate = useNavigate()
  const headingRef = useRef(null)

  const [checking, setChecking] = useState(true)
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    business_name: '',
    industry: '',
    otherIndustry: '',
    description: '',
    target_audience: '',
    target_area: '',
    brand_tone: '',
    monthly_budget: '',
    currency: DEFAULT_CURRENCY,
  })

  // The wizard is shown once: if a profile already exists, go to the dashboard
  useEffect(() => {
    api
      .get('/profiles')
      .then(({ data }) => {
        if (data.length > 0) navigate('/dashboard', { replace: true })
        else setChecking(false)
      })
      .catch(() => setChecking(false))
  }, [navigate])

  // After each step change, move focus to the new heading so screen readers announce it
  useEffect(() => {
    headingRef.current?.focus()
  }, [step, done])

  // The industry we actually send: a chip, or what they typed after choosing Other
  const industry = form.industry === 'Other' ? form.otherIndustry.trim() : form.industry

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  function choose(field, value) {
    setForm({ ...form, [field]: value })
    setErrors({ ...errors, [field]: undefined })
  }

  async function save() {
    setSaving(true)
    try {
      await api.post('/profiles', {
        business_name: form.business_name.trim(),
        industry,
        description: form.description.trim() || null,
        target_audience: form.target_audience.trim(),
        target_area: form.target_area.trim() || null,
        brand_tone: form.brand_tone,
        monthly_budget: form.monthly_budget.trim() === '' ? null : Number(form.monthly_budget),
        currency: form.currency,
      })
      setDone(true)
    } catch (err) {
      const serverErrors = err.response?.data?.errors
      if (err.response?.status === 422 && serverErrors) {
        // Laravel sends { field: ['message'] }; keep the first message for each field
        const found = {}
        for (const [field, messages] of Object.entries(serverErrors)) found[field] = messages[0]
        setErrors(found)
        // Jump back to the first step that has a problem
        const badStep = STEPS.findIndex((s) => s.fields.some((f) => found[f]))
        if (badStep !== -1) setStep(badStep)
      } else if (!err.response) {
        setErrors({ form: 'You seem to be offline. Check your connection and try again.' })
      } else {
        setErrors({ form: 'Something went wrong on our side. Your answers are still here; please try again.' })
      }
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    const found = checkStep(step, form, industry)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    if (step < STEPS.length - 1) setStep(step + 1)
    else save()
  }

  function goBack() {
    setErrors({})
    setStep(step - 1)
  }

  const current = STEPS[step]

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-12 py-5 border-b border-line">
        <Logo variant="line" />
        <p className="eyebrow text-muted">Setting up your studio</p>
      </header>

      <main className="flex-1 w-full max-w-160 mx-auto px-6 py-14 flex flex-col gap-9">
        {checking ? (
          <p className="text-muted">One moment…</p>
        ) : done ? (
          /* Finished: the plan's done message */
          <div className="flex flex-col items-start gap-6">
            <p className="eyebrow text-muted">All set</p>
            <h1 ref={headingRef} tabIndex={-1} className="text-[52px] leading-none outline-none">
              Your studio is <em>ready.</em>
            </h1>
            <p className="text-muted">Let's write something.</p>
            <Button to="/dashboard">Go to my studio</Button>
          </div>
        ) : (
          <>
            {/* Progress: three bars, filled up to the current step */}
            <div className="flex flex-col gap-3.5">
              <div className="flex justify-between eyebrow text-muted">
                <span>
                  Step {step + 1} of {STEPS.length}
                </span>
                <span>{current.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                {STEPS.map((s, i) => (
                  <span
                    key={s.label}
                    className={`h-0.75 transition-colors duration-500 ${i <= step ? 'bg-ink' : 'bg-line'}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <h1 ref={headingRef} tabIndex={-1} className="text-[52px] leading-none outline-none">
                {current.title} <em>{current.em}</em>
              </h1>
              <p className="text-muted">
                Let's get to know your business. Answer once, and every piece of content will sound like you.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
              {step === 0 && (
                <>
                  <Input
                    label="Business name"
                    name="business_name"
                    value={form.business_name}
                    onChange={update}
                    hint="As your customers know it"
                    error={errors.business_name}
                    maxLength={255}
                  />
                  <fieldset className="flex flex-col gap-3">
                    <legend className="eyebrow text-muted mb-3">Industry</legend>
                    <div className="flex flex-wrap gap-2">
                      {INDUSTRIES.map((option) => (
                        <Chip key={option} selected={form.industry === option} onClick={() => choose('industry', option)}>
                          {option}
                        </Chip>
                      ))}
                    </div>
                    {form.industry === 'Other' && (
                      <Input
                        label="Your industry"
                        name="otherIndustry"
                        value={form.otherIndustry}
                        onChange={update}
                        maxLength={100}
                        className="mt-3"
                      />
                    )}
                    {errors.industry && <p className="text-[13px] text-error">{errors.industry}</p>}
                  </fieldset>
                </>
              )}

              {step === 1 && (
                <>
                  <Input
                    label="What do you sell?"
                    name="description"
                    value={form.description}
                    onChange={update}
                    hint="For example: home-baked cakes and buns"
                    error={errors.description}
                    maxLength={1000}
                  />
                  <Input
                    label="Who buys from you?"
                    name="target_audience"
                    value={form.target_audience}
                    onChange={update}
                    hint="For example: young families"
                    error={errors.target_audience}
                    maxLength={255}
                  />
                  <Input
                    label="Where are your customers? (optional)"
                    name="target_area"
                    value={form.target_area}
                    onChange={update}
                    hint="A city, area or neighbourhood, for example: Lahore, DHA and Gulberg. Leave empty if you sell everywhere."
                    error={errors.target_area}
                    maxLength={255}
                  />
                </>
              )}

              {step === 2 && (
                <>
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
                    inputMode="numeric"
                    min="0"
                    value={form.monthly_budget}
                    onChange={update}
                    hint="For example: 20000. Leave empty if you're not sure."
                    error={errors.monthly_budget}
                  />
                </>
              )}

              {/* The tutor's note, with the gold AI star */}
              <div className="bg-cream px-5 py-4 flex gap-3.5 items-start">
                <span className="text-gold leading-snug" aria-hidden="true">
                  ✦
                </span>
                <p className="text-[14px] leading-relaxed">{current.tip}</p>
              </div>

              {errors.form && (
                <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">
                  {errors.form}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={goBack}
                    className="eyebrow min-h-11 underline underline-offset-6 cursor-pointer"
                  >
                    ← Back
                  </button>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={saving}>
                  {step < STEPS.length - 1 ? 'Next' : saving ? 'Saving…' : 'Finish setup'}
                </Button>
              </div>
            </form>
          </>
        )}
      </main>
    </div>
  )
}