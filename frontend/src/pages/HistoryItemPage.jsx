import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import api from '../lib/api'
import Button from '../components/ui/Button'
import ResultView from '../components/tool/ResultView'
import EditForm from '../components/tool/EditForm'
import { TOOL_INFO, shortDate } from '../lib/content'

// output_text is a JSON string. Items edited before the edit form existed are plain text, so parsing may fail.
function parse(text) {
  try {
    const value = JSON.parse(text)
    return value && typeof value === 'object' ? value : null
  } catch {
    return null
  }
}

// Turn a result into easy-to-read text, for "Copy all"
function toPlainText(result) {
  if (result.headline) {
    return [result.headline, result.primary_text, result.call_to_action].filter(Boolean).join('\n\n')
  }
  if (result.captions) return result.captions.join('\n\n')
  if (result.hashtags) return result.hashtags.join(' ')
  if (result.subject_lines) return result.subject_lines.join('\n')
  if (result.weeks) {
    const weeks = result.weeks.map((week) =>
      [`Week ${week.week}: ${week.focus}`, ...(week.actions ?? []).map((action) => `- ${action}`)].join('\n'),
    )
    return [result.goal && `Goal: ${result.goal}`, ...weeks].filter(Boolean).join('\n\n')
  }
  return JSON.stringify(result, null, 2)
}

// The five shapes the edit form knows; anything else is edited as plain text
function hasKnownShape(result) {
  return Boolean(
    result &&
      ('headline' in result ||
        ['captions', 'hashtags', 'subject_lines', 'weeks'].some((key) => Array.isArray(result[key]))),
  )
}

// Before saving: trim spaces and drop empty hashtags or empty action lines
function tidy(value) {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) return value.map(tidy).filter((part) => part !== '')
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, part]) => [key, tidy(part)]))
  }
  return value
}

// True if any box was left empty (an empty headline, a week with no actions...)
function hasEmpty(value) {
  if (typeof value === 'string') return value === ''
  if (Array.isArray(value)) return value.length === 0 || value.some(hasEmpty)
  if (value && typeof value === 'object') {
    // "channels" is extra information from the AI, so it may be empty
    return Object.entries(value).some(([key, part]) => key !== 'channels' && hasEmpty(part))
  }
  return false
}

// There is no "get one item" API, so we look through the history pages for this id
async function findItem(id) {
  for (let page = 1; ; page += 1) {
    const { data } = await api.get('/history', { params: { page, per_page: 50 } })
    const found = data.data.find((item) => item.id === id)
    if (found) return found
    // We've reached the last page and still not found it
    if (page >= data.last_page) return null
  }
}

