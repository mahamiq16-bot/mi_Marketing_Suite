import { useEffect, useState } from 'react'
import api from '../lib/api'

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

const LEVELS = ['Basic', 'Intermediate', 'Master']

const LEVEL_META = {
  Basic:        { color: 'text-emerald-600', bg: 'bg-emerald-50',  border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700', bar: 'bg-emerald-500', icon: '🌱', barColor: '#10b981', badgeStyle: { background: '#d1fae5', color: '#065f46' } },
  Intermediate: { color: 'text-sky-600',     bg: 'bg-sky-50',      border: 'border-sky-200',     badge: 'bg-sky-100 text-sky-700',         bar: 'bg-sky-500',     icon: '🚀', barColor: '#0ea5e9', badgeStyle: { background: '#e0f2fe', color: '#0369a1' } },
  Master:       { color: 'text-purple-600',  bg: 'bg-purple-50',   border: 'border-purple-200',  badge: 'bg-purple-100 text-purple-700',   bar: 'bg-purple-500',  icon: '👑', barColor: '#a855f7', badgeStyle: { background: '#f3e8ff', color: '#7e22ce' } },
}

function CertModal({ level, onClose }) {
  const [name, setName]     = useState('')
  const [issued, setIssued] = useState(false)
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  const meta = LEVEL_META[level]

  function print() {
    if (!name.trim()) return
    setIssued(true)
    setTimeout(() => window.print(), 300)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 text-center relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-xl">✕</button>
        {!issued ? (
          <>
            <div className="text-5xl mb-3">{meta.icon}</div>
            <h2 className="text-2xl font-bold mb-1">Claim your certificate</h2>
            <p className="text-gray-500 mb-6">Enter the name you want on the <strong>{level}</strong> certificate.</p>
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-center text-lg mb-4 focus:outline-none focus:ring-2"
              placeholder="Your full name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <button
              onClick={print}
              disabled={!name.trim()}
              style={{ background: '#059669', color: 'white', opacity: !name.trim() ? 0.4 : 1 }}
              className="w-full py-3 rounded-lg font-semibold"
            >
              Generate &amp; Print Certificate
            </button>
          </>
        ) : (
          <div className="border-4 border-double border-amber-400 rounded-xl p-8 text-left">
            <p className="text-xs uppercase tracking-widest text-gray-400 mb-6">MI Marketing Studio</p>
            <p className="text-gray-500 mb-2">This certifies that</p>
            <p className="text-3xl font-bold mb-2">{name}</p>
            <p className="text-gray-500 mb-2">has successfully completed the</p>
            <p className={`text-2xl font-bold mb-1 ${meta.color}`}>{level} Marketing Course</p>
            <p className="text-gray-400 text-sm mb-6">MI Marketing Studio Learning Academy</p>
            <p className="text-gray-400 text-xs">{date}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function LearnPage() {
  const [lessons, setLessons]     = useState([])
  const [open, setOpen]           = useState(null)
  const [detail, setDetail]       = useState({})
  const [done, setDone]           = useState(() => {
    try { return JSON.parse(localStorage.getItem('learn_done') || '{}') } catch { return {} }
  })
  const [certLevel, setCertLevel] = useState(null)

  useEffect(() => { api.get('/learn').then(r => setLessons(r.data)) }, [])

  async function toggle(slug) {
    if (open === slug) { setOpen(null); return }
    setOpen(slug)
    if (!detail[slug]) {
      const r = await api.get(`/learn/${slug}`)
      setDetail(d => ({ ...d, [slug]: r.data }))
    }
  }

  function markDone(slug) {
    const next = { ...done, [slug]: true }
    setDone(next)
    try { localStorage.setItem('learn_done', JSON.stringify(next)) } catch {}
  }

  function undone(slug) {
    const next = { ...done }
    delete next[slug]
    setDone(next)
    try { localStorage.setItem('learn_done', JSON.stringify(next)) } catch {}
  }

  const byLevel = {}
  LEVELS.forEach(l => { byLevel[l] = lessons.filter(x => x.level === l) })

  function levelComplete(level) {
    const group = byLevel[level] || []
    return group.length > 0 && group.every(l => done[l.slug])
  }

  function progress(level) {
    const group = byLevel[level] || []
    if (!group.length) return 0
    return Math.round((group.filter(l => done[l.slug]).length / group.length) * 100)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">

      <div className="mb-10">
        <h1 className="text-4xl font-bold mb-2">
          Learn to <em className="font-serif not-italic">market better.</em>
        </h1>
        <p className="text-gray-500">
          Three levels — Basic, Intermediate, Master. Complete each to unlock your certificate.
        </p>
      </div>

      {LEVELS.map(level => {
        const group    = byLevel[level] || []
        const meta     = LEVEL_META[level]
        const pct      = progress(level)
        const complete = levelComplete(level)

        return (
          <section key={level} className="mb-12">

            <div className={`flex items-center justify-between rounded-xl px-5 py-4 mb-4 border ${meta.bg} ${meta.border}`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{meta.icon}</span>
                <div>
                  <span className={`text-xs font-bold uppercase tracking-widest ${meta.color}`}>{level}</span>
                  <div className="text-sm text-gray-500">{group.length} lessons · {pct}% complete</div>
                </div>
              </div>
              {complete && (
                <button
                  onClick={() => setCertLevel(level)}
                  style={meta.badgeStyle}
                  className="text-sm font-semibold px-4 py-2 rounded-lg flex items-center gap-1"
                >
                  🏆 Get Certificate
                </button>
              )}
            </div>

            <div className="h-1.5 bg-gray-100 rounded-full mb-5 overflow-hidden">
              <div
                style={{ width: pct + '%', background: meta.barColor }}
                className="h-full rounded-full transition-all duration-500"
              />
            </div>

            <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
              {group.map((lesson, i) => {
                const isOpen = open === lesson.slug
                const isDone = !!done[lesson.slug]
                const full   = detail[lesson.slug]
                const res    = RESOURCES[lesson.slug]

                return (
                  <div key={lesson.slug} className={isDone ? 'bg-gray-50' : 'bg-white'}>

                    <button
                      onClick={() => toggle(lesson.slug)}
                      className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-gray-50 transition-colors"
                    >
                      <span className="text-gray-300 text-sm w-5 shrink-0 font-mono">{i + 1}</span>
                      <span className="text-xl shrink-0">{lesson.emoji}</span>
                      <span className={`flex-1 font-medium ${isDone ? 'line-through text-gray-400' : ''}`}>
                        {lesson.title}
                      </span>
                      {isDone && <span style={{ color: '#059669' }} className="text-sm shrink-0">✓ Done</span>}
                      <span className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-45' : ''}`}>+</span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-6 pt-3 border-t border-gray-100">

                        {/* Mark done — always visible at top */}
                        <div className="flex justify-end mb-5">
                          {!isDone ? (
                            <button
                              onClick={() => markDone(lesson.slug)}
                              style={{ background: '#059669', color: 'white' }}
                              className="px-5 py-2 rounded-lg text-sm font-semibold"
                            >
                              ✓ Mark as complete
                            </button>
                          ) : (
                            <button
                              onClick={() => undone(lesson.slug)}
                              className="px-5 py-2 rounded-lg border border-gray-300 text-gray-500 text-sm hover:bg-gray-50"
                            >
                              Mark as incomplete
                            </button>
                          )}
                        </div>

                        {/* Lesson body */}
                        {full ? (
                          <>
                            <div className="text-gray-700 text-sm leading-relaxed mb-4 whitespace-pre-line">
                              {full.body}
                            </div>

                            {full.tip && (
                              <div className="border border-amber-200 bg-amber-50 rounded-lg px-4 py-3 text-sm text-amber-800 mb-4">
                                <span className="font-semibold">💡 Quick tip:</span> {full.tip}
                              </div>
                            )}

                            {res && (
                              <div className="space-y-2">
                                <a
                                  href={res.video.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:text-red-700"
                                >
                                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z"/>
                                    <polygon fill="white" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/>
                                  </svg>
                                  Watch: {res.video.label}
                                </a>
                                <div className="flex flex-col gap-1.5 pt-1">
                                  {res.reads.map((r, idx) => (
                                    <a
                                      key={idx}
                                      href={r.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                                    >
                                      <span className="text-base">📚</span>
                                      {r.label}
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-gray-400 text-sm">Loading…</p>
                        )}

                      </div>
                    )}
                  </div>
                )
              })}
            </div>

          </section>
        )
      })}

      {certLevel && <CertModal level={certLevel} onClose={() => setCertLevel(null)} />}

    </div>
  )
}