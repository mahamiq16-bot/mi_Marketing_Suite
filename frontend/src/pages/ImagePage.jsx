import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import Button from '../components/ui/Button'

const LOADING_LINES = ['Reading your profile\u2026', 'Painting your image\u2026', 'Almost ready\u2026']

function errorMessage(err) {
  if (!err.response) return 'You seem to be offline. Check your connection and try again.'
  if (err.response.status === 422) {
    const errors = err.response.data?.errors ?? {}
    return Object.values(errors)[0]?.[0] ?? 'Please check what you typed and try again.'
  }
  if (err.response.status === 429) return "You\u2019ve created a lot today! Please wait a minute before the next one."
  if (err.response.status === 503) return "We couldn\u2019t create that just now. Please try again in a moment."
  return 'Something went wrong on our side. Please try again.'
}

const BRIEF_LIMIT = 500

// Where the business name can sit on the picture
const POSITIONS = [
  { id: 'bottom', label: 'Bottom' },
  { id: 'center', label: 'Centre' },
  { id: 'top', label: 'Top' },
]

// Draws the business name on top of the picture and returns the finished picture as a data URL.
// The AI cannot spell reliably, so the name is added here, in the browser, and is always correct.
async function addBrandName(src, name, position) {
  const picture = new Image()
  picture.src = src
  await picture.decode()

  // Make sure the site's serif font is ready before drawing with it
  try {
    await document.fonts.load('600 40px "Cormorant Garamond"')
  } catch {
    // The fallback font (Georgia) is used if this fails
  }

  const canvas = document.createElement('canvas')
  canvas.width = picture.naturalWidth
  canvas.height = picture.naturalHeight
  const ctx = canvas.getContext('2d')
  ctx.drawImage(picture, 0, 0)

  const w = canvas.width
  const h = canvas.height
  const text = name.toUpperCase()

  // Start big, then shrink until the name fits in 80% of the picture's width
  let size = Math.round(w * 0.085)
  ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`
  ctx.letterSpacing = `${Math.round(size * 0.12)}px`
  while (ctx.measureText(text).width > w * 0.8 && size > 12) {
    size -= 2
    ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`
    ctx.letterSpacing = `${Math.round(size * 0.12)}px`
  }

  const y = position === 'top' ? h * 0.13 : position === 'center' ? h * 0.5 : h * 0.89

  // A soft shade behind the name, so it can be read on any picture
  const shade = ctx.createLinearGradient(0, y - size * 2, 0, y + size * 2)
  shade.addColorStop(0, 'rgba(0,0,0,0)')
  shade.addColorStop(0.5, 'rgba(0,0,0,0.38)')
  shade.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = shade
  ctx.fillRect(0, y - size * 2, w, size * 4)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = size * 0.2
  // letterSpacing adds space after the last letter too, so nudge the name back to the middle
  ctx.fillText(text, w / 2 + parseFloat(ctx.letterSpacing) / 2, y)

  return canvas.toDataURL('image/jpeg', 0.92)
}

