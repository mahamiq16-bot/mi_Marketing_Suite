import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'
import Button from '../components/ui/Button'
import Chip from '../components/ui/Chip'
import { CURRENCIES, DEFAULT_CURRENCY, money } from '../lib/currency'

// The highest monthly budget the API accepts (it must fit in the database column)
const MAX_BUDGET = 99999999

// One colour per slice, in order. Written out in full so Tailwind can find them.
const SLICE_COLOURS = [
  { stroke: 'stroke-sky', dot: 'bg-sky' },
  { stroke: 'stroke-lavender', dot: 'bg-lavender' },
  { stroke: 'stroke-mint', dot: 'bg-mint' },
  { stroke: 'stroke-peach', dot: 'bg-peach' },
  { stroke: 'stroke-lemon', dot: 'bg-lemon' },
]

// A ring chart made from circles. The circle's outline is exactly 100 units long,
// so a 40% slice is 40 units of line followed by 60 units of gap.
function Donut({ split }) {
  // Where each slice starts: the total of all the slices before it (for example 0, 50, 70, 85)
  const starts = split.map((_, i) => split.slice(0, i).reduce((sum, part) => sum + part.percent, 0))
  const summary = split.map((part) => `${part.label} ${part.percent}%`).join(', ')

  return (
    <svg viewBox="0 0 42 42" role="img" aria-label={`Budget split: ${summary}`} className="w-56 h-56 shrink-0 -rotate-90">
      {/* The grey ring underneath */}
      <circle cx="21" cy="21" r="15.915" fill="none" strokeWidth="6" className="stroke-line" />
      {split.map((part, i) => (
        <circle
          key={part.channel}
          cx="21"
          cy="21"
          r="15.915"
          fill="none"
          strokeWidth="6"
          strokeDasharray={`${part.percent} ${100 - part.percent}`}
          strokeDashoffset={-starts[i]}
          className={SLICE_COLOURS[i % SLICE_COLOURS.length].stroke}
        />
      ))}
    </svg>
  )
}

