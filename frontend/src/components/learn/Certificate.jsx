// The certificate for finishing a Learn level.
// It is drawn at A4 landscape proportions, and every size is a share of its width (cqw),
// so it looks the same in the small preview and on a full printed page.
// The colours are fixed, not theme colours: a certificate should look like ivory paper
// in dark mode too.

const GOLD = '#A8823A'
const GOLD_DARK = '#6E5220'
const INK = '#1C1A16'
const SOFT_INK = '#4A453C'
const PAPER = '#FBF8F1'

// One line about what each level covers, taken from its lessons
const LEVEL_TEXT = {
  Basic: 'the foundations of marketing for a small business',
  Intermediate: 'turning attention into customers',
  Master: 'building a marketing system that keeps working',
}

// The jagged edge of the seal: a star with many short points around (100, 100)
function sealEdge(points = 40, outer = 80, inner = 73) {
  const coords = []
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const angle = (Math.PI * i) / points - Math.PI / 2
    coords.push(`${(100 + r * Math.cos(angle)).toFixed(2)},${(100 + r * Math.sin(angle)).toFixed(2)}`)
  }
  return coords.join(' ')
}
const SEAL_EDGE = sealEdge()

// A short reference, the same every time for the same name, level and day,
// for example "MI-BAS-20261110-4F2A"
function reference(name, level, date) {
  let hash = 0
  for (const ch of `${name}|${level}|${date.toDateString()}`) {
    hash = (hash * 31 + ch.codePointAt(0)) >>> 0
  }
  // The local date (not UTC), so it always matches the date printed on the certificate
  const day = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
  const code = hash.toString(16).toUpperCase().slice(-4).padStart(4, '0')
  return `MI-${level.slice(0, 3).toUpperCase()}-${day}-${code}`
}

// The gold seal with two ribbon tails
function Seal({ level, year }) {
  return (
    <svg viewBox="0 0 200 250" className="w-full h-auto" aria-hidden="true">
      <defs>
        <radialGradient id="cert-gold" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#F6E7B4" />
          <stop offset="40%" stopColor="#D9B865" />
          <stop offset="75%" stopColor="#B08D45" />
          <stop offset="100%" stopColor="#7E5F25" />
        </radialGradient>
        <linearGradient id="cert-ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9C7834" />
          <stop offset="100%" stopColor="#6E5220" />
        </linearGradient>
        <path id="cert-ring" d="M 100,100 m -53,0 a 53,53 0 1,1 106,0 a 53,53 0 1,1 -106,0" />
      </defs>

      {/* Ribbon tails, behind the seal */}
      <polygon points="76,140 106,152 88,246 75,229 58,240" fill="url(#cert-ribbon)" />
      <polygon points="124,140 94,152 112,246 125,229 142,240" fill="url(#cert-ribbon)" />

      {/* Seal body */}
      <polygon points={SEAL_EDGE} fill="url(#cert-gold)" stroke={GOLD_DARK} strokeWidth="0.8" />
      <circle cx="100" cy="100" r="66" fill="none" stroke={GOLD_DARK} strokeWidth="1.4" />
      <circle cx="100" cy="100" r="62" fill="none" stroke={GOLD_DARK} strokeWidth="0.6" strokeDasharray="1.5 2.5" />
      <circle cx="100" cy="100" r="42" fill="url(#cert-gold)" stroke={GOLD_DARK} strokeWidth="1.2" />

      {/* Words around the ring */}
      {/* textLength spreads the words evenly round the whole ring, whatever the level's name */}
      <text fill="#4E3A12" fontFamily="Jost, system-ui, sans-serif" fontSize={level.length > 6 ? 8 : 9.5} fontWeight="500">
        <textPath href="#cert-ring" startOffset="1%" textLength="326" lengthAdjust="spacing">
          MI STUDIO ★ CERTIFIED ★ {level.toUpperCase()} LEVEL ★
        </textPath>
      </text>

      {/* Centre: a small star, MI and the year */}
      <path
        d="M100 68 L102.2 74.2 L108.6 74.4 L103.6 78.4 L105.4 84.6 L100 81 L94.6 84.6 L96.4 78.4 L91.4 74.4 L97.8 74.2 Z"
        fill="#4E3A12"
      />
      <text
        x="100"
        y="112"
        textAnchor="middle"
        fill="#3E2E0E"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="30"
        fontWeight="500"
        letterSpacing="3"
      >
        MI
      </text>
      <text
        x="100"
        y="128"
        textAnchor="middle"
        fill="#4E3A12"
        fontFamily="Jost, system-ui, sans-serif"
        fontSize="7.5"
        letterSpacing="2.5"
      >
        {year}
      </text>
    </svg>
  )
}

// A small gold diamond with a line each side, used as a divider
function Divider() {
  return (
    <div className="flex items-center justify-center gap-[1cqw]" aria-hidden="true">
      <span className="h-[0.08cqw] w-[8cqw]" style={{ background: GOLD }} />
      <span className="w-[0.8cqw] h-[0.8cqw] rotate-45" style={{ background: GOLD }} />
      <span className="h-[0.08cqw] w-[8cqw]" style={{ background: GOLD }} />
    </div>
  )
}

