import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import Chip from '../components/ui/Chip'
import Button from '../components/ui/Button'
import { money } from '../lib/currency'

// The six tools, in the order of the mockup. Class names are written out in full
// so Tailwind can find them (it can't see class names that are built from pieces).
// "dot" is the little circle (also used in "Your latest work"); "tint" colours the whole box.
const TOOLS = [
  {
    num: 'I', name: 'Facebook ad', slug: 'facebook_ad', path: '/create/facebook-ad',
    dot: 'bg-sky', tint: 'var(--color-sky)',
    text: 'Ad copy that gets people to click.', hover: 'Headline, text and button, ready to post →',
  },
  {
    num: 'II', name: 'Captions', slug: 'social_caption', path: '/create/captions',
    dot: 'bg-lavender', tint: 'var(--color-lavender)',
    text: 'Posts for Instagram and Facebook.', hover: "Three captions in your brand's voice →",
  },
  {
    num: 'III', name: 'Hashtags', slug: 'hashtag_set', path: '/create/hashtags',
    dot: 'bg-mint', tint: 'var(--color-mint)',
    text: 'Tags that help new people find you.', hover: 'A mix of popular and local tags →',
  },
  {
    num: 'IV', name: 'Email subjects', slug: 'email_subject', path: '/create/email-subjects',
    dot: 'bg-peach', tint: 'var(--color-peach)',
    text: 'Subject lines people want to open.', hover: 'Five subject lines to choose from →',
  },
  {
    num: 'V', name: '4-week plan', slug: 'campaign_strategy', path: '/create/campaign-plan',
    dot: 'bg-lemon', tint: 'var(--color-lemon)',
    text: 'A month of marketing, planned for you.', hover: 'What to post each week, and why →',
  },
  {
    num: 'VI', name: 'Image', slug: 'image', path: '/create/image',
    dot: 'bg-[#F3D1DE]', tint: '#F3D1DE',
    text: 'A marketing image, made for your business.', hover: 'Generate and download in one click →',
  },
]

// Shared look for every tool box. Each box puts its own colour in --tool (see the style
// on the box below). In dark mode the box uses a dark shade of that colour instead,
// so the light dark-mode text stays readable.
const TOOL_CARD =
  'group min-h-57 p-5 flex flex-col justify-between gap-4 border border-transparent border-t-4 ' +
  'bg-(--tool) [[data-theme=dark]_&]:bg-(--tool-dark) ' +
  'transition-[transform,border-color] duration-420 ease-spring ' +
  'hover:-translate-y-1 hover:border-ink focus-visible:-translate-y-1 focus-visible:border-ink ' +
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink'

// Look up a tool's dot colour and short name from its slug (used in "Your latest work")
const BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t]))

// "Good morning", "Good afternoon" or "Good evening", from the computer's clock
function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

// "maham iqbal" becomes "Maham": first name, first letter capitalised
function firstName(name = '') {
  const first = name.trim().split(' ')[0] || ''
  return first.charAt(0).toUpperCase() + first.slice(1)
}

// "Saffron Bakes" becomes "SB" for the little circle logo
function initials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

// The first readable line of a saved result. output_text is a JSON string, so we parse it.
function firstLine(item) {
  try {
    const out = JSON.parse(item.output_text)
    if (out.headline) return out.headline
    if (out.captions) return out.captions[0]
    if (out.hashtags) return out.hashtags.slice(0, 6).join(' ')
    if (out.subject_lines) return out.subject_lines[0]
    if (out.goal) return out.goal
  } catch {
    // Edited text may no longer be JSON; fall through and show it as it is
  }
  return item.output_text
}

