import Button from './components/ui/Button'

export default function App() {
  return (
    <main className="min-h-screen p-12 flex flex-col gap-8 items-start">
      <p className="eyebrow text-muted">Button test · hover and click each one</p>

      <div className="flex gap-4">
        <Button>Log in</Button>
        <Button variant="outline">Edit</Button>
      </div>

      <div className="w-[380px]">
        <Button fullWidth>Log in (full width)</Button>
      </div>

      <div className="bg-ink p-8">
        <Button variant="inverse">Plan my budget</Button>
      </div>
    </main>
  )
}