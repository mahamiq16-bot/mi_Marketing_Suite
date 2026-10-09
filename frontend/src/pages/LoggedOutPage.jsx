import Logo from '../components/ui/Logo'
import Button from '../components/ui/Button'

export default function LoggedOutPage() {
  return (
    <div className="min-h-screen bg-cream px-6 py-12 flex flex-col items-center justify-between gap-12">
      <Logo variant="lockup" className="items-center" />

      <main className="max-w-130 flex flex-col items-center gap-6 text-center">
        <h1 className="text-[56px] leading-none">
          You're logged <em>out</em>
        </h1>
        <p className="text-muted">Your work is saved safely. See you next time.</p>
        <Button to="/login" variant="outline">
          Log in again
        </Button>
      </main>

      <p className="eyebrow text-muted">Marketing made simple</p>
    </div>
  )
}