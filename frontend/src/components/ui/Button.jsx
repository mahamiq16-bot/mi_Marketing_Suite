import { Link } from 'react-router-dom'

const base =
  'eyebrow inline-flex items-center justify-center min-h-[54px] px-10 border cursor-pointer ' +
  'transition-transform duration-[420ms] ease-spring ' +
  'active:scale-95 active:duration-[120ms] ' +
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink ' +
  'disabled:opacity-50 disabled:pointer-events-none'

const variants = {
  primary: 'btn-accent bg-ink text-paper border-ink',
  outline: 'bg-transparent text-ink border-ink',
  inverse: 'bg-transparent text-paper border-paper',
}

export default function Button({
  variant = 'primary',
  to,
  fullWidth = false,
  className = '',
  children,
  ...props
}) {
  const size = fullWidth ? 'w-full hover:scale-[1.03]' : 'hover:scale-[1.07]'
  const classes = `${base} ${variants[variant]} ${size} ${className}`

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