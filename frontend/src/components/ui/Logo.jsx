// The three MI Studio logos from the brand board
export default function Logo({ variant = 'line', className = '' }) {
  // The Line: top navigation inside the app, and the landing page header
  if (variant === 'line') {
    return (
      <span className={`flex flex-col gap-1 ${className}`}>
        <span className="flex items-center gap-3 text-[22px] font-light tracking-widest leading-none">
          <span>M</span>
          <span className="w-5 h-px bg-current" />
          <span>I</span>
        </span>
        <span className="font-serif italic text-[13px] leading-none">the marketing studio</span>
      </span>
    )
  }

  // The Lockup: Log in, Register, Logged out, footer
  if (variant === 'lockup') {
    return (
      <span className={`flex flex-col items-start gap-1 ${className}`}>
        <span className="font-serif text-3xl tracking-[0.14em] leading-none">MI</span>
        <span className="w-9 h-px bg-current" />
        <span className="text-[9px] tracking-[0.5em]">STUDIO</span>
      </span>
    )
  }

  // The Arch: icon only
  return (
    <svg viewBox="0 0 64 64" className={`w-10 h-10 ${className}`} aria-hidden="true">
      <path d="M9 62 V27 A23 23 0 0 1 55 27 V62" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M32 8.5 L33.7 14.3 L39.5 16 L33.7 17.7 L32 23.5 L30.3 17.7 L24.5 16 L30.3 14.3 Z" fill="#B08D45" />
      <text x="32" y="48" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="20" fill="currentColor">
        MI
      </text>
    </svg>
  )
}