export default function ImagePage() {
  const [profile, setProfile]       = useState(null)
  const [brief, setBrief]           = useState('')
  const [image, setImage]           = useState(null)   // the picture from the AI (data URL)
  const [showName, setShowName]     = useState(true)   // put the business name on the picture?
  const [position, setPosition]     = useState('bottom')
  const [branded, setBranded]       = useState(null)   // the picture with the name drawn on it
  const [loading, setLoading]       = useState(false)
  const [loadingLine, setLoadingLine] = useState(0)
  const [error, setError]           = useState('')

  useEffect(() => {
    api.get('/profiles').then(({ data }) => setProfile(data[0] ?? null))
  }, [])

  useEffect(() => {
    if (!loading) return
    const timer = setInterval(() => setLoadingLine((l) => (l + 1) % LOADING_LINES.length), 2000)
    return () => clearInterval(timer)
  }, [loading])

  // Draw the business name on the picture whenever the picture, the name or the position changes
  useEffect(() => {
    if (!image || !profile || !showName) return
    let cancelled = false
    addBrandName(image, profile.business_name, position)
      .then((url) => {
        if (!cancelled) setBranded({ source: image, url })
      })
      .catch(() => {
        // If drawing fails, the plain picture stays on screen
      })
    return () => {
      cancelled = true
    }
  }, [image, profile, showName, position])

  // What is shown and downloaded: the picture with the name on it, or the plain picture
  const finished = image && showName && branded?.source === image ? branded.url : image

  async function generate() {
    if (brief.length > BRIEF_LIMIT) {
      setError(`Please keep your request under ${BRIEF_LIMIT} characters.`)
      return
    }
    setLoading(true)
    setLoadingLine(0)
    setError('')
    try {
      const { data } = await api.post('/images', {
        business_profile_id: profile.id,
        brief: brief.trim() || null,
      })
      setImage(data.image)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  function download() {
    const a = document.createElement('a')
    a.href = finished
    a.download = 'mi-studio-image.jpg'
    a.click()
  }

  return (
    <div className="flex flex-col gap-9">
      <div className="flex flex-col gap-3">
        <Link to="/dashboard" className="eyebrow text-muted self-start hover:text-ink">
          {'\u2190'} Your studio
        </Link>
        <p className="eyebrow text-muted flex items-center gap-2.5">
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#F3D1DE] border border-ink/30" />
          <span className="font-serif text-lg tracking-normal text-ink">VI</span> Image
        </p>
        <h1 className="text-[44px] md:text-[52px] leading-none">Image generator</h1>
        <p className="text-muted">A marketing image made for your business, ready to download.</p>
        {profile && (
          <p className="text-[14px]">
            Generating for <strong className="font-medium">{profile.business_name}</strong> {'\u00B7'}{' '}
            <Link to="/settings" className="underline underline-offset-4">Change</Link>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-10 items-start">
        {/* Left: brief + button (solid box, so doodles stay behind it) */}
        <div className="flex-[1_1_300px] min-w-0 bg-paper border border-line p-6 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="brief" className="eyebrow text-muted">
              What should the image show? (optional)
            </label>
            <textarea
              id="brief"
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              rows={4}
              placeholder="For example: a cheerful display of our best-selling cakes"
              className="w-full p-3 border border-ink bg-paper text-[16px] font-light leading-relaxed outline-none focus:outline-2 focus:outline-offset-2 focus:outline-ink placeholder:text-muted/60"
            />
            <p className={`text-[12px] ${brief.length > BRIEF_LIMIT ? 'text-error' : 'text-muted'}`}>
              {brief.length} / {BRIEF_LIMIT} characters
            </p>
          </div>

          <fieldset className="flex flex-col gap-2.5">
            <legend className="eyebrow text-muted mb-1.5">Business name on the picture</legend>
            <label className="flex items-center gap-2.5 text-[15px] cursor-pointer">
              <input
                type="checkbox"
                checked={showName}
                onChange={(e) => setShowName(e.target.checked)}
                className="w-4 h-4 accent-ink"
              />
              Add {profile ? profile.business_name : 'my business name'} to the picture
            </label>
            {showName && (
              <div className="flex gap-5 text-[14px]">
                {POSITIONS.map((p) => (
                  <label key={p.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="name-position"
                      checked={position === p.id}
                      onChange={() => setPosition(p.id)}
                      className="accent-ink"
                    />
                    {p.label}
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <Button onClick={generate} disabled={!profile || loading} fullWidth>
            {loading ? LOADING_LINES[loadingLine] : image ? 'Generate another' : 'Generate image'}
          </Button>

          <div className="bg-cream px-5 py-4 flex gap-3.5 items-start">
            <span className="text-gold leading-snug" aria-hidden="true">✦</span>
            <div className="flex flex-col gap-1">
              <p className="eyebrow text-muted">Tutor{'\u2019'}s note</p>
              <p className="text-[14px] leading-relaxed">
                Describe what you want in the image: the product, the mood, the colours. The more specific you are, the better the result.
              </p>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-[14px] text-error bg-cream px-4 py-3">{error}</p>
          )}
        </div>

        {/* Right: image preview (solid background) */}
        <section
          aria-labelledby="preview-heading"
          aria-busy={loading}
          className="flex-[999_1_520px] min-w-0 bg-paper border border-line border-t-4 border-t-ink"
        >
          <div className="flex flex-wrap justify-between items-center gap-3 px-7 py-5 border-b border-line">
            <h2 id="preview-heading" className="text-[30px] leading-none">Your image</h2>
            {finished && !loading && (
              <button
                onClick={download}
                className="eyebrow text-muted hover:text-ink underline underline-offset-4"
              >
                Download
              </button>
            )}
          </div>

          <div className="px-7 py-6" aria-live="polite">
            {loading ? (
              <p className="py-10 text-muted">{LOADING_LINES[loadingLine]}</p>
            ) : image ? (
              <img
                src={finished}
                alt="AI-generated marketing image for your business"
                className="w-full h-auto block"
              />
            ) : (
              <p className="py-10 text-muted">Your image will appear here. Press the button to begin.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}