import { Link } from 'react-router-dom'

// Shared look and motion for every button in MI Studio
const base =
  'eyebrow inline-flex items-center justify-center min-h-[54px] px-10 border cursor-pointer ' +
  'transition-transform duration-[420ms] ease-spring ' +
  'active:scale-95 active:duration-[120ms] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ' +
  'disabled:opacity-50 disabled:pointer-events-none'

// The three looks used in the mockups
const variants = {
  primary: 'bg-ink text-paper border-ink',          // black button: LOG IN
  outline: 'bg-transparent text-ink border-ink',     // white with a black line
  inverse: 'bg-transparent text-paper border-paper', // white line on a dark band: PLAN MY BUDGET
}

export default function Button({
  variant = 'primary',
  to,
  fullWidth = false,
  className = '',
  children,
  ...props
}) {
  // Wide buttons grow less, so they don't jump too far sideways
  const size = fullWidth ? 'w-full hover:scale-[1.03]' : 'hover:scale-[1.07]'
  const classes = `${base} ${variants[variant]} ${size} ${className}`

  // A button that goes to another page becomes a link
  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  )
}