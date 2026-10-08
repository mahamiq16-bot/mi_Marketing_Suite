export default function App() {
  const pastels = ['bg-sky', 'bg-lavender', 'bg-mint', 'bg-peach', 'bg-lemon']

  return (
    <main className="min-h-screen p-12 flex flex-col gap-6">
      <p className="eyebrow text-muted">MI Studio · token test</p>
      <h1 className="text-6xl">
        Welcome <em>back</em>
      </h1>
      <p className="text-muted">
        If the heading is serif and this line is light sans, the fonts work.
      </p>
      <div className="flex gap-3">
        {pastels.map((c) => (
          <div key={c} className={`w-16 h-16 ${c}`} />
        ))}
      </div>
      <button className="eyebrow self-start bg-ink text-paper px-10 min-h-[54px]">
        Log in
      </button>
    </main>
  )
}