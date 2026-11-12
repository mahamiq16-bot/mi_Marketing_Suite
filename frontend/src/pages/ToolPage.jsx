import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../lib/api'
import Button from '../components/ui/Button'
import ResultView from '../components/tool/ResultView'

// Shown one after another while the AI is writing, as in the page plan
const LOADING_LINES = ['Reading your profile…', 'Finding the right words…', 'Polishing it up…']

// The owner's own request for this piece of content; the backend allows up to 500 characters
const BRIEF_LIMIT = 500

// Friendly words for each thing that can go wrong
function errorMessage(err) {
  if (!err.response) return 'You seem to be offline. Check your connection and try again.'
  // Laravel's own friendly message, for example "Please keep your request under 500 characters."
  if (err.response.status === 422) {
    const errors = err.response.data?.errors ?? {}
    return Object.values(errors)[0]?.[0] ?? 'Please check what you typed and try again.'
  }
  if (err.response.status === 429) return "You've created a lot today! Please wait a minute before the next one."
  if (err.response.status === 503) return "We couldn't write that just now. Please try again in a moment."
  return 'Something went wrong on our side. Your work is safe; please try again.'
}

// One page for all five tools. Each tool passes in its own words, colour and content type.
export default function ToolPage({ contentType, num, name, title, intro, buttonLabel, previewTitle, tip, dot, bar }) {
  // A lesson's "Try it" button can open a tool with an example request filled in (?brief=...)
  const [searchParams] = useSearchParams()
  const [profile, setProfile] = useState(null)
  const [brief, setBrief] = useState(searchParams.get('brief') ?? '')
  const [result, setResult] = useState(null)
  const [fromCache, setFromCache] = useState(false)
  const [loading, setLoading] = useState(false)
  const [loadingLine, setLoadingLine] = useState(0)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  // Load the business profile, because /generate needs its id
  useEffect(() => {
    api.get('/profiles').then(({ data }) => setProfile(data[0] ?? null))
  }, [])

  // While loading, move to the next loading line every 2 seconds
  useEffect(() => {
    if (!loading) return
    const timer = setInterval(() => setLoadingLine((line) => (line + 1) % LOADING_LINES.length), 2000)
    // Clean up: stop the timer when loading ends or the page closes
    return () => clearInterval(timer)
  }, [loading])

  async function generate() {
    if (brief.length > BRIEF_LIMIT) {
      setError(`Please keep your request under ${BRIEF_LIMIT} characters.`)
      return
    }
    setLoading(true)
    setLoadingLine(0)
    setError('')
    try {
      const { data } = await api.post('/generate', {
        business_profile_id: profile.id,
        content_type: contentType,
        // Optional; an empty request is sent as null
        brief: brief.trim() || null,
      })
      // output_text arrives as a JSON string, so we turn it back into an object
      setResult(JSON.parse(data.content.output_text))
      setFromCache(Boolean(data.from_cache))
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text)
      showToast('Copied. Paste it wherever you need it.')
    } catch {
      showToast("Couldn't copy. Please select the text and copy it yourself.")
    }
  }

  // A small message at the bottom of the screen that hides itself after 3 seconds
  function showToast(message) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3000)
  }

  return (
    <div className="flex flex-col gap-9">
      {/* Title and who we're writing for */}
      <div className="flex flex-col gap-3">
        <Link to="/dashboard" className="eyebrow text-muted self-start hover:text-ink">
          ← Your studio
        </Link>
        <p className="eyebrow text-muted flex items-center gap-2.5">
          <span aria-hidden="true" className={`w-2 h-2 rounded-full ${dot}`} />
          <span className="font-serif text-lg tracking-normal text-ink">{num}</span> {name}
        </p>
        <h1 className="text-[44px] md:text-[52px] leading-none">{title}</h1>
        <p className="text-muted">{intro}</p>
        {profile && (
          <p className="text-[14px]">
            Writing for <strong className="font-medium">{profile.business_name}</strong> · {profile.brand_tone} tone ·{' '}
            <Link to="/settings" className="underline underline-offset-4">
              Change
            </Link>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-10 items-start">
        {/* Left: the owner's request, the button and the tutor's note (solid box, so doodles stay behind it) */}
        <div className="flex-[1_1_300px] min-w-0 bg-paper border border-line p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="brief" className="eyebrow text-muted">
              What do you need this time? (optional)
            </label>
            <textarea
              id="brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={4}
              aria-describedby="brief-hint"
              placeholder="In your own words, for example: Eid sale, 20% off all cakes, order by 25 March"
              className="w-full p-3 border border-ink bg-paper text-[16px] font-light leading-relaxed outline-none focus:outline-2 focus:outline-offset-2 focus:outline-ink placeholder:text-muted/60"
            />
            <p id="brief-hint" className={`text-[12px] ${brief.length > BRIEF_LIMIT ? 'text-error' : 'text-muted'}`}>
              {brief.length} / {BRIEF_LIMIT} characters · Add offers, products, dates or places. Leave empty for general content.
            </p>
          </div>

          <Button onClick={generate} disabled={!profile || loading} fullWidth>
            {loading ? LOADING_LINES[loadingLine] : result ? 'Write again' : buttonLabel}
          </Button>
          <div className="bg-cream px-5 py-4 flex gap-3.5 items-start">
            <span className="text-gold leading-snug" aria-hidden="true">
              ✦
            </span>
            <div className="flex flex-col gap-1">
              <p className="eyebrow text-muted">Tutor's note</p>
              <p className="text-[14px] leading-relaxed">{tip}</p>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">
              {error}
            </p>
          )}
        </div>

        {/* Right: the preview card, with the tool's pastel bar on top (solid background) */}
        <section
          aria-labelledby="preview-heading"
          aria-busy={loading}
          className={`flex-[999_1_520px] min-w-0 bg-paper border border-line border-t-4 ${bar}`}
        >
          <div className="flex flex-wrap justify-between items-center gap-3 px-7 py-5 border-b border-line">
            <h2 id="preview-heading" className="text-[30px] leading-none">
              {previewTitle}
            </h2>
            {result && (
              <span className="eyebrow text-muted flex items-center gap-2">
                {fromCache && <span className="text-gold" aria-hidden="true">✦</span>}
                {fromCache ? 'AI busy · your last saved version' : 'Saved to your history'}
              </span>
            )}
          </div>
          <div className="px-7 py-2" aria-live="polite">
            {loading ? (
              <p className="py-10 text-muted">{LOADING_LINES[loadingLine]}</p>
            ) : result ? (
              <ResultView result={result} onCopy={copy} />
            ) : (
              <p className="py-10 text-muted">Your content will appear here. Press the button to begin.</p>
            )}
          </div>
        </section>
      </div>

      {/* The toast: a small ink bar at the bottom of the screen */}
      {toast && (
        <div role="status" className="fixed left-1/2 -translate-x-1/2 bottom-7 bg-ink text-paper px-5 py-3.5 text-[14px]">
          {toast}
        </div>
      )}
    </div>
  )
}