import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import Button from '../components/ui/Button'

// One page for all five tools. Each tool passes in its own words and its content type.
export default function ToolPage({ contentType, num, name, title, intro, buttonLabel }) {
  const [profile, setProfile] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Load the business profile, because /generate needs its id
  useEffect(() => {
    api.get('/profiles').then(({ data }) => setProfile(data[0] ?? null))
  }, [])

  async function generate() {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/generate', {
        business_profile_id: profile.id,
        content_type: contentType,
      })
      // output_text arrives as a JSON string, so we turn it back into an object
      setResult(JSON.parse(data.content.output_text))
    } catch (err) {
      setError(err.response?.data?.message ?? 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="eyebrow text-muted">
          <span className="font-serif text-lg text-ink">{num}</span> {name}
        </p>
        <h1 className="text-[52px] leading-none">{title}</h1>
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

      <Button onClick={generate} disabled={!profile || loading} className="self-start">
        {loading ? 'Writing…' : buttonLabel}
      </Button>

      {error && <p role="alert" className="text-error">{error}</p>}

      {/* For now: show the raw result so we can see the AI is working */}
      {result && <pre className="bg-cream p-5 text-[13px] whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>}
    </div>
  )
}