// A corner flourish for the inner frame; turned for each corner
function Corner({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute w-[3.4cqw] h-[3.4cqw] ${className}`} aria-hidden="true">
      <path d="M2 38 V14 Q2 2 14 2 H38" fill="none" stroke={GOLD} strokeWidth="1.6" />
      <path d="M8 38 V18 Q8 8 18 8 H38" fill="none" stroke={GOLD} strokeWidth="0.7" />
      <rect x="12" y="12" width="6" height="6" transform="rotate(45 15 15)" fill={GOLD} />
    </svg>
  )
}

export default function Certificate({ name, level, lessonCount, date = new Date() }) {
  const issued = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

  // Long names get smaller letters, so they still fit on one line
  const nameSize = name.length > 38 ? 'text-[3.2cqw]' : name.length > 26 ? 'text-[3.9cqw]' : 'text-[4.8cqw]'

  return (
    <div className="@container w-full">
      <div
        className="relative w-full aspect-297/210 overflow-hidden"
        style={{
          background: `radial-gradient(ellipse at center, #FFFDF8 0%, ${PAPER} 55%, #F3ECDD 100%)`,
          color: INK,
          printColorAdjust: 'exact',
          WebkitPrintColorAdjust: 'exact',
        }}
      >
        {/* Outer frame: a thick gold line, then a thin one inside it */}
        <div className="absolute inset-[1.8cqw] border-[0.45cqw]" style={{ borderColor: GOLD }} />
        <div className="absolute inset-[2.9cqw] border-[0.1cqw]" style={{ borderColor: GOLD }} />

        {/* Corner flourishes */}
        <Corner className="top-[3.5cqw] left-[3.5cqw]" />
        <Corner className="top-[3.5cqw] right-[3.5cqw] rotate-90" />
        <Corner className="bottom-[3.5cqw] right-[3.5cqw] rotate-180" />
        <Corner className="bottom-[3.5cqw] left-[3.5cqw] -rotate-90" />

        {/* Faint MI watermark */}
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center font-serif leading-none select-none text-[34cqw] tracking-widest"
          style={{ color: GOLD, opacity: 0.045 }}
        >
          MI
        </div>

        {/* Main text */}
        <div className="absolute inset-x-[9cqw] top-[5.6cqw] flex flex-col items-center text-center">
          {/* The MI Studio lockup */}
          <span className="font-serif text-[2.6cqw] leading-none tracking-[0.16em]">MI</span>
          <span className="mt-[0.6cqw] h-[0.08cqw] w-[3.2cqw]" style={{ background: INK }} />
          <span className="mt-[0.5cqw] font-sans text-[0.8cqw] tracking-[0.5em]">STUDIO</span>

          <h2 className="mt-[2.4cqw] font-serif font-medium text-[6.4cqw] leading-none tracking-[0.04em]">
            Certificate
          </h2>
          <p className="mt-[0.9cqw] font-sans text-[1.15cqw] uppercase tracking-[0.55em]" style={{ color: GOLD_DARK }}>
            of Completion
          </p>

          <div className="mt-[1.8cqw]">
            <Divider />
          </div>

          <p className="mt-[1.8cqw] font-serif italic text-[1.9cqw]" style={{ color: SOFT_INK }}>
            This is proudly presented to
          </p>

          <p
            className={`mt-[0.6cqw] min-w-[48cqw] max-w-[70cqw] px-[2cqw] pb-[0.6cqw] font-serif italic leading-tight border-b-[0.1cqw] wrap-break-word ${nameSize}`}
            style={{ borderColor: GOLD }}
          >
            {name}
          </p>

          <p className="mt-[1.6cqw] max-w-[58cqw] font-sans font-light text-[1.35cqw] leading-relaxed" style={{ color: SOFT_INK }}>
            for successfully completing the <strong className="font-medium" style={{ color: INK }}>{level} level</strong> of
            the MI Studio marketing course: all {lessonCount} lessons on {LEVEL_TEXT[level] ?? 'marketing'}.
          </p>
        </div>

        {/* Bottom row: date, seal, issuer */}
        <div className="absolute inset-x-[9cqw] bottom-[5.4cqw] flex items-end justify-between">
          <div className="w-[20cqw] flex flex-col items-center text-center">
            <span className="font-serif text-[1.7cqw]">{issued}</span>
            <span className="mt-[0.5cqw] w-full h-[0.08cqw]" style={{ background: INK }} />
            <span className="mt-[0.6cqw] font-sans text-[0.8cqw] uppercase tracking-[0.3em]" style={{ color: SOFT_INK }}>
              Date of issue
            </span>
          </div>

          <div className="w-[13cqw]">
            <Seal level={level} year={date.getFullYear()} />
          </div>

          <div className="w-[20cqw] flex flex-col items-center text-center">
            <span className="font-serif italic text-[2.2cqw] leading-none">MI Studio</span>
            <span className="mt-[0.5cqw] w-full h-[0.08cqw]" style={{ background: INK }} />
            <span className="mt-[0.6cqw] font-sans text-[0.8cqw] uppercase tracking-[0.3em]" style={{ color: SOFT_INK }}>
              Issued by
            </span>
          </div>
        </div>

        {/* Reference number */}
        <p
          className="absolute inset-x-0 bottom-[3.5cqw] text-center font-sans text-[0.72cqw] tracking-[0.3em]"
          style={{ color: SOFT_INK }}
        >
          REF. {reference(name, level, date)}
        </p>
      </div>
    </div>
  )
}