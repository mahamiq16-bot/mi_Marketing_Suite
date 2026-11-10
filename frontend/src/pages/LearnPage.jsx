import { useEffect, useState } from 'react'
import api from '../lib/api'
import Button from '../components/ui/Button'
import Certificate from '../components/learn/Certificate'

// A free video and two readings for each lesson, shown under the lesson text
const RESOURCES = {
  'marketing-basics': {
    video: { label: 'Digital Marketing for Beginners — HubSpot', url: 'https://www.youtube.com/results?search_query=digital+marketing+for+beginners+hubspot' },
    reads: [
      { label: 'HubSpot Free Marketing Courses', url: 'https://academy.hubspot.com/courses/digital-marketing' },
      { label: 'Google Digital Garage — Free Certificate', url: 'https://learndigital.withgoogle.com/digitalgarage' },
    ],
  },
  'know-your-audience': {
    video: { label: 'How to Find Your Target Audience — Neil Patel', url: 'https://www.youtube.com/results?search_query=how+to+find+your+target+audience+neil+patel' },
    reads: [
      { label: 'Think With Google — Consumer Insights', url: 'https://www.thinkwithgoogle.com/consumer-insights/' },
      { label: 'Google Market Finder (free tool)', url: 'https://marketfinder.thinkwithgoogle.com' },
    ],
  },
  'key-marketing-terms': {
    video: { label: 'Marketing Terms Explained — Neil Patel', url: 'https://www.youtube.com/results?search_query=digital+marketing+terms+explained+beginners' },
    reads: [
      { label: 'HubSpot Marketing Glossary (free)', url: 'https://blog.hubspot.com/marketing/marketing-terms' },
      { label: 'Google Digital Garage — Free Certificate', url: 'https://learndigital.withgoogle.com/digitalgarage' },
    ],
  },
  'the-hook-rule': {
    video: { label: 'How to Write a Hook — Alex Hormozi', url: 'https://www.youtube.com/results?search_query=how+to+write+a+hook+alex+hormozi' },
    reads: [
      { label: 'Copyblogger — Headline Writing Guide (free)', url: 'https://copyblogger.com/magnetic-headlines/' },
      { label: 'The Boron Letters — Gary Halbert (free)', url: 'https://www.thegaryhalbertletter.com/newsletters/zingers.htm' },
    ],
  },
  'consistency-beats-perfection': {
    video: { label: 'Content Consistency Strategy', url: 'https://www.youtube.com/results?search_query=content+consistency+strategy+social+media' },
    reads: [
      { label: 'Buffer Content Strategy Guide (free)', url: 'https://buffer.com/library/content-marketing-strategy/' },
      { label: 'Atomic Habits — James Clear (summary)', url: 'https://jamesclear.com/atomic-habits' },
    ],
  },
  'write-for-one-person': {
    video: { label: 'Copywriting for Beginners — Alex Hormozi', url: 'https://www.youtube.com/results?search_query=copywriting+for+beginners+alex+hormozi' },
    reads: [
      { label: 'Copyhackers — Free Copywriting Guides', url: 'https://copyhackers.com/copywriting-tutorial/' },
      { label: 'The Boron Letters — Gary Halbert (free)', url: 'https://www.thegaryhalbertletter.com/newsletters/zingers.htm' },
    ],
  },
  'the-marketing-funnel': {
    video: { label: 'Marketing Funnel Explained — HubSpot', url: 'https://www.youtube.com/results?search_query=marketing+funnel+explained+hubspot' },
    reads: [
      { label: 'HubSpot — What is a Marketing Funnel?', url: 'https://blog.hubspot.com/marketing/marketing-funnel' },
      { label: 'DotCom Secrets — Russell Brunson (free)', url: 'https://www.dotcomsecrets.com' },
    ],
  },
  'lead-generation': {
    video: { label: 'Lead Generation for Small Business — Neil Patel', url: 'https://www.youtube.com/results?search_query=lead+generation+small+business+neil+patel' },
    reads: [
      { label: '$100M Leads — Alex Hormozi (free download)', url: 'https://www.acquisition.com/books' },
      { label: 'HubSpot Lead Generation Guide (free)', url: 'https://blog.hubspot.com/marketing/beginner-inbound-lead-generation-guide-ht' },
    ],
  },
  'meta-ads-how-they-work': {
    video: { label: 'Facebook & Instagram Ads for Beginners 2024', url: 'https://www.youtube.com/results?search_query=facebook+instagram+ads+for+beginners+2024' },
    reads: [
      { label: 'Meta Blueprint — Free Official Courses', url: 'https://www.facebook.com/business/learn' },
      { label: 'Meta Ads Guide — Business Help Centre', url: 'https://www.facebook.com/business/ads-guide' },
    ],
  },
  'calls-to-action': {
    video: { label: 'Call to Action Examples That Convert', url: 'https://www.youtube.com/results?search_query=call+to+action+marketing+examples+that+convert' },
    reads: [
      { label: 'Unbounce — CTA Guide (free)', url: 'https://unbounce.com/landing-pages/call-to-action/' },
      { label: 'Influence — Robert Cialdini (summary)', url: 'https://www.samuelthomasdavies.com/book-summaries/business/influence/' },
    ],
  },
  'social-proof': {
    video: { label: 'Social Proof in Marketing — examples', url: 'https://www.youtube.com/results?search_query=social+proof+marketing+strategy+examples' },
    reads: [
      { label: 'Influence — Robert Cialdini (free summary)', url: 'https://www.samuelthomasdavies.com/book-summaries/business/influence/' },
      { label: 'Nielsen — Global Trust in Advertising', url: 'https://www.nielsen.com/insights/2021/trust-in-advertising/' },
    ],
  },
  'use-your-story': {
    video: { label: 'Start With Why — Simon Sinek', url: 'https://www.youtube.com/results?search_query=simon+sinek+start+with+why+brand+story' },
    reads: [
      { label: 'Start With Why — Simon Sinek (free summary)', url: 'https://www.samuelthomasdavies.com/book-summaries/business/start-with-why/' },
      { label: 'StoryBrand Framework — Donald Miller', url: 'https://storybrand.com/what-is-storybrand/' },
    ],
  },
  'revenue-and-sales-patterns': {
    video: { label: 'Revenue Growth Strategies — Alex Hormozi', url: 'https://www.youtube.com/results?search_query=revenue+growth+strategies+alex+hormozi' },
    reads: [
      { label: '$100M Offers — Alex Hormozi (free download)', url: 'https://www.acquisition.com/books' },
      { label: 'Principles of Marketing — Kotler (free textbook)', url: 'https://open.umn.edu/opentextbooks/textbooks/principles-of-marketing' },
    ],
  },
  'content-marketing-patterns': {
    video: { label: 'Content Marketing Strategy — Neil Patel', url: 'https://www.youtube.com/results?search_query=content+marketing+strategy+neil+patel+2024' },
    reads: [
      { label: 'Content Marketing Institute — Free Articles', url: 'https://contentmarketinginstitute.com/articles/' },
      { label: 'Content Inc — Joe Pulizzi (overview)', url: 'https://contentmarketinginstitute.com/articles/content-inc-joe-pulizzi/' },
    ],
  },
  'meta-ads-advanced': {
    video: { label: 'Advanced Meta Ads Strategy 2024', url: 'https://www.youtube.com/results?search_query=advanced+facebook+ads+strategy+2024+scaling' },
    reads: [
      { label: 'Meta Blueprint Advanced Courses (free)', url: 'https://www.facebook.com/business/learn/certification' },
      { label: 'AdEspresso Facebook Ads Guide (free)', url: 'https://adespresso.com/guides/facebook-ads-beginner/' },
    ],
  },
  'seo-and-discoverability': {
    video: { label: 'SEO for Beginners — Ahrefs', url: 'https://www.youtube.com/results?search_query=SEO+for+beginners+ahrefs+2024' },
    reads: [
      { label: 'Google SEO Starter Guide (free)', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' },
      { label: "Moz Beginner's Guide to SEO (free)", url: 'https://moz.com/beginners-guide-to-seo' },
    ],
  },
  'building-a-marketing-system': {
    video: { label: 'Build a Marketing System — Neil Patel', url: 'https://www.youtube.com/results?search_query=build+a+marketing+system+small+business+neil+patel' },
    reads: [
      { label: 'Traction — Gabriel Weinberg (free summary)', url: 'https://www.samuelthomasdavies.com/book-summaries/business/traction/' },
      { label: 'Marketing Made Simple — Donald Miller', url: 'https://storybrand.com/marketing-made-simple/' },
    ],
  },
}

// The three levels, in order. Each box is tinted like the tools on the dashboard:
// the pastel in light mode, a dark shade of it in dark mode.
const LEVELS = [
  { name: 'Basic', icon: '🌱', tint: 'var(--color-mint)' },
  { name: 'Intermediate', icon: '🚀', tint: 'var(--color-sky)' },
  { name: 'Master', icon: '👑', tint: 'var(--color-lavender)' },
]

// Shared look for the level boxes (the same idea as TOOL_CARD on the dashboard)
const LEVEL_BOX =
  'p-6 flex flex-wrap items-center justify-between gap-4 bg-(--tool) [[data-theme=dark]_&]:bg-(--tool-dark)'

function tintStyle(tint) {
  return { '--tool': tint, '--tool-dark': `color-mix(in srgb, ${tint} 14%, var(--color-paper))` }
}

// Printing: one A4 landscape page with nothing but the certificate
const PRINT_CSS = `
@media print {
  @page { size: A4 landscape; margin: 0; }
  body { background-image: none !important; }
}
`

// Buttons on the dark backdrop stay white in both themes
const OVERLAY_BTN =
  'eyebrow inline-flex items-center justify-center min-h-[54px] px-8 border border-white cursor-pointer ' +
  'transition-colors hover:bg-white hover:text-black ' +
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'

// The certificate pop-up: type a name, see the certificate, then print or save it as a PDF
function CertModal({ level, lessonCount, onClose }) {
  const [name, setName] = useState('')
  const [step, setStep] = useState('name') // 'name' or 'preview'

  // Esc closes the pop-up
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function preview(e) {
    e.preventDefault()
    if (name.trim()) setStep('preview')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/85 p-4 md:p-8 flex items-start md:items-center justify-center print:bg-white print:p-0 print:items-center"
    >
      <style>{PRINT_CSS}</style>

      {step === 'name' ? (
        <form
          onSubmit={preview}
          className="relative w-full max-w-lg bg-paper text-ink border border-ink p-8 flex flex-col gap-6 print:hidden"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 eyebrow text-muted hover:text-ink cursor-pointer"
          >
            Close
          </button>
          <div className="flex flex-col gap-2 pt-4">
            <p className="eyebrow text-muted">{level} level complete</p>
            <h2 id="cert-title" className="text-[34px] leading-none">
              Claim your <em>certificate</em>
            </h2>
            <p className="text-muted">Type your name exactly as you want it printed.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cert-name" className="eyebrow text-muted">
              Your full name
            </label>
            <input
              id="cert-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={50}
              className="min-h-11 bg-transparent border-0 border-b border-ink text-[17px] font-light text-ink outline-none focus:shadow-[0_1px_0_0_var(--color-ink)]"
            />
          </div>
          <Button type="submit" fullWidth disabled={!name.trim()}>
            See my certificate
          </Button>
        </form>
      ) : (
        <div className="w-full max-w-5xl flex flex-col gap-5 print:max-w-none print:w-[296mm]">
          <h2 id="cert-title" className="sr-only">
            Your {level} certificate
          </h2>
          <div className="shadow-2xl print:shadow-none">
            <Certificate name={name.trim()} level={level} lessonCount={lessonCount} />
          </div>
          <div className="flex flex-wrap justify-center gap-3 print:hidden">
            <button type="button" onClick={() => window.print()} className={`${OVERLAY_BTN} bg-white text-black`}>
              Print or save as PDF
            </button>
            <button type="button" onClick={() => setStep('name')} className={`${OVERLAY_BTN} text-white`}>
              Change name
            </button>
            <button type="button" onClick={onClose} className={`${OVERLAY_BTN} text-white`}>
              Close
            </button>
          </div>
          <p className="text-center text-[13px] text-white/70 print:hidden">
            To save a PDF, choose "Save as PDF" as the printer. Landscape is set for you.
          </p>
        </div>
      )}
    </div>
  )
}

export default function LearnPage() {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [open, setOpen] = useState(null)
  const [detail, setDetail] = useState({})
  const [saving, setSaving] = useState(null)
  const [saveError, setSaveError] = useState(null) // { slug, message }
  const [certLevel, setCertLevel] = useState(null)

  useEffect(() => {
    // Progress used to be kept in this browser only. It now lives in the user's account,
    // so the old browser copy is cleared to stop it confusing anyone.
    try {
      localStorage.removeItem('learn_done')
    } catch {
      // Storage can be blocked; nothing to clear then
    }

    api
      .get('/learn')
      .then(({ data }) => setLessons(data))
      .catch(() => setLoadError("We couldn't load the lessons. Please refresh the page."))
      .finally(() => setLoading(false))
  }, [])

  // Open or close a lesson. Its full text is fetched the first time it opens.
  async function toggle(slug) {
    if (open === slug) {
      setOpen(null)
      return
    }
    setOpen(slug)
    if (!detail[slug]) {
      try {
        const { data } = await api.get(`/learn/${slug}`)
        setDetail((d) => ({ ...d, [slug]: data }))
      } catch {
        setDetail((d) => ({ ...d, [slug]: { failed: true } }))
      }
    }
  }

  // Save "done" or "not done" to the account. The tick shows straight away,
  // and goes back if the save fails.
  async function setDone(slug, done) {
    setSaving(slug)
    setSaveError(null)
    setLessons((all) => all.map((l) => (l.slug === slug ? { ...l, done } : l)))
    try {
      if (done) {
        await api.post(`/learn/${slug}/complete`)
      } else {
        await api.delete(`/learn/${slug}/complete`)
      }
    } catch {
      setLessons((all) => all.map((l) => (l.slug === slug ? { ...l, done: !done } : l)))
      setSaveError({ slug, message: "We couldn't save that. Please check your connection and try again." })
    } finally {
      setSaving(null)
    }
  }

  if (loading) {
    return <p className="text-muted">One moment…</p>
  }

  const doneTotal = lessons.filter((l) => l.done).length

  return (
    <>
      <div className="max-w-3xl mx-auto flex flex-col gap-12 print:hidden">
        {/* Heading */}
        <div className="flex flex-col gap-2">
          <h1 className="text-[44px] md:text-[52px] leading-none">
            Learn to market <em>better.</em>
          </h1>
          <p className="text-muted">Three levels: Basic, Intermediate and Master. Finish a level to get its certificate.</p>
          {lessons.length > 0 && (
            <p className="eyebrow text-muted mt-2" aria-live="polite">
              {doneTotal} of {lessons.length} lessons done
            </p>
          )}
        </div>

        {loadError && (
          <p role="alert" className="text-error">
            {loadError}
          </p>
        )}

        {LEVELS.map((level) => {
          const group = lessons.filter((l) => l.level === level.name)
          if (group.length === 0) return null

          const finished = group.filter((l) => l.done).length
          const pct = Math.round((finished / group.length) * 100)
          const complete = finished === group.length

          return (
            <section key={level.name} aria-labelledby={`level-${level.name}`} className="flex flex-col">
              {/* Level box */}
              <div className={LEVEL_BOX} style={tintStyle(level.tint)}>
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="text-3xl">
                    {level.icon}
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h2 id={`level-${level.name}`} className="text-[30px] leading-none">
                      {level.name}
                    </h2>
                    <p className="eyebrow text-muted">
                      {group.length} lessons · {pct}% done
                    </p>
                  </div>
                </div>
                {complete && (
                  <Button variant="outline" onClick={() => setCertLevel(level.name)}>
                    Get certificate
                  </Button>
                )}
              </div>

              {/* Progress bar */}
              <div
                role="progressbar"
                aria-label={`${level.name} progress`}
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1 bg-ink/10"
              >
                <div className="h-full bg-ink transition-[width] duration-500" style={{ width: `${pct}%` }} />
              </div>

              {/* Lessons */}
              <ul className="bg-paper border border-t-0 border-line">
                {group.map((lesson, i) => {
                  const isOpen = open === lesson.slug
                  const full = detail[lesson.slug]
                  const res = RESOURCES[lesson.slug]
                  const panelId = `lesson-${lesson.slug}`

                  return (
                    <li key={lesson.slug} className="border-b border-line last:border-b-0">
                      <button
                        type="button"
                        onClick={() => toggle(lesson.slug)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="w-full flex items-center gap-4 px-5 py-4 text-left cursor-pointer hover:bg-cream transition-colors"
                      >
                        <span className="font-serif text-[20px] text-muted w-6 shrink-0">{i + 1}</span>
                        <span aria-hidden="true" className="text-xl shrink-0">
                          {lesson.emoji}
                        </span>
                        <span className={`flex-1 ${lesson.done ? 'line-through text-muted' : ''}`}>
                          {lesson.title}
                        </span>
                        {lesson.done && <span className="eyebrow text-muted shrink-0">✓ Done</span>}
                        <span
                          aria-hidden="true"
                          className={`text-xl text-muted transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}
                        >
                          +
                        </span>
                      </button>

                      {isOpen && (
                        <div id={panelId} className="px-5 pb-6 pt-1 flex flex-col gap-5">
                          {!full && <p className="text-muted">One moment…</p>}

                          {full?.failed && (
                            <p role="alert" className="text-error">
                              We couldn't load this lesson. Close it and try again.
                            </p>
                          )}

                          {full && !full.failed && (
                            <>
                              <p className="leading-relaxed whitespace-pre-line">{full.body}</p>

                              {full.tip && (
                                <div className="bg-cream border-l-2 border-gold px-4 py-3 flex flex-col gap-1">
                                  <p className="eyebrow text-muted">Quick tip</p>
                                  <p>{full.tip}</p>
                                </div>
                              )}

                              {res && (
                                <div className="flex flex-col gap-2">
                                  <p className="eyebrow text-muted">Keep learning</p>
                                  {[{ ...res.video, kind: 'Watch' }, ...res.reads.map((r) => ({ ...r, kind: 'Read' }))].map(
                                    (link) => (
                                      <a
                                        key={link.url + link.label}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="self-start underline underline-offset-4 hover:text-muted"
                                      >
                                        {link.kind}: {link.label} ↗<span className="sr-only"> (opens in a new tab)</span>
                                      </a>
                                    ),
                                  )}
                                </div>
                              )}
                            </>
                          )}

                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            {lesson.done ? (
                              <Button
                                variant="outline"
                                onClick={() => setDone(lesson.slug, false)}
                                disabled={saving === lesson.slug}
                              >
                                Mark as not done
                              </Button>
                            ) : (
                              <Button onClick={() => setDone(lesson.slug, true)} disabled={saving === lesson.slug}>
                                ✓ Mark as complete
                              </Button>
                            )}
                            {saveError?.slug === lesson.slug && (
                              <p role="alert" className="text-error text-[14px]">
                                {saveError.message}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      {certLevel && (
        <CertModal
          level={certLevel}
          lessonCount={lessons.filter((l) => l.level === certLevel).length}
          onClose={() => setCertLevel(null)}
        />
      )}
    </>
  )
}