export default function BudgetPage() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [guide, setGuide] = useState(null) // the answer from /guidance
  const [budgetText, setBudgetText] = useState('') // what is typed in the box
  const [currencyChoice, setCurrencyChoice] = useState(DEFAULT_CURRENCY) // the chip chosen in the box
  const [whatIf, setWhatIf] = useState(null) // null means "use my saved budget"; otherwise { budget, currency }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // 1. Load the business profile, because /guidance needs its id
  useEffect(() => {
    api
      .get('/profiles')
      .then(({ data }) => {
        if (data.length === 0) {
          navigate('/setup', { replace: true })
          return
        }
        setProfile(data[0])
        // "15000.00" becomes "15000" in the box
        setBudgetText(data[0].monthly_budget == null ? '' : String(Number(data[0].monthly_budget)))
        setCurrencyChoice(data[0].currency || DEFAULT_CURRENCY)
      })
      .catch(() => {
        setError("We couldn't load your profile. Please refresh the page.")
        setLoading(false)
      })
  }, [navigate])

  // 2. Ask for the plan whenever the profile arrives or a "what if" budget is chosen
  useEffect(() => {
    if (!profile) return
    let ignore = false
    const params = { profile_id: profile.id }
    if (whatIf !== null) {
      params.budget = whatIf.budget
      params.currency = whatIf.currency
    }

    api
      .get('/guidance', { params })
      .then(({ data }) => {
        if (ignore) return
        setGuide(data)
        setError('')
      })
      .catch((err) => {
        if (ignore) return
        // 422 means the budget was not accepted; the API explains why in plain words
        if (err.response?.status === 422) setError(err.response.data.message)
        else setError("We couldn't load your plan. Please try again.")
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [profile, whatIf])

  // "What if I spent…?" Only asks the API; nothing is saved to the profile.
  function tryBudget(event) {
    event.preventDefault()
    const amount = String(budgetText).trim() === '' ? 0 : Number(budgetText)
    if (Number.isNaN(amount) || amount < 0) {
      setError('Please enter a budget of 0 or more, for example 5000.')
      return
    }
    if (amount > MAX_BUDGET) {
      setError(`Please enter a budget under ${MAX_BUDGET.toLocaleString('en-GB')}.`)
      return
    }
    setError('')
    if (whatIf && whatIf.budget === amount && whatIf.currency === currencyChoice) return
    setLoading(true)
    setWhatIf({ budget: amount, currency: currencyChoice })
  }

  function backToMine() {
    setBudgetText(profile.monthly_budget == null ? '' : String(Number(profile.monthly_budget)))
    setCurrencyChoice(profile.currency || DEFAULT_CURRENCY)
    setError('')
    if (whatIf === null) return
    setLoading(true)
    setWhatIf(null)
  }

  if (!guide && !error) {
    return <p className="text-muted">One moment…</p>
  }

  const split = guide?.split ?? []
  // The currency the plan is in: the API says which one it used
  const currency = guide?.currency ?? DEFAULT_CURRENCY

  return (
    <div className="flex flex-col gap-10">
      {/* Title */}
      <div className="flex flex-col gap-3">
        <h1 className="text-[44px] md:text-[52px] leading-none">
          Your budget <em>plan</em>
        </h1>
        <p className="text-muted">A simple monthly split, based on businesses like yours.</p>
        <div className="flex flex-wrap gap-2">
          <Chip>Rules, not AI</Chip>
          {guide?.band_label && <Chip>{guide.band_label} budget</Chip>}
          {guide?.industry_label && <Chip>{guide.industry_label}</Chip>}
        </div>
      </div>

      {/* Chart and the "what if" box */}
      <div className="flex flex-wrap gap-10 items-start">
        <section aria-label="Your split" aria-busy={loading} className="flex-[2_1_480px] bg-paper border border-ink p-7 flex flex-col gap-6">
          <div className="flex justify-between items-baseline gap-4">
            <p className="eyebrow text-muted">{whatIf === null ? 'Your monthly budget' : 'If you spent'}</p>
            <p className="font-serif text-[34px] leading-none">{money(guide?.monthly_budget, currency)}</p>
          </div>

          {split.length > 0 ? (
            <div className={`flex flex-wrap gap-8 items-center transition-opacity ${loading ? 'opacity-50' : ''}`}>
              <Donut split={split} />
              <ul className="flex-1 min-w-60 flex flex-col">
                {split.map((part, i) => (
                  <li key={part.channel} className="flex items-center gap-3 py-3 border-b border-line last:border-b-0">
                    <span aria-hidden="true" className={`w-3 h-3 shrink-0 rounded-full ${SLICE_COLOURS[i % SLICE_COLOURS.length].dot}`} />
                    <span className="flex-1">{part.label}</span>
                    <span className="text-muted text-[14px] w-12 text-right">{part.percent}%</span>
                    <span className="w-28 text-right">{money(part.amount, currency)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="leading-relaxed">
              With no budget yet, you don't need to spend anything. Start with the free actions below. They work.
            </p>
          )}
        </section>

        <form onSubmit={tryBudget} noValidate className="flex-[1_1_280px] bg-cream p-7 flex flex-col gap-4">
          <h2 className="text-[28px] leading-tight">
            What if I <em>spent…</em>
          </h2>
          <fieldset className="flex flex-col gap-2">
            <legend className="eyebrow text-muted mb-2">Currency</legend>
            <div className="flex flex-wrap gap-1.5">
              {CURRENCIES.map((c) => (
                <Chip key={c.code} selected={currencyChoice === c.code} onClick={() => setCurrencyChoice(c.code)} className="min-h-9 px-3">
                  <span title={c.label}>{c.code}</span>
                  <span className="sr-only"> ({c.label})</span>
                </Chip>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="budget-what-if" className="eyebrow text-muted">
              Monthly budget ({currencyChoice})
            </label>
            <input
              id="budget-what-if"
              type="number"
              min="0"
              max={MAX_BUDGET}
              inputMode="numeric"
              value={budgetText}
              onChange={(e) => setBudgetText(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby="budget-hint"
              className="min-h-11 bg-transparent border-0 border-b border-ink text-[17px] font-light outline-none focus:border-b-2"
            />
            <p id="budget-hint" className="text-[13px] text-muted">
              Just a preview. Your saved budget doesn't change.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-error text-[14px]">
              {error}
            </p>
          )}
          <Button type="submit" fullWidth disabled={loading}>
            Show the plan
          </Button>
          {whatIf !== null && (
            <button type="button" onClick={backToMine} className="eyebrow underline underline-offset-4 cursor-pointer self-start">
              Back to my budget
            </button>
          )}
        </form>
      </div>

      {/* Ideas and free actions (solid boxes) */}
      {guide && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section aria-labelledby="ideas-heading" className="bg-paper border border-line border-t-ink p-6 flex flex-col gap-3">
            <h2 id="ideas-heading" className="text-[28px] leading-tight">
              Ideas to <em>post</em>
            </h2>
            <ul className="flex flex-col gap-2.5 list-disc pl-5">
              {(guide.ideas ?? []).map((idea, i) => (
                <li key={i} className="leading-relaxed">
                  {idea}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="free-heading" className="bg-paper border border-line border-t-ink p-6 flex flex-col gap-3">
            <h2 id="free-heading" className="text-[28px] leading-tight">
              Free things to <em>do</em>
            </h2>
            <ul className="flex flex-col gap-2.5 list-disc pl-5">
              {(guide.free_actions ?? []).map((action, i) => (
                <li key={i} className="leading-relaxed">
                  {action}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* Where the numbers come from */}
      {guide?.note && <p className="bg-paper px-4 py-3 text-[13px] text-muted max-w-180 leading-relaxed">{guide.note}</p>}
    </div>
  )
}