// "2026-10-08T…" becomes "8 Oct"
function shortDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [recent, setRecent] = useState([])
  const [lessonDone, setLessonDone] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Ask for everything at once, then show the page when it has all arrived.
    // If the lessons can't load, the page still shows; that one tick just stays empty.
    Promise.all([
      api.get('/user'),
      api.get('/profiles'),
      api.get('/history', { params: { per_page: 3 } }),
      api.get('/learn').catch(() => ({ data: [] })),
    ])
      .then(([userRes, profilesRes, historyRes, learnRes]) => {
        // No business profile yet? Send them to the setup wizard first
        if (profilesRes.data.length === 0) {
          navigate('/setup', { replace: true })
          return
        }
        setUser(userRes.data)
        setProfile(profilesRes.data[0])
        setRecent(historyRes.data.data ?? [])
        setLessonDone(learnRes.data.some((lesson) => lesson.done))
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [navigate])

  if (loading) {
    return <p className="text-muted">One moment…</p>
  }

  // Getting started: hide the card once all three are done
  const checklist = [
    { label: 'Set up your business profile', done: Boolean(profile), to: '/setup' },
    { label: 'Create your first piece of content', done: recent.length > 0, to: '/create/captions' },
    { label: 'Finish your first lesson', done: lessonDone, to: '/learn' },
  ]
  const doneCount = checklist.filter((c) => c.done).length

  // One line about the business: what they sell, for whom, and where
  const about = profile
    ? [
        profile.description,
        profile.target_audience && `for ${profile.target_audience}`,
        profile.target_area && `in ${profile.target_area}`,
      ]
        .filter(Boolean)
        .join(' ')
    : ''

  return (
    <div className="flex flex-col gap-10">
      {/* Greeting */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[44px] md:text-[52px] leading-none">
          {greeting()}, <em>{firstName(user?.name)}.</em>
        </h1>
        <p className="text-muted">What shall we create for your business today?</p>
      </div>

      {/* Brand card and Getting started */}
      <div className="flex flex-wrap gap-6">
        {profile && (
          <section
            aria-label="Your brand"
            className="flex-[2_1_480px] border border-ink bg-paper p-7 flex flex-wrap gap-6 items-center"
          >
            <div className="w-22 h-22 shrink-0 rounded-full border border-ink flex items-center justify-center font-serif italic text-[34px]">
              {initials(profile.business_name)}
            </div>
            <div className="flex-1 min-w-60 flex flex-col gap-2.5">
              <p className="eyebrow text-muted">Your brand</p>
              <h2 className="text-[36px] leading-none">{profile.business_name}</h2>
              {about && <p className="leading-relaxed">{about}.</p>}
              <div className="flex flex-wrap gap-2 items-center">
                <Chip>{profile.industry}</Chip>
                <Chip>{profile.brand_tone} tone</Chip>
                {profile.monthly_budget && (
                  <Chip>{money(profile.monthly_budget, profile.currency)} a month</Chip>
                )}
                <Link to="/settings" className="eyebrow ml-2 underline underline-offset-4">
                  Edit profile
                </Link>
              </div>
            </div>
          </section>
        )}

        {doneCount < checklist.length && (
          <section aria-label="Getting started" className="flex-[1_1_280px] bg-cream p-7 flex flex-col gap-3">
            <div className="flex justify-between eyebrow text-muted">
              <span>Getting started</span>
              <span>
                {doneCount} of {checklist.length}
              </span>
            </div>
            <ul className="flex flex-col gap-3">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`w-4.5 h-4.5 shrink-0 border border-ink flex items-center justify-center text-[11px] ${
                      item.done ? 'bg-ink text-paper' : ''
                    }`}
                  >
                    {item.done ? '✓' : ''}
                  </span>
                  {item.done ? (
                    <span className="line-through text-muted">
                      {item.label}
                      <span className="sr-only"> (done)</span>
                    </span>
                  ) : (
                    <Link to={item.to} className="underline underline-offset-4">
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* The six tools */}
      <section aria-labelledby="tools-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-end gap-2">
          <h2 id="tools-heading" className="text-[32px] leading-none">
            Your studio
          </h2>
          <p className="eyebrow text-muted">Six tools · no prompts needed</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              to={tool.path}
              className={TOOL_CARD}
              style={{
                '--tool': tool.tint,
                '--tool-dark': `color-mix(in srgb, ${tool.tint} 14%, var(--color-paper))`,
              }}
            >
              <div className="flex justify-between items-center">
                <span className="font-serif text-[30px] leading-none">{tool.num}</span>
                {/* Thin outline so the circle still shows on a box of the same colour */}
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full border border-ink/30 ${tool.dot}`}
                />
              </div>
              <div className="flex flex-col gap-2">
                <span className="eyebrow font-medium text-ink">{tool.name}</span>
                {/* On a mouse: the description swaps for the hover line. On touch: description only. */}
                <span className="text-[14px] leading-normal text-muted [@media(hover:hover)]:group-hover:hidden">
                  {tool.text}
                </span>
                <span className="hidden text-[14px] leading-normal text-ink [@media(hover:hover)]:group-hover:block">
                  {tool.hover}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest work and the budget teaser */}
      <div className="flex flex-wrap gap-6 items-stretch">
        <section
          aria-labelledby="recent-heading"
          className="flex-[2_1_480px] min-w-0 bg-paper border border-line p-7 flex flex-col"
        >
          <div className="flex justify-between items-center pb-3 border-b border-ink">
            <h2 id="recent-heading" className="eyebrow font-sans">
              Your latest work
            </h2>
            <Link to="/history" className="eyebrow underline underline-offset-4">
              See all history
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-5 text-muted">
              Nothing here yet. Your first creation is one click away: pick a tool above.
            </p>
          ) : (
            <ul>
              {recent.map((item) => {
                const tool = BY_SLUG[item.content_type?.slug]
                return (
                  <li key={item.id}>
                    <Link
                      to={`/history/${item.id}`}
                      className="flex items-center gap-4 py-4 border-b border-line hover:bg-cream transition-colors"
                    >
                      <span aria-hidden="true" className={`w-2 h-2 shrink-0 rounded-full ${tool?.dot ?? 'bg-line'}`} />
                      <span className="eyebrow text-muted w-35 shrink-0">{tool?.name ?? item.content_type?.label}</span>
                      <span className="flex-1 min-w-0 truncate">{firstLine(item)}</span>
                      <span className="text-[13px] text-muted shrink-0">{shortDate(item.created_at)}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section
          aria-label="Budget"
          className="flex-[1_1_280px] bg-ink text-paper p-7 flex flex-col justify-between gap-5"
        >
          <h2 className="text-[28px] leading-tight">
            Not sure how much <em>to spend?</em>
          </h2>
          <p className="text-[14px] opacity-85">Get a simple monthly split, based on businesses like yours.</p>
          <Button to="/budget" variant="inverse" className="self-start">
            Plan my budget
          </Button>
        </section>
      </div>
    </div>
  )
}