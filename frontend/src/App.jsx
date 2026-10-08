import { useState } from 'react'
import Button from './components/ui/Button'
import Input from './components/ui/Input'
import Chip from './components/ui/Chip'

const GOALS = ['Get more orders', 'Grow followers', 'Promote an offer']
const TONES = ['Friendly', 'Professional', 'Playful']

export default function App() {
  // Remember the current choice; the first option is selected to start
  const [goal, setGoal] = useState(GOALS[0])
  const [tone, setTone] = useState(TONES[0])

  return (
    <main className="min-h-screen p-12 flex flex-col gap-10">
      <section className="flex flex-col gap-3">
        <p className="eyebrow text-muted">Tags (not clickable)</p>
        <div className="flex flex-wrap gap-2">
          <Chip>Home bakery</Chip>
          <Chip>Friendly tone</Chip>
          <Chip>Instagram</Chip>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <p className="eyebrow text-muted">Goal</p>
        <div className="flex flex-wrap gap-2">
          {GOALS.map((g) => (
            <Chip key={g} selected={goal === g} onClick={() => setGoal(g)}>
              {g}
            </Chip>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <p className="eyebrow text-muted">Tone</p>
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Chip key={t} selected={tone === t} onClick={() => setTone(t)}>
              {t}
            </Chip>
          ))}
        </div>
      </section>

      <p className="text-muted">
        You picked: {goal} · {tone}
      </p>

      <form className="w-95 flex flex-col gap-6">
        <Input label="Email address" type="email" placeholder="maham@saffronbakes.pk" />
        <Button fullWidth>Write my captions</Button>
      </form>
    </main>
  )
}