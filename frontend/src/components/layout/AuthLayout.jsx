import { Link } from 'react-router-dom'

// Split screen for Log in and Register: form on the left, brand panel on the right
export default function AuthLayout({ children, photo, image, quote, quoteLabel, accent = 'bg-lavender' }) {
  return (
    <div className="min-h-screen flex flex-wrap">
      <main className="flex-[1_1_440px] p-8 md:p-12 flex flex-col justify-between gap-10">
        {/* The Lockup logo, linking home */}
        <Link to="/" aria-label="MI Studio home" className="self-start flex flex-col items-start gap-1">
          <span className="font-serif text-3xl tracking-[0.14em] leading-none">MI</span>
          <span className="w-9 h-px bg-ink" />
          <span className="text-[9px] tracking-[0.5em]">STUDIO</span>
        </Link>

        {/* The page's own form goes here */}
        <div className="w-full max-w-95 self-center">{children}</div>

        <p className="eyebrow text-muted">Marketing made simple</p>
      </main>

      {/* Brand panel: decorative, hidden on phones */}
      <aside
        aria-hidden="true"
        className="hidden md:flex relative overflow-hidden flex-[1_1_440px] min-h-140 bg-charcoal text-paper p-12 flex-col justify-end"
      >
        {image ? (
          <>
            {/* The photo: black and white, faded and blended into the charcoal */}
            <img
              src={image}
              alt=""
              className="absolute inset-0 w-full h-full object-cover grayscale opacity-50 mix-blend-luminosity"
            />
            {/* A soft shade at the bottom so the quote stays readable */}
            <div className="absolute inset-0 bg-linear-to-t from-charcoal via-charcoal/40 to-transparent" />
          </>
        ) : (
          <p className="absolute inset-x-12 top-48 font-serif text-lg opacity-60 text-center">{photo}</p>
        )}

        {/* The quote sits above the photo */}
        <div className="relative flex flex-col gap-3.5 max-w-105">
          <span className={`w-10 h-px ${accent}`} />
          <p className="font-serif italic text-[34px] leading-tight">{quote}</p>
          <p className="eyebrow opacity-85">{quoteLabel}</p>
        </div>
      </aside>
    </div>
  )
}