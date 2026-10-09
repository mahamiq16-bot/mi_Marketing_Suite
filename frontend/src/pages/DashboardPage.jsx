import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { clearToken } from '../lib/api'
import Button from '../components/ui/Button'

// Temporary page: proves the token works. The real dashboard comes on Day 26.
export default function DashboardPage() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)

  // Runs once when the page opens: ask Laravel who is logged in
  useEffect(() => {
    api
      .get('/user')
      .then(({ data }) => setUser(data))
      .catch(() => navigate('/login'))
  }, [navigate])

  async function logOut() {
    await api.post('/logout').catch(() => {})
    clearToken()
    navigate('/login')
  }

  return (
    <main className="min-h-screen p-12 flex flex-col gap-6 items-start">
      <p className="eyebrow text-muted">Token test</p>
      <h1 className="text-5xl">{user ? `Hello, ${user.name}` : 'Checking…'}</h1>
      <Button variant="outline" onClick={logOut}>
        Log out
      </Button>
    </main>
  )
}