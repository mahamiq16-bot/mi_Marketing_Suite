import { useEffect, useState } from 'react'
import api from '../lib/api'

// Placeholder until the real dashboard on Day 26
export default function DashboardPage() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    api.get('/user').then(({ data }) => setUser(data)).catch(() => {})
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-[52px] leading-none">{user ? `Hello, ${user.name}` : 'Hello'}</h1>
      <p className="text-muted">What shall we create for your business today?</p>
    </div>
  )
}