import { useId } from 'react'

// One labelled text field in the MI Studio style:
// uppercase label, a single bottom line, and an optional hint or error below
export default function Input({ label, hint, error, className = '', ...props }) {
  // A unique id that links the label (and hint) to this exact input
  const id = useId()
  const messageId = `${id}-message`
  const message = error || hint

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="eyebrow text-muted">
        {label}
      </label>

      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={message ? messageId : undefined}
        className={
          'min-h-11 bg-transparent border-0 border-b text-[17px] font-light text-ink ' +
          'outline-none transition-shadow duration-200 placeholder:text-muted/60 ' +
          'focus:shadow-[0_1px_0_0_var(--color-ink)] ' +
          (error ? 'border-error' : 'border-ink')
        }
        {...props}
      />

      {message && (
        <p
          id={messageId}
          className={`text-[13px] ${error ? 'text-error font-normal' : 'text-muted'}`}
        >
          {message}
        </p>
      )}
    </div>
  )
}