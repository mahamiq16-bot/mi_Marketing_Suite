import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../lib/api'

// Placeholder until the real dashboard on Day 26
export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  useEffect(() => {
    api.get('/user').then(({ data }) => setUser(data)).catch(() => {})

    // No business profile yet? Send them to the setup wizard first
    api
      .get('/profiles')
      .then(({ data }) => {
        if (data.length === 0) navigate('/setup', { replace: true })
      })
      .catch(() => {})
  }, [navigate])

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[52px] leading-none">{user ? `Hello, ${user.name}` : 'Hello'}</h1>
      <p className="text-muted">What shall we create for your business today?</p>
    </div>
  )
}
