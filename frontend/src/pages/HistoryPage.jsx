import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import Chip from '../components/ui/Chip'
import Button from '../components/ui/Button'
import { TOOL_LIST, TOOL_INFO, firstLine, shortDate } from '../lib/content'

export default function HistoryPage() {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [type, setType] = useState('') // '' means all five tools
  const [search, setSearch] = useState('') // the word we actually searched for
  const [searchText, setSearchText] = useState('') // what is typed in the box right now
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Ask the API for one page of history whenever the page, filter or search changes
  useEffect(() => {
    let ignore = false
    const params = { page, per_page: 10 }
    if (type) params.content_type = type
    if (search) params.search = search

    api
      .get('/history', { params })
      .then(({ data }) => {
        if (ignore) return // an older answer arrived late, so we skip it
        setItems(data.data)
        setLastPage(data.last_page)
        setTotal(data.total)
        setError('')
      })
      .catch(() => {
        if (!ignore) setError("We couldn't load your history. Please refresh the page.")
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    // Clean up: if the filters change again, forget this request
    return () => {
      ignore = true
    }
  }, [page, type, search])

  // Pick a tool filter. Back to page 1, because the old page number may not exist any more.
  function chooseType(slug) {
    if (slug === type) return
    setLoading(true)
    setType(slug)
    setPage(1)
  }

  // Search only when the form is sent (Enter or the Search button), not on every letter
  function submitSearch(event) {
    event.preventDefault()
    const word = searchText.trim()
    if (word === search) return
    setLoading(true)
    setSearch(word)
    setPage(1)
  }

  function clearSearch() {
    setSearchText('')
    if (search === '') return
    setLoading(true)
    setSearch('')
    setPage(1)
  }

  function goToPage(number) {
    setLoading(true)
    setPage(number)
  }

  const filtering = type !== '' || search !== ''

  return (
    <div className="flex flex-col gap-8">
      {/* Title */}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[44px] md:text-[52px] leading-none">
            Your <em>history</em>
          </h1>
          <p className="text-muted">Everything you've created, saved automatically.</p>
        </div>
        <p className="eyebrow text-muted" aria-live="polite">
          {total} {total === 1 ? 'item' : 'items'}
        </p>
      </div>

      {/* Search (solid box, so doodles stay behind it) */}
      <form onSubmit={submitSearch} role="search" className="bg-paper border border-line p-5 flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-60 flex flex-col gap-1.5">
          <label htmlFor="history-search" className="eyebrow text-muted">
            Search your content
          </label>
          <input
            id="history-search"
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="For example: Eid, cardamom, sale"
            maxLength={100}
            className="min-h-11 bg-transparent border-0 border-b border-ink text-[17px] font-light outline-none focus:border-b-2"
          />
        </div>
        <Button type="submit" variant="outline">
          Search
        </Button>
        {search && (
          <button type="button" onClick={clearSearch} className="eyebrow underline underline-offset-4 cursor-pointer">
            Clear search
          </button>
        )}
      </form>

      {/* Filter by tool */}
      <div role="group" aria-label="Filter by tool" className="flex flex-wrap gap-2">
        <Chip selected={type === ''} onClick={() => chooseType('')}>
          All
        </Chip>
        {TOOL_LIST.map((tool) => (
          <Chip key={tool.slug} selected={type === tool.slug} onClick={() => chooseType(tool.slug)}>
            <span aria-hidden="true" className={`w-2 h-2 rounded-full mr-2 ${tool.dot}`} />
            {tool.name}
          </Chip>
        ))}
      </div>

      {/* The list (solid background) */}
      <section aria-label="Saved content" aria-busy={loading} className="bg-paper border border-line border-t-ink px-5">
        {error && (
          <p role="alert" className="py-5 text-error">
            {error}
          </p>
        )}

        {!error && loading && <p className="py-5 text-muted">One moment…</p>}

        {!error && !loading && items.length === 0 && (
          <div className="py-12 flex flex-col items-start gap-4">
            {filtering ? (
              <>
                <h2 className="text-[30px] leading-tight">No matches</h2>
                <p className="text-muted">Try another word, or show all your content.</p>
                <button
                  type="button"
                  onClick={() => {
                    chooseType('')
                    clearSearch()
                  }}
                  className="eyebrow underline underline-offset-4 cursor-pointer"
                >
                  Show everything
                </button>
              </>
            ) : (
              <>
                <h2 className="text-[30px] leading-tight">Nothing here yet</h2>
                <p className="text-muted">Everything you create is saved here automatically.</p>
                <Button to="/dashboard">Create something</Button>
              </>
            )}
          </div>
        )}

        {!error && !loading && items.length > 0 && (
          <ul>
            {items.map((item) => {
              const tool = TOOL_INFO[item.content_type?.slug]
              return (
                <li key={item.id}>
                  <Link
                    to={`/history/${item.id}`}
                    state={{ item }}
                    className="flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-1 py-4 px-2 border-b border-line hover:bg-cream transition-colors"
                  >
                    <span aria-hidden="true" className={`w-2 h-2 shrink-0 rounded-full ${tool?.dot ?? 'bg-line'}`} />
                    <span className="eyebrow text-muted w-35 shrink-0">{tool?.name ?? item.content_type?.label}</span>
                    <span className="flex-1 min-w-0 basis-full md:basis-auto truncate order-last md:order-0">
                      {firstLine(item)}
                    </span>
                    <span className="text-[13px] text-muted shrink-0 ml-auto">{shortDate(item.created_at)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Pages */}
      {lastPage > 1 && (
        <nav aria-label="Pages" className="flex flex-wrap justify-between items-center gap-4">
          <Button variant="outline" disabled={page === 1 || loading} onClick={() => goToPage(page - 1)}>
            ← Newer
          </Button>
          <span className="eyebrow text-muted">
            Page {page} of {lastPage}
          </span>
          <Button variant="outline" disabled={page === lastPage || loading} onClick={() => goToPage(page + 1)}>
            Older →
          </Button>
        </nav>
      )}
    </div>
  )
}