// Small uppercase box. Without onClick it's a tag; with onClick it's a choice you can select.
export default function Chip({ children, selected = false, onClick, className = '' }) {
  // A tag: just shows information, so it's a plain span
  if (!onClick) {
    return (
      <span className={`eyebrow inline-flex items-center px-3 py-1.5 border border-line ${className}`}>
        {children}
      </span>
    )
  }

  // A choice: a real button that remembers whether it's selected
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={
        'eyebrow inline-flex items-center min-h-11 px-4 border cursor-pointer ' +
        'transition-[transform,background-color,color,border-color] duration-[420ms] ease-spring ' +
        'hover:scale-105 active:scale-95 active:duration-[120ms] ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ' +
        (selected
          ? 'bg-ink text-paper border-ink'
          : 'bg-paper text-ink border-line hover:border-ink') +
        ` ${className}`
      }
    >
      {children}
    </button>
  )
}