export default function HistoryItemPage() {
  const { id } = useParams() // the number in /history/5
  const location = useLocation()
  const navigate = useNavigate()

  // If we came from the History list, the item was handed over and we can show it at once
  const handedOver = location.state?.item
  const [item, setItem] = useState(handedOver && String(handedOver.id) === id ? handedOver : null)
  const [notFound, setNotFound] = useState(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('') // an object for the edit form, or text for the plain box
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [confirming, setConfirming] = useState(false) // the "Delete this for good?" box is open
  const [deleting, setDeleting] = useState(false)
  const toastTimer = useRef(null)

  // Always ask the server, even if the list handed the item over. The browser keeps that
  // handed-over copy in its back history, so after a delete it could show an item that is gone.
  useEffect(() => {
    let ignore = false
    findItem(Number(id))
      .then((found) => {
        if (ignore) return
        if (found) setItem(found)
        else setNotFound(true)
      })
      .catch(() => {
        if (!ignore) setNotFound(true)
      })
    return () => {
      ignore = true
    }
  }, [id])

  // Stop the toast timer if we leave the page while it is showing
  useEffect(() => () => clearTimeout(toastTimer.current), [])

  function showToast(message) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 3000)
  }

  function copy(text) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast('Copied. Paste it wherever you like.'))
      .catch(() => showToast("Couldn't copy. Please select the text and copy it yourself."))
  }

  if (notFound) {
    return (
      <div className="flex flex-col items-start gap-4">
        <h1 className="text-[44px] leading-none">We couldn't find that item</h1>
        <p className="text-muted">It may have been deleted, belong to another account, or the link may be wrong.</p>
        <Button to="/history">Back to history</Button>
      </div>
    )
  }

  if (!item) {
    return <p className="text-muted">One moment…</p>
  }

  const tool = TOOL_INFO[item.content_type?.slug]
  const result = parse(item.output_text)
  const plainText = result ? toPlainText(result) : item.output_text

  function startEditing() {
    setConfirming(false)
    // Known shapes get one box per piece; anything else gets one plain text box
    setDraft(hasKnownShape(result) ? result : plainText)
    setError('')
    setEditing(true)
  }

  async function save() {
    const usingForm = typeof draft !== 'string'
    const cleaned = usingForm ? tidy(draft) : draft.trim()

    if (usingForm ? hasEmpty(cleaned) : !cleaned) {
      setError(usingForm ? "Please don't leave any box empty." : 'Please write something before saving.')
      return
    }

    setSaving(true)
    setError('')
    try {
      // The form's pieces are saved as JSON again, so the layout stays the same
      const outputText = usingForm ? JSON.stringify(cleaned) : cleaned
      const { data } = await api.put(`/content/${item.id}`, { output_text: outputText })
      // The answer doesn't include the tool name, so we keep the old item and add the new text
      setItem({ ...item, ...data })
      setEditing(false)
      showToast('Saved. Your changes are in your history.')
    } catch (err) {
      if (!err.response) setError('You seem to be offline. Check your connection and try again.')
      else if (err.response.status === 422) setError('Please write something before saving.')
      else setError("We couldn't save that. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  // Delete for good, then go back to the list. Only runs after the owner confirms.
  async function remove() {
    setDeleting(true)
    setError('')
    try {
      await api.delete(`/content/${item.id}`)
      // replace: the Back button won't return to a page that no longer exists
      navigate('/history', { replace: true })
    } catch (err) {
      setDeleting(false)
      if (!err.response) setError('You seem to be offline. Check your connection and try again.')
      else if (err.response.status === 404) setError('This item was already deleted.')
      else setError("We couldn't delete that. Please try again.")
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <Link to="/history" className="eyebrow self-start min-h-11 flex items-center underline-offset-4 hover:underline">
        ← Back to history
      </Link>

      {/* Title */}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div className="flex flex-col gap-2">
          <p className="eyebrow text-muted flex items-center gap-2">
            <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${tool?.dot ?? 'bg-line'}`} />
            {tool ? `${tool.num} · ${tool.name}` : item.content_type?.label}
          </p>
          <h1 className="text-[44px] md:text-[52px] leading-none">
            Saved <em>{(tool?.name ?? 'content').toLowerCase()}</em>
          </h1>
          <p className="text-muted">
            {shortDate(item.created_at)}
            {item.business_profile?.business_name && ` · ${item.business_profile.business_name}`}
          </p>
        </div>

        {!editing && (
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => copy(plainText)}>
              Copy all
            </Button>
            <Button onClick={startEditing}>Edit</Button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="eyebrow min-h-11 px-2 text-error underline underline-offset-4 cursor-pointer"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Ask first: deleting can't be undone */}
      {confirming && !editing && (
        <section
          role="alertdialog"
          aria-labelledby="delete-title"
          aria-describedby="delete-text"
          className="border border-error bg-paper p-6 flex flex-wrap items-center justify-between gap-5"
        >
          <div className="flex flex-col gap-1">
            <h2 id="delete-title" className="text-[26px] leading-tight">
              Delete this for <em>good?</em>
            </h2>
            <p id="delete-text" className="text-muted text-[14px]">
              It will be removed from your history. This can't be undone.
            </p>
            {error && (
              <p role="alert" className="text-error text-[14px]">
                {error}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setConfirming(false)} disabled={deleting}>
              Keep it
            </Button>
            <Button onClick={remove} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Yes, delete'}
            </Button>
          </div>
        </section>
      )}

      {/* The content (solid background, so doodles stay behind it) */}
      <section aria-label="Content" className={`bg-paper border border-line border-t-4 ${tool?.bar ?? 'border-t-ink'} p-6 md:p-8`}>
        {editing ? (
          <div className="flex flex-col gap-4">
            {typeof draft !== 'string' ? (
              <>
                <EditForm value={draft} onChange={setDraft} />
                <p className="text-[13px] text-muted">Change any box you like. The layout stays the same.</p>
              </>
            ) : (
              <>
                <label htmlFor="edit-text" className="eyebrow text-muted">
                  Edit your text
                </label>
                <textarea
                  id="edit-text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  rows={12}
                  aria-invalid={Boolean(error)}
                  className="w-full p-4 border border-ink bg-paper text-[16px] font-light leading-relaxed outline-none focus:outline-2 focus:outline-offset-2 focus:outline-ink"
                />
              </>
            )}
            {error && (
              <p role="alert" className="text-error">
                {error}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button onClick={save} disabled={saving}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
              <Button variant="outline" onClick={() => setEditing(false)} disabled={saving}>
                Cancel
              </Button>
            </div>
          </div>
        ) : result ? (
          <ResultView result={result} onCopy={copy} />
        ) : (
          <p className="leading-relaxed whitespace-pre-wrap">{item.output_text}</p>
        )}
      </section>

      {/* Make another */}
      {tool && !editing && (
        <p className="text-muted">
          Want a fresh one?{' '}
          <Link to={tool.path} className="text-ink underline underline-offset-4">
            Open {tool.name}
          </Link>
        </p>
      )}

      {/* Little message at the bottom of the screen */}
      {toast && (
        <p
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-ink text-paper px-5 py-3 text-[14px] flex items-center gap-2.5"
        >
          <span className="text-mint">✓</span>
          {toast}
        </p>
      )}
    </div>